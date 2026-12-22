import { useCallback, useEffect, useState } from "react";
import { deleteSeries, fetchSeries, upsertSeries, uploadImage } from "@/lib/cms/queries";
import type { MediaImage, Series } from "@/lib/cms/types";

const emptyImage = (alt = "Series cover"): MediaImage => ({
  type: "image",
  id: crypto.randomUUID(),
  src: "",
  alt,
  orientation: "landscape",
  aspect: "3/2",
});

const emptySeries = (): Series => ({
  slug: "",
  name: "",
  description: "",
  thumbnail: emptyImage(),
  posts: [],
});

const inputClass =
  "w-full rounded-xl bg-paper px-3 py-2 font-sans text-sm text-ink shadow-2xs placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-[#C2592B]/40";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function SeriesPanel() {
  const [series, setSeries] = useState<Series[] | null>(null);
  const [editing, setEditing] = useState<Series | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setSeries(await fetchSeries());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const startNew = () => setEditing(emptySeries());

  const handleSaved = async () => {
    setEditing(null);
    await load();
  };

  const handleDelete = async (item: Series) => {
    const postCount = item.posts.length;
    const message = postCount
      ? `Delete “${item.name}”? This will remove the series and its ${postCount} post assignment${postCount === 1 ? "" : "s"}. The posts themselves will not be deleted.`
      : `Delete “${item.name}”? This cannot be undone.`;
    if (!window.confirm(message)) return;

    setError(null);
    try {
      await deleteSeries(item.slug);
      if (editing?.slug === item.slug) setEditing(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-ink">Series</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Group related posts into collections. Posts can belong to more than one series.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="rounded-full bg-[#C2592B] px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-paper shadow-2xs transition-transform hover:-translate-y-0.5"
        >
          + New series
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-mono text-xs text-red-700">
          {error}
        </p>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          {series === null ? (
            <p className="font-mono text-xs text-ink-mute">Loading series…</p>
          ) : series.length === 0 ? (
            <div className="rounded-3xl bg-ink/[0.03] px-6 py-14 text-center">
              <p className="font-display text-xl italic text-ink-soft">
                No series yet. Create the first one.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {series.map((item) => (
                <li
                  key={item.slug}
                  className="flex flex-wrap items-center gap-4 rounded-2xl bg-ink/[0.03] p-4 transition-colors hover:bg-[#EFE9DF]/85"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#E8E2D5]">
                    {item.thumbnail.src ? (
                      <img
                        src={item.thumbnail.src}
                        alt={item.thumbnail.alt || item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center font-mono text-[9px] uppercase tracking-widest text-ink-mute">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl text-ink">{item.name}</h3>
                    <p className="mt-0.5 break-all font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                      {item.slug}
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">
                      {item.posts.length} {item.posts.length === 1 ? "post" : "posts"}
                    </p>
                    {item.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-ink-soft">{item.description}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 gap-2 font-mono text-[10px] uppercase tracking-widest">
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="rounded-full bg-paper px-3.5 py-1.5 text-ink shadow-2xs transition-colors hover:bg-[#D49B27]/25"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item)}
                      className="rounded-full bg-red-500/10 px-3.5 py-1.5 text-red-700 transition-colors hover:bg-red-600 hover:text-white"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {editing && (
          <SeriesEditor
            key={editing.slug || "new-series"}
            initial={editing}
            onSaved={handleSaved}
            onCancel={() => setEditing(null)}
          />
        )}
      </div>
    </section>
  );
}

function SeriesEditor({
  initial,
  onSaved,
  onCancel,
}: {
  initial: Series;
  onSaved: () => Promise<void>;
  onCancel: () => void;
}) {
  const isExisting = Boolean(initial.slug);
  const [value, setValue] = useState<Series>({
    ...initial,
    thumbnail: initial.thumbnail?.src
      ? { ...initial.thumbnail }
      : emptyImage(initial.name || "Series cover"),
  });
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isExisting);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateName = (name: string) => {
    setValue((current) => ({
      ...current,
      name,
      slug: slugManuallyEdited ? current.slug : slugify(name),
      thumbnail: {
        ...current.thumbnail,
        alt: current.thumbnail.src ? current.thumbnail.alt : name || "Series cover",
      },
    }));
  };

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(file);
      setValue((current) => ({
        ...current,
        thumbnail: {
          ...current.thumbnail,
          src: url,
          alt: current.thumbnail.alt || current.name || "Series cover",
        },
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setUploading(false);
    }
  };

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setSaving(true);
        setError(null);
        try {
          await upsertSeries({
            ...value,
            slug: value.slug.trim(),
            name: value.name.trim(),
            description: value.description.trim(),
            thumbnail: {
              ...value.thumbnail,
              alt: value.thumbnail.alt || value.name,
            },
          });
          await onSaved();
        } catch (e) {
          setError(e instanceof Error ? e.message : String(e));
        } finally {
          setSaving(false);
        }
      }}
      className="h-fit space-y-4 rounded-3xl bg-[#EFE9DF]/85 p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#7A659B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7A659B]" />
          {isExisting ? "Edit series" : "New series"}
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="font-mono text-[10px] uppercase tracking-widest text-ink-mute hover:text-ink"
        >
          Close
        </button>
      </div>

      <label className="block space-y-1.5">
        <span className="block pl-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
          Name
        </span>
        <input
          required
          value={value.name}
          onChange={(event) => updateName(event.target.value)}
          placeholder="e.g. Walking the Himalayas"
          className={inputClass}
        />
      </label>

      <label className="block space-y-1.5">
        <span className="block pl-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
          Slug
        </span>
        <input
          required
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          title="Use lowercase letters, numbers and hyphens."
          disabled={isExisting}
          value={value.slug}
          onChange={(event) => {
            setSlugManuallyEdited(true);
            setValue((current) => ({ ...current, slug: slugify(event.target.value) }));
          }}
          placeholder="walking-the-himalayas"
          className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
        />
        {isExisting && (
          <span className="block text-[11px] text-ink-mute">
            The slug is locked so existing post assignments are not disrupted.
          </span>
        )}
      </label>

      <label className="block space-y-1.5">
        <span className="block pl-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
          Description
        </span>
        <textarea
          rows={4}
          value={value.description}
          onChange={(event) =>
            setValue((current) => ({ ...current, description: event.target.value }))
          }
          placeholder="A short introduction to this series…"
          className={`${inputClass} resize-y`}
        />
      </label>

      <div className="space-y-2">
        <span className="block pl-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
          Series thumbnail
        </span>
        {value.thumbnail.src && (
          <img
            src={value.thumbnail.src}
            alt={value.thumbnail.alt || value.name}
            className="aspect-[3/2] w-full rounded-xl object-cover"
          />
        )}
        <input
          type="url"
          value={value.thumbnail.src}
          onChange={(event) =>
            setValue((current) => ({
              ...current,
              thumbnail: { ...current.thumbnail, src: event.target.value },
            }))
          }
          placeholder="Paste image URL"
          className={inputClass}
        />
        <label className="inline-flex cursor-pointer items-center rounded-full bg-paper px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink shadow-2xs transition-colors hover:bg-[#D49B27]/25">
          {uploading ? "Uploading…" : "Upload image"}
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            className="hidden"
            onChange={(event) => {
              void handleUpload(event.target.files?.[0]);
              event.currentTarget.value = "";
            }}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="font-mono text-[11px] text-red-700">
          {error}
        </p>
      )}

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={saving || uploading || !value.name.trim() || !value.slug.trim()}
          className="rounded-full bg-[#C2592B] px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-paper shadow-2xs transition-transform hover:-translate-y-0.5 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save series"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full bg-paper px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-ink-soft shadow-2xs hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
