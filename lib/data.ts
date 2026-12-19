import { supabase } from "./supabase";
import { listDriveFolder, driveThumbUrl, driveFullUrl, driveGalleryUrl } from "./luxsync";
import type { UplinkEvent, UplinkImage, CharacterCategory, FanartPiece } from "./types";

type EventRow = {
  id: string;
  name: string;
  event_date: string;
  status: UplinkEvent["status"];
  drive_folder_id: string | null;
  cover_drive_file_id: string | null;
  external_url: string | null;
  cover_position: UplinkEvent["coverPosition"];
  image_count_override: number | null;
  image_count: number | null;
};

type CuratedImageRow = {
  id: string;
  drive_file_id: string;
  category: UplinkImage["category"];
  year: number;
  character: string | null;
  cosplayer: string | null;
  event_label: string | null;
};

type CharacterRow = {
  id: string;
  name: string;
  designation: string;
  href: string;
  cover_drive_file_id: string | null;
};

type FanartRow = {
  id: string;
  title: string;
  artist: string;
  artist_url: string | null;
  image_drive_file_id: string | null;
  image_url: string | null;
  image_alt: string | null;
  kind: FanartPiece["kind"];
  year: number | null;
  note: string | null;
  cover_position: FanartPiece["objectPosition"] | null;
};

function formatDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase();
  return `${day} ${month} ${d.getUTCFullYear()}`;
}

function mapCuratedRow(row: CuratedImageRow): UplinkImage {
  return {
    id: row.id,
    src: driveFullUrl(row.drive_file_id),
    alt: `${row.character ?? row.event_label ?? "Uplink"} photography, ${row.year}`,
    year: row.year,
    category: row.category,
    character: row.character ?? undefined,
    cosplayer: row.cosplayer ?? undefined,
    event: row.event_label ?? undefined,
  };
}

async function eventToUplinkEvent(row: EventRow): Promise<UplinkEvent> {
  if (!row.drive_folder_id) {
    // No Drive folder yet — nothing to list or link to on LuxSync. Fall
    // back to an external preview link if one was given, else the homepage.
    return {
      id: row.id,
      name: row.name,
      date: formatDate(row.event_date),
      imageCount: row.image_count_override ?? 0,
      status: row.status,
      cover: row.cover_drive_file_id ? driveThumbUrl(row.cover_drive_file_id) : "",
      coverPosition: row.cover_position,
      galleryUrl: row.external_url || "/",
    };
  }

  const { files } = await listDriveFolder(row.drive_folder_id);
  const sorted = [...files].sort((a, b) => a.createdTime.localeCompare(b.createdTime));
  const coverFileId = row.cover_drive_file_id ?? sorted[0]?.id;
  return {
    id: row.id,
    name: row.name,
    date: formatDate(row.event_date),
    imageCount: sorted.length,
    status: row.status,
    cover: coverFileId ? driveThumbUrl(coverFileId) : "",
    coverPosition: row.cover_position,
    galleryUrl: driveGalleryUrl(row.drive_folder_id),
  };
}

export async function getRecentEvents(limit = 6): Promise<UplinkEvent[]> {
  const { data, error } = await supabase
    .from("events")
    .select("id,name,event_date,status,drive_folder_id,cover_drive_file_id,external_url,cover_position,image_count_override")
    .order("event_date", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return Promise.all(((data ?? []) as EventRow[]).map(eventToUplinkEvent));
}

// Lists every event without querying LuxSync/Drive per row — building a
// gallery link and (when set) a cover is free string-building, but LuxSync's
// /api/gallery is rate-limited to 20/min, so listing 80+ events' folders
// live on every build isn't viable here the way it is for the homepage's 6
// "recent" cards (getRecentEvents). Instead this reads the cached
// `image_count` column, kept up to date by scripts/register-event.mjs (on
// registration) and scripts/backfill-image-counts.mjs (for existing rows,
// or after photos are added to an already-registered folder).
export async function getAllEvents(): Promise<UplinkEvent[]> {
  const { data, error } = await supabase
    .from("events")
    .select(
      "id,name,event_date,status,drive_folder_id,cover_drive_file_id,external_url,cover_position,image_count_override,image_count",
    )
    .order("event_date", { ascending: false });
  if (error) throw error;

  return ((data ?? []) as EventRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    date: formatDate(row.event_date),
    imageCount: row.drive_folder_id ? (row.image_count ?? 0) : (row.image_count_override ?? 0),
    status: row.status,
    cover: row.cover_drive_file_id ? driveThumbUrl(row.cover_drive_file_id) : "",
    coverPosition: row.cover_position,
    galleryUrl: row.drive_folder_id ? driveGalleryUrl(row.drive_folder_id) : row.external_url || "/",
  }));
}

export async function getTimelineImages(): Promise<UplinkImage[]> {
  const { data, error } = await supabase
    .from("curated_images")
    .select("id,drive_file_id,category,year,character,cosplayer,event_label")
    .eq("timeline_pick", true)
    .order("year", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as CuratedImageRow[]).map(mapCuratedRow);
}

export async function getFeaturedCosplay(limit = 6): Promise<UplinkImage[]> {
  const { data, error } = await supabase
    .from("curated_images")
    .select("id,drive_file_id,category,year,character,cosplayer,event_label")
    .eq("featured", true)
    .order("year", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return ((data ?? []) as CuratedImageRow[]).map(mapCuratedRow);
}

function mapFanartRow(row: FanartRow): FanartPiece {
  const imageSrc = row.image_drive_file_id
    ? driveFullUrl(row.image_drive_file_id)
    : (row.image_url ?? "");
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    artistUrl: row.artist_url ?? undefined,
    imageSrc,
    imageAlt:
      row.image_alt ||
      `${row.title} — ${row.kind === "commission" ? "commissioned" : "fan"} art by ${row.artist}`,
    kind: row.kind,
    year: row.year ?? undefined,
    note: row.note ?? undefined,
    objectPosition: row.cover_position ?? undefined,
  };
}

// Fanart / commissioned pieces live in their own table (supabase/schema.sql).
// Return [] instead of throwing when the table hasn't been created yet, so a
// not-yet-applied schema never breaks the static build or the rest of the page.
export async function getFanart(): Promise<FanartPiece[]> {
  const { data, error } = await supabase
    .from("fanart")
    .select(
      "id,title,artist,artist_url,image_drive_file_id,image_url,image_alt,kind,year,note,cover_position",
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) {
    console.warn(`[fanart] fanart table unavailable, rendering empty wall: ${error.message}`);
    return [];
  }
  return ((data ?? []) as FanartRow[]).map(mapFanartRow);
}

export async function getCharacterIndex(): Promise<CharacterCategory[]> {
  const [{ data: chars, error: charsError }, { data: images, error: imagesError }] = await Promise.all([
    supabase.from("characters").select("id,name,designation,href,cover_drive_file_id"),
    supabase.from("curated_images").select("character"),
  ]);
  if (charsError) throw charsError;
  if (imagesError) throw imagesError;

  const counts = new Map<string, number>();
  for (const row of images ?? []) {
    if (!row.character) continue;
    counts.set(row.character, (counts.get(row.character) ?? 0) + 1);
  }

  return ((chars ?? []) as CharacterRow[]).map((c) => ({
    id: c.id,
    name: c.name,
    designation: c.designation,
    count: counts.get(c.name) ?? 0,
    cover: c.cover_drive_file_id ? driveThumbUrl(c.cover_drive_file_id) : "",
    href: c.href,
  }));
}
