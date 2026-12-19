"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { driveThumbUrl } from "@/lib/luxsync";

type Kind = "fanart" | "commission";
type Position = "top" | "center" | "bottom";

type FanartRow = {
  id: string;
  title: string;
  artist: string;
  artist_url: string | null;
  image_drive_file_id: string | null;
  image_url: string | null;
  image_alt: string | null;
  kind: Kind;
  year: number | null;
  note: string | null;
  cover_position: Position;
  sort_order: number;
};

type FanartForm = {
  id: string;
  title: string;
  artist: string;
  artist_url: string;
  image_drive_file_id: string;
  image_url: string;
  image_alt: string;
  kind: Kind;
  year: string;
  note: string;
  cover_position: Position;
  sort_order: string;
};

const SELECT =
  "id,title,artist,artist_url,image_drive_file_id,image_url,image_alt,kind,year,note,cover_position,sort_order";

const input =
  "w-full border border-cyan/30 bg-black px-2 py-1.5 font-technical text-xs text-ink focus:border-cyan";

function blankForm(): FanartForm {
  return {
    id: "",
    title: "",
    artist: "",
    artist_url: "",
    image_drive_file_id: "",
    image_url: "",
    image_alt: "",
    kind: "fanart",
    year: String(new Date().getFullYear()),
    note: "",
    cover_position: "center",
    sort_order: "0",
  };
}

function toForm(row: FanartRow): FanartForm {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    artist_url: row.artist_url ?? "",
    image_drive_file_id: row.image_drive_file_id ?? "",
    image_url: row.image_url ?? "",
    image_alt: row.image_alt ?? "",
    kind: row.kind,
    year: row.year == null ? "" : String(row.year),
    note: row.note ?? "",
    cover_position: row.cover_position,
    sort_order: String(row.sort_order),
  };
}

function toPayload(form: FanartForm) {
  return {
    title: form.title.trim(),
    artist: form.artist.trim(),
    artist_url: form.artist_url.trim() || null,
    image_drive_file_id: form.image_drive_file_id.trim() || null,
    image_url: form.image_url.trim() || null,
    image_alt: form.image_alt.trim() || null,
    kind: form.kind,
    year: form.year.trim() ? Number(form.year) : null,
    note: form.note.trim() || null,
    cover_position: form.cover_position,
    sort_order: form.sort_order.trim() ? Number(form.sort_order) : 0,
  };
}

function previewSrc(form: FanartForm): string | null {
  const driveId = form.image_drive_file_id.trim();
  if (driveId) return driveThumbUrl(driveId);
  return form.image_url.trim() || null;
}

function hasImageSource(form: FanartForm): boolean {
  return Boolean(form.image_drive_file_id.trim() || form.image_url.trim());
}

function Thumb({ form }: { form: FanartForm }) {
  const src = previewSrc(form);
  if (!src) {
    return (
      <span className="font-technical text-[9px] text-mute">no image set</span>
    );
  }
  return (
    <div className="relative h-16 w-12 shrink-0 overflow-hidden border border-cyan/20 bg-deep">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="Fanart preview" className="h-full w-full object-cover" />
    </div>
  );
}

