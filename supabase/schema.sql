-- Xymiku.39 archive schema.
--
-- Lives in its own `xymiku_site` schema inside the shared `thebooleanjulian`
-- Supabase project (one project, one schema per app). Run this in that
-- project's SQL editor (Database -> SQL Editor -> New query), then add
-- `xymiku_site` to Project Settings -> Data API -> Exposed schemas.
-- lib/supabase.ts and scripts/*.mjs set `db.schema` to match.
--
-- Photos themselves are NOT stored here or in Supabase Storage. Each event
-- just points at the Google Drive folder its deliverables already live in
-- (the existing PhotoVault workflow); LuxSync (https://luxsync-v3...) is the
-- Drive-reading, image-caching layer, and lib/data.ts calls its public API
-- at build time to list/render an event's photos. This table only holds the
-- metadata + curation choices LuxSync has no concept of.
--
-- Safe to re-run.

create schema if not exists xymiku_site;

create table if not exists xymiku_site.events (
  id text primary key,
  name text not null,
  event_date date not null,
  status text not null default 'processing' check (status in ('online', 'processing', 'archived')),
  -- Nullable: a "processing" event may not have its Drive folder set up yet.
  drive_folder_id text,
  -- Optional manual pick for the homepage card's cover photo. When unset,
  -- falls back to the chronologically first file in drive_folder_id.
  cover_drive_file_id text,
  -- Fallback link for events with no drive_folder_id yet (e.g. a preview
  -- gallery hosted elsewhere). Ignored once drive_folder_id is set — the
  -- card then always links to that folder's LuxSync gallery instead.
  external_url text,
  -- Vertical crop bias for the cover photo in its fixed-aspect card box
  -- (object-position). Landscape covers crop fine at "center"; portrait
  -- covers often need "top" to keep a face in frame.
  cover_position text not null default 'center' check (cover_position in ('top', 'center', 'bottom')),
  -- Manual image count for events with no drive_folder_id (e.g. delivered
  -- via Pixieset/Lightroom instead of Drive) — there's no API to count
  -- those automatically. Leave unset to just hide the "N IMAGES" line.
  image_count_override int,
  -- Cached count of files in drive_folder_id, as last computed by
  -- scripts/register-event.mjs or scripts/backfill-image-counts.mjs.
  -- Cached rather than computed live on /gallery because that page lists
  -- every event at once, and LuxSync's /api/gallery is rate-limited to
  -- 20/min — fine for one event (register-event.mjs) or six
  -- (getRecentEvents), not for the whole archive per build.
  image_count int,
  created_at timestamptz not null default now()
);

-- Cross-event curated picks (featured cosplay, timeline, portfolio, and
-- character-index cover art) reference a single Drive file id directly —
-- these can point at any public Drive image, not just ones inside an
-- `events` row's folder.
create table if not exists xymiku_site.curated_images (
  id text primary key,
  drive_file_id text not null,
  category text not null check (category in ('cosplay', 'event', 'portrait', 'conceptual')),
  year int not null,
  character text,
  cosplayer text,
  event_label text,
  featured boolean not null default false,
  timeline_pick boolean not null default false,
  portfolio_pick boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists curated_images_character_idx on xymiku_site.curated_images(character);

create table if not exists xymiku_site.characters (
  id text primary key,
  name text not null,
  designation text not null,
  href text not null default '#',
  cover_drive_file_id text,
  created_at timestamptz not null default now()
);

-- Human-made fanart and commissioned pieces, credited and linked back to the
-- artist. An image can come from a Drive file (LuxSync thumb/full, same as
-- curated_images) or any public external URL; a Drive id wins if both are set.
create table if not exists xymiku_site.fanart (
  id text primary key,
  title text not null,
  artist text not null,
  artist_url text,
  image_drive_file_id text,
  image_url text,
  image_alt text,
  kind text not null default 'fanart' check (kind in ('fanart', 'commission')),
  year int,
  note text,
  cover_position text not null default 'center' check (cover_position in ('top', 'center', 'bottom')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  check (image_drive_file_id is not null or image_url is not null)
);

-- Data API roles need explicit grants on a non-public schema. Row-level
-- security below is what actually limits what each role can do.
grant usage on schema xymiku_site to anon, authenticated, service_role;
grant all on all tables in schema xymiku_site to anon, authenticated, service_role;
alter default privileges in schema xymiku_site grant all on tables to anon, authenticated, service_role;

-- This is a public photo archive: anyone can read. Writes come from either
-- the service role (scripts/register-event.mjs, never shipped to the
-- browser) or a signed-in Supabase Auth user whose email matches
-- ADMIN_EMAIL below (the /admin dashboard) — never from the anon key alone.
-- Auth users are shared by every app in the project, so this email check
-- is what keeps other apps' accounts out.
alter table xymiku_site.events enable row level security;
alter table xymiku_site.curated_images enable row level security;
alter table xymiku_site.characters enable row level security;
alter table xymiku_site.fanart enable row level security;

drop policy if exists "public read events" on xymiku_site.events;
drop policy if exists "public read curated_images" on xymiku_site.curated_images;
drop policy if exists "public read characters" on xymiku_site.characters;
drop policy if exists "public read fanart" on xymiku_site.fanart;
create policy "public read events" on xymiku_site.events for select using (true);
create policy "public read curated_images" on xymiku_site.curated_images for select using (true);
create policy "public read characters" on xymiku_site.characters for select using (true);
create policy "public read fanart" on xymiku_site.fanart for select using (true);

-- Replace with the email of the one account that should be able to use
-- /admin. Create that user in Supabase Auth -> Users -> Add user if it
-- doesn't exist yet (keep public sign-ups disabled for the whole project).
drop policy if exists "admin write events" on xymiku_site.events;
drop policy if exists "admin write curated_images" on xymiku_site.curated_images;
drop policy if exists "admin write characters" on xymiku_site.characters;
drop policy if exists "admin write fanart" on xymiku_site.fanart;
create policy "admin write events" on xymiku_site.events for all
  using (auth.jwt() ->> 'email' = 'ADMIN_EMAIL')
  with check (auth.jwt() ->> 'email' = 'ADMIN_EMAIL');
create policy "admin write curated_images" on xymiku_site.curated_images for all
  using (auth.jwt() ->> 'email' = 'ADMIN_EMAIL')
  with check (auth.jwt() ->> 'email' = 'ADMIN_EMAIL');
create policy "admin write characters" on xymiku_site.characters for all
  using (auth.jwt() ->> 'email' = 'ADMIN_EMAIL')
  with check (auth.jwt() ->> 'email' = 'ADMIN_EMAIL');
create policy "admin write fanart" on xymiku_site.fanart for all
  using (auth.jwt() ->> 'email' = 'ADMIN_EMAIL')
  with check (auth.jwt() ->> 'email' = 'ADMIN_EMAIL');