export function FanartPanel() {
  const [rows, setRows] = useState<FanartRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<FanartForm>(blankForm);
  const [creating, setCreating] = useState<FanartForm>(blankForm);
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from("fanart")
      .select(SELECT)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setRows(data as FanartRow[]);
    setLoading(false);
  }

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("fanart")
        .select(SELECT)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) setError(error.message);
      else setRows(data as FanartRow[]);
      setLoading(false);
    })();
  }, []);

  function startEdit(row: FanartRow) {
    setEditingId(row.id);
    setDraft(toForm(row));
  }

  async function saveEdit() {
    if (!hasImageSource(draft)) {
      setError("Add a Drive file id or an image URL before saving.");
      return;
    }
    setSaving(true);
    setError(null);
    const { error } = await supabase
      .from("fanart")
      .update(toPayload(draft))
      .eq("id", editingId);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setEditingId(null);
    load();
  }

  async function remove(id: string) {
    if (!window.confirm(`Delete fanart piece "${id}"?`)) return;
    setError(null);
    const { error } = await supabase.from("fanart").delete().eq("id", id);
    if (error) setError(error.message);
    else load();
  }

  async function createRow(e: React.FormEvent) {
    e.preventDefault();
    if (!hasImageSource(creating)) {
      setError("Add a Drive file id or an image URL before saving.");
      return;
    }
    setSaving(true);
    setError(null);
    const { error } = await supabase.from("fanart").insert({
      id: creating.id.trim(),
      ...toPayload(creating),
    });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setCreating(blankForm());
    load();
  }

  return (
    <div>
      {error && (
        <p className="mb-4 border border-signal/40 bg-signal/10 px-3 py-2 font-technical text-xs text-signal">
          {error}
        </p>
      )}

      <form
        onSubmit={createRow}
        className="mb-6 grid grid-cols-1 gap-2 border border-cyan/15 bg-deep/40 p-4 sm:grid-cols-3"
      >
        <p className="col-span-1 font-technical text-[10px] tracking-[0.15em] text-cyan sm:col-span-3">
          ADD FANART / COMMISSION PIECE
        </p>
        <input
          className={input}
          placeholder="id (slug)"
          aria-label="ID slug"
          required
          value={creating.id}
          onChange={(e) => setCreating({ ...creating, id: e.target.value })}
        />
        <input
          className={input}
          placeholder="title"
          aria-label="Title"
          required
          value={creating.title}
          onChange={(e) => setCreating({ ...creating, title: e.target.value })}
        />
        <input
          className={input}
          placeholder="artist"
          aria-label="Artist"
          required
          value={creating.artist}
          onChange={(e) => setCreating({ ...creating, artist: e.target.value })}
        />
        <input
          className={input}
          placeholder="artist_url (optional)"
          aria-label="Artist URL"
          value={creating.artist_url}
          onChange={(e) => setCreating({ ...creating, artist_url: e.target.value })}
        />
        <select
          className={input}
          aria-label="Kind"
          value={creating.kind}
          onChange={(e) => setCreating({ ...creating, kind: e.target.value as Kind })}
        >
          <option value="fanart">fanart</option>
          <option value="commission">commission</option>
        </select>
        <input
          className={input}
          type="number"
          placeholder="year"
          aria-label="Year"
          value={creating.year}
          onChange={(e) => setCreating({ ...creating, year: e.target.value })}
        />
        <input
          className={input}
          placeholder="image_drive_file_id (or image_url)"
          aria-label="Image Drive file ID"
          value={creating.image_drive_file_id}
          onChange={(e) =>
            setCreating({ ...creating, image_drive_file_id: e.target.value })
          }
        />
        <input
          className={input}
          placeholder="image_url (public https link)"
          aria-label="Image URL"
          value={creating.image_url}
          onChange={(e) => setCreating({ ...creating, image_url: e.target.value })}
        />
        <input
          className={input}
          placeholder="image_alt (optional)"
          aria-label="Image alt text"
          value={creating.image_alt}
          onChange={(e) => setCreating({ ...creating, image_alt: e.target.value })}
        />
        <input
          className={`${input} sm:col-span-2`}
          placeholder="note / caption (optional)"
          aria-label="Note or caption"
          value={creating.note}
          onChange={(e) => setCreating({ ...creating, note: e.target.value })}
        />
        <select
          className={input}
          aria-label="Cover crop"
          value={creating.cover_position}
          onChange={(e) =>
            setCreating({ ...creating, cover_position: e.target.value as Position })
          }
        >
          <option value="center">cover crop: center</option>
          <option value="top">cover crop: top</option>
          <option value="bottom">cover crop: bottom</option>
        </select>
        <div className="flex items-center gap-3">
          <input
            className={input}
            type="number"
            placeholder="sort order"
            aria-label="Sort order"
            value={creating.sort_order}
            onChange={(e) => setCreating({ ...creating, sort_order: e.target.value })}
          />
          <Thumb form={creating} />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="col-span-1 border border-cyan bg-cyan px-4 py-1.5 font-display text-xs font-bold tracking-[0.1em] text-black disabled:opacity-50 sm:col-span-3"
        >
          {saving ? "SAVING..." : "ADD"}
        </button>
      </form>

      {loading ? (
        <p className="font-technical text-xs text-mute">LOADING...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse font-technical text-xs">
            <thead>
              <tr className="border-b border-cyan/15 text-left text-mute">
                <th className="p-2">ID</th>
                <th className="p-2">Title</th>
                <th className="p-2">Artist</th>
                <th className="p-2">Kind</th>
                <th className="p-2">Year</th>
                <th className="p-2">Image</th>
                <th className="p-2">Sort</th>
                <th className="p-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) =>
                editingId === row.id ? (
                  <tr key={row.id} className="border-b border-cyan/10 align-top">
                    <td className="p-2 text-mute">{row.id}</td>
                    <td className="min-w-40 p-2">
                      <input
                        className={input}
                        aria-label="Title"
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      />
                    </td>
                    <td className="min-w-44 p-2">
                      <div className="flex flex-col gap-1">
                        <input
                          className={input}
                          aria-label="Artist"
                          value={draft.artist}
                          onChange={(e) => setDraft({ ...draft, artist: e.target.value })}
                        />
                        <input
                          className={input}
                          placeholder="artist_url"
                          aria-label="Artist URL"
                          value={draft.artist_url}
                          onChange={(e) =>
                            setDraft({ ...draft, artist_url: e.target.value })
                          }
                        />
                      </div>
                    </td>
                    <td className="p-2">
                      <select
                        className={input}
                        aria-label="Kind"
                        value={draft.kind}
                        onChange={(e) =>
                          setDraft({ ...draft, kind: e.target.value as Kind })
                        }
                      >
                        <option value="fanart">fanart</option>
                        <option value="commission">commission</option>
                      </select>
                    </td>
                    <td className="w-20 p-2">
                      <input
                        className={input}
                        type="number"
                        aria-label="Year"
                        value={draft.year}
                        onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                      />
                    </td>
                    <td className="min-w-52 p-2">
                      <div className="flex flex-col gap-1">
                        <input
                          className={input}
                          placeholder="image_drive_file_id"
                          aria-label="Image Drive file ID"
                          value={draft.image_drive_file_id}
                          onChange={(e) =>
                            setDraft({ ...draft, image_drive_file_id: e.target.value })
                          }
                        />
                        <input
                          className={input}
                          placeholder="image_url"
                          aria-label="Image URL"
                          value={draft.image_url}
                          onChange={(e) =>
                            setDraft({ ...draft, image_url: e.target.value })
                          }
                        />
                        <input
                          className={input}
                          placeholder="image_alt"
                          aria-label="Image alt text"
                          value={draft.image_alt}
                          onChange={(e) =>
                            setDraft({ ...draft, image_alt: e.target.value })
                          }
                        />
                        <input
                          className={input}
                          placeholder="note / caption"
                          aria-label="Note or caption"
                          value={draft.note}
                          onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                        />
                        <select
                          className={input}
                          aria-label="Cover crop"
                          value={draft.cover_position}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              cover_position: e.target.value as Position,
                            })
                          }
                        >
                          <option value="center">center</option>
                          <option value="top">top</option>
                          <option value="bottom">bottom</option>
                        </select>
                      </div>
                    </td>
                    <td className="w-20 p-2">
                      <div className="flex flex-col items-start gap-2">
                        <input
                          className={input}
                          type="number"
                          aria-label="Sort order"
                          value={draft.sort_order}
                          onChange={(e) =>
                            setDraft({ ...draft, sort_order: e.target.value })
                          }
                        />
                        <Thumb form={draft} />
                      </div>
                    </td>
                    <td className="whitespace-nowrap p-2">
                      <button
                        onClick={saveEdit}
                        disabled={saving}
                        className="mr-2 text-cyan hover:underline"
                      >
                        SAVE
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-mute hover:underline"
                      >
                        CANCEL
                      </button>
                    </td>
                  </tr>
                ) : (
                  <tr key={row.id} className="border-b border-cyan/10 align-top">
                    <td className="truncate p-2 text-mute">{row.id}</td>
                    <td className="p-2 text-ink">{row.title}</td>
                    <td className="p-2">
                      <p className="text-ink">{row.artist}</p>
                      {row.artist_url && (
                        <p className="max-w-40 truncate text-[10px] text-mute">
                          {row.artist_url}
                        </p>
                      )}
                    </td>
                    <td className="p-2 text-mute">{row.kind}</td>
                    <td className="p-2 text-mute">{row.year ?? "—"}</td>
                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <Thumb form={toForm(row)} />
                        <span className="max-w-40 truncate text-[10px] text-mute">
                          {row.image_drive_file_id
                            ? `Drive: ${row.image_drive_file_id}`
                            : (row.image_url ?? "—")}
                        </span>
                      </div>
                    </td>
                    <td className="p-2 text-mute">{row.sort_order}</td>
                    <td className="whitespace-nowrap p-2">
                      <button
                        onClick={() => startEdit(row)}
                        className="mr-2 text-cyan hover:underline"
                      >
                        EDIT
                      </button>
                      <button
                        onClick={() => remove(row.id)}
                        className="text-signal hover:underline"
                      >
                        DELETE
                      </button>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
