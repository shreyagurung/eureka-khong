
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  deletePost,
  fetchAllPosts,
  fetchPlaces,
  fetchPostBySlug,
  fetchSeries,
  fetchTags,
  fetchSpaces,
  fetchChildTopics,
  parseVideoUrl,
  upsertPost,
  type PostInput,
} from "@/lib/cms/queries";
import type {
  ContentBlock,
  MediaImage,
  MediaVideo,
  Post,
  Series,
  Space,
  Topic,
} from "@/lib/cms/types";
import { ImageUploadButton } from "./admin.index";
import { BlockRenderer } from "@/components/blocks/Blocks";

export const Route = createFileRoute("/admin/posts/$slug")({
  component: PostEditor,
});

const inputCls =
  "w-full rounded-xl bg-paper px-3.5 py-2.5 font-sans text-sm text-ink shadow-2xs placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-[#C2592B]/40";

const empty: PostInput = {
  slug: "",
  title: "",
  date: new Date().toISOString().slice(0, 10),
  excerpt: "",
  cover: {
    type: "image",
    id: "cover",
    src: "",
    alt: "",
    orientation: "landscape",
    aspect: "3/2",
  },
  thumbnail: undefined,
  spaces: [],
  topicSlugs: [],
  topic: "",
  topics: [],
  tags: [],
  place: "",
  format: "essay",
  featured: false,
  readingTime: 5,
  status: "draft",
  body: [],
  related: [],
  series: [],
};

function PostEditor() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const isNew = slug === "new";

  const [form, setForm] = useState<PostInput | null>(null);
  const [originalSlug, setOriginalSlug] = useState<string | undefined>(
    undefined,
  );
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [seriesList, setSeriesList] = useState<Series[]>([]);
  const [tags, setTags] = useState<{ slug: string; name: string }[]>([]);
  const [places, setPlaces] = useState<{ slug: string; name: string }[]>([]);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const [spaceRows, topicRows, g, p, posts, series] = await Promise.all([
        fetchSpaces(),
        fetchChildTopics(),
        fetchTags(),
        fetchPlaces(),
        fetchAllPosts(),
        fetchSeries(),
      ]);

      setSpaces(spaceRows);
      setTopics(topicRows);
      setSeriesList(series);
      setTags(g);
      setPlaces(p);
      setAllPosts(posts);

      if (isNew) {
        setForm({ ...empty });
      } else {
        const existing = await fetchPostBySlug(slug);

        if (existing) {
          setForm({
            slug: existing.slug,
            title: existing.title,
            date: existing.date.slice(0, 10),
            excerpt: existing.excerpt,
            cover: existing.cover,
            thumbnail: existing.thumbnail,
            spaces: existing.spaces ?? [],
            topicSlugs: existing.topicSlugs ?? [],
            topic: existing.topic,
            topics: existing.topics,
            tags: existing.tags,
            place: existing.place,
            format: existing.format,
            featured: existing.featured,
            readingTime: existing.readingTime,
            status: existing.visibility === "public" ? "published" : "draft",
            body: existing.body,
            related: existing.related,
            series: existing.series ?? [],
          });
          setOriginalSlug(existing.slug);
        } else {
          setErr(`No post with slug "${slug}"`);
        }
      }
    })().catch((e) => setErr(e instanceof Error ? e.message : String(e)));
  }, [slug, isNew]);

  const update = (patch: Partial<PostInput>) =>
    setForm((f) => (f ? { ...f, ...patch } : f));

  const save = async (publish?: boolean) => {
    if (!form) return;

    setBusy(true);
    setErr(null);

    try {
      const final: PostInput = {
        ...form,
        status:
          publish === undefined ? form.status : publish ? "published" : "draft",
      };

      await upsertPost(final, originalSlug);

      navigate({
        to: "/admin/posts/$slug",
        params: { slug: final.slug },
      });

      setOriginalSlug(final.slug);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!originalSlug) return;
    if (!confirm("Delete this entry? This cannot be undone.")) return;

    await deletePost(originalSlug);
    navigate({ to: "/admin" });
  };

  if (err && !form) {
    return (
      <p className="rounded-2xl bg-red-50 px-4 py-3 font-mono text-sm text-red-700">
        {err}
      </p>
    );
  }

  if (!form) {
    return <p className="font-mono text-xs text-ink-mute">Loading editor…</p>;
  }

  return (
    <div className="space-y-8 font-home-body text-ink">
      {/* HEADER BAR */}
      <header className="flex flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-[#EFE9DF]/85 p-6 sm:p-8">
        <div className="min-w-0">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-soft shadow-2xs transition-colors hover:text-[#C2592B]"
          >
            <span>←</span>
            <span>Dashboard</span>
          </Link>

          <h1 className="mt-3 truncate font-display text-3xl text-ink sm:text-4xl">
            {isNew ? (
              <>
                New{" "}
                <span className="font-normal italic text-[#C2592B]">
                  entry.
                </span>
              </>
            ) : (
              form.title || "Untitled"
            )}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isNew && (
            <Link
              to="/journal/$slug"
              params={{ slug: form.slug }}
              className="rounded-full bg-paper px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-ink-soft shadow-2xs transition-colors hover:text-[#3D7A5A]"
            >
              View
            </Link>
          )}

          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="rounded-full bg-[#3D7A5A]/15 px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-[#26543C] shadow-2xs transition-colors hover:bg-[#3D7A5A]/25"
          >
            Preview
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => save(false)}
            className="rounded-full bg-paper px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-ink shadow-2xs transition-colors hover:bg-[#D49B27]/25 disabled:opacity-50"
          >
            Save draft
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => save(true)}
            className="rounded-full bg-[#C2592B] px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-paper shadow-2xs transition-transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            Publish
          </button>

          {!isNew && (
            <button
              type="button"
              onClick={remove}
              className="rounded-full bg-red-500/10 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-red-700 transition-colors hover:bg-red-600 hover:text-white"
            >
              Delete
            </button>
          )}
        </div>
      </header>

      {err && (
        <p className="rounded-2xl bg-red-50 px-4 py-3 font-mono text-xs text-red-700">
          {err}
        </p>
      )}

      {/* EDITOR */}
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        {/* MAIN COLUMN */}
        <div className="min-w-0 space-y-6">
          <div className="space-y-5 rounded-3xl bg-ink/[0.03] p-6 sm:p-8">
            <Field label="Title">
              <input
                value={form.title}
                onChange={(e) => update({ title: e.target.value })}
                placeholder="Entry title…"
                className={inputCls + " font-display text-xl"}
              />
            </Field>

            <Field label="Slug">
              <input
                value={form.slug}
                onChange={(e) =>
                  update({
                    slug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]+/g, "-"),
                  })
                }
                placeholder="url-friendly-slug"
                className={inputCls + " font-mono text-xs"}
              />
            </Field>

            <Field label="Excerpt">
              <textarea
                value={form.excerpt}
                onChange={(e) => update({ excerpt: e.target.value })}
                placeholder="A short summary or opening reflection…"
                className={inputCls + " min-h-[88px] resize-none"}
              />
            </Field>
          </div>

          {/* COVER IMAGE */}
          <fieldset className="space-y-4 rounded-3xl bg-[#EFE9DF]/70 p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#3D7A5A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
              <span>Cover image</span>
            </div>

            <Field label="URL">
              <input
                value={form.cover.src}
                onChange={(e) =>
                  update({ cover: { ...form.cover, src: e.target.value } })
                }
                className={inputCls}
              />
              <ImageUploadButton
                onUploaded={(url) =>
                  update({ cover: { ...form.cover, src: url } })
                }
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Alt text">
                <input
                  value={form.cover.alt}
                  onChange={(e) =>
                    update({ cover: { ...form.cover, alt: e.target.value } })
                  }
                  className={inputCls}
                />
              </Field>

              <Field label="Credit">
                <input
                  value={form.cover.credit ?? ""}
                  onChange={(e) =>
                    update({
                      cover: { ...form.cover, credit: e.target.value },
                    })
                  }
                  className={inputCls}
                />
              </Field>
            </div>

            <Field label="Caption">
              <input
                value={form.cover.caption ?? ""}
                onChange={(e) =>
                  update({
                    cover: { ...form.cover, caption: e.target.value },
                  })
                }
                className={inputCls}
              />
            </Field>

            {form.cover.src && (
              <div className="overflow-hidden rounded-2xl bg-paper p-2 shadow-2xs">
                <img
                  src={form.cover.src}
                  alt={form.cover.alt}
                  className="max-h-52 w-full rounded-xl object-cover"
                />
              </div>
            )}
          </fieldset>

          {/* THUMBNAIL IMAGE */}
          <fieldset className="space-y-4 rounded-3xl bg-[#EFE9DF]/70 p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#3D7A5A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
              <span>Thumbnail image</span>
            </div>

            <p className="font-sans text-xs leading-relaxed text-ink-soft">
              Used on journal cards and listings. If left empty, the cover image
              will be used.
            </p>

            <Field label="Thumbnail URL">
              <input
                value={form.thumbnail?.src ?? ""}
                onChange={(e) =>
                  update({
                    thumbnail: e.target.value
                      ? {
                          ...(form.thumbnail ?? form.cover),
                          type: "image",
                          id: form.thumbnail?.id ?? "thumbnail",
                          src: e.target.value,
                          alt: form.thumbnail?.alt ?? form.title,
                        }
                      : undefined,
                  })
                }
                className={inputCls}
              />

              <ImageUploadButton
                onUploaded={(url) =>
                  update({
                    thumbnail: {
                      ...(form.thumbnail ?? form.cover),
                      type: "image",
                      id: form.thumbnail?.id ?? "thumbnail",
                      src: url,
                      alt: form.thumbnail?.alt ?? form.title,
                    },
                  })
                }
              />
            </Field>

            {form.thumbnail?.src && (
              <div className="overflow-hidden rounded-2xl bg-paper p-2 shadow-2xs">
                <img
                  src={form.thumbnail.src}
                  alt={form.thumbnail.alt}
                  className="max-h-52 w-full rounded-xl object-cover"
                />
                <button
                  type="button"
                  onClick={() => update({ thumbnail: undefined })}
                  className="mt-2 rounded-full bg-red-500/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-red-700"
                >
                  Remove thumbnail
                </button>
              </div>
            )}
          </fieldset>

          <BlocksEditor
            blocks={form.body}
            onChange={(body) => update({ body })}
          />
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-4 self-start lg:sticky lg:top-24">
          {/* METADATA */}
          <div className="space-y-4 rounded-3xl bg-[#EFE9DF]/85 p-6">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
              <span>Metadata</span>
            </div>

            <Field label="Date">
              <input
                type="date"
                value={form.date.slice(0, 10)}
                onChange={(e) => update({ date: e.target.value })}
                className={inputCls}
              />
            </Field>

            <Field label="Place">
              <select
                value={form.place}
                onChange={(e) => update({ place: e.target.value })}
                className={inputCls}
              >
                <option value="">—</option>
                {places.map((p) => (
                  <option key={p.slug} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Format">
              <select
                value={form.format}
                onChange={(e) =>
                  update({ format: e.target.value as PostInput["format"] })
                }
                className={inputCls}
              >
                {(["essay", "field notes", "visual", "multimedia"] as const).map(
                  (f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ),
                )}
              </select>
            </Field>

            <Field label="Reading time (min)">
              <input
                type="number"
                min={1}
                value={form.readingTime}
                onChange={(e) =>
                  update({ readingTime: Number(e.target.value) })
                }
                className={inputCls}
              />
            </Field>

            <div className="flex items-center justify-between rounded-2xl bg-paper px-3.5 py-2.5 shadow-2xs">
              <label className="flex cursor-pointer items-center gap-2 font-sans text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => update({ featured: e.target.checked })}
                  className="accent-[#C2592B]"
                />
                <span>Featured</span>
              </label>

              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-widest ${
                  form.status === "published"
                    ? "bg-[#3D7A5A]/15 text-[#26543C]"
                    : "bg-ink/[0.07] text-ink-soft"
                }`}
              >
                {form.status}
              </span>
            </div>
          </div>

          {/* SPACES */}
          <div className="space-y-3 rounded-3xl bg-ink/[0.035] p-6">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#D49B27]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
              <span>Spaces</span>
            </div>

            <MultiPick
              options={spaces.map((space) => ({
                value: space.slug,
                label: space.name,
              }))}
              value={form.spaces ?? []}
              onChange={(selected) => {
                const allowedTopics = topics
                  .filter((topic) => selected.includes(topic.spaceSlug ?? ""))
                  .map((topic) => topic.slug);
                update({
                  spaces: selected,
                  topicSlugs: (form.topicSlugs ?? []).filter((slug) =>
                    allowedTopics.includes(slug),
                  ),
                  // Keep legacy fields in sync until the remaining public
                  // pages have been moved to the new taxonomy.
                  topic: selected[0] ?? "",
                  topics: selected.slice(1),
                });
              }}
            />
            <p className="font-mono text-[10px] text-ink-mute">
              A post can belong to more than one Space.
            </p>
          </div>

          {/* TOPICS */}
          <div className="space-y-3 rounded-3xl bg-ink/[0.035] p-6">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#3B6E8C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B6E8C]" />
              <span>Topics</span>
            </div>

            <MultiPick
              options={topics
                .filter((topic) =>
                  (form.spaces ?? []).includes(topic.spaceSlug ?? ""),
                )
                .map((topic) => {
                  const parent = spaces.find(
                    (space) => space.slug === topic.spaceSlug,
                  );
                  return {
                    value: topic.slug,
                    label: parent
                      ? `${topic.name} · ${parent.name}`
                      : topic.name,
                  };
                })}
              value={form.topicSlugs ?? []}
              onChange={(selected) => update({ topicSlugs: selected })}
            />
            <p className="font-mono text-[10px] text-ink-mute">
              Choose Spaces first. Topics are grouped under their parent Space.
            </p>
          </div>

          {/* SERIES */}
          <div className="space-y-3 rounded-3xl bg-ink/[0.035] p-6">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#3B6E8C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B6E8C]" />
              <span>Series</span>
            </div>

            <MultiPick
              options={seriesList.map((item) => ({
                value: item.slug,
                label: item.name,
              }))}
              value={form.series ?? []}
              onChange={(v) => update({ series: v })}
            />

            <p className="font-mono text-[10px] text-ink-mute">
              A post can belong to more than one series. Manage series from the
              dashboard.
            </p>
          </div>

          {/* TAGS */}
          <div className="space-y-3 rounded-3xl bg-ink/[0.035] p-6">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#3D7A5A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
              <span>Tags</span>
            </div>

            <MultiPick
              options={tags.map((t) => ({ value: t.slug, label: t.name }))}
              value={form.tags}
              onChange={(v) => update({ tags: v })}
            />

            <p className="font-mono text-[10px] text-ink-mute">
              Manage tags from the dashboard.
            </p>
          </div>

          {/* RELATED POSTS */}
          <div className="space-y-3 rounded-3xl bg-ink/[0.035] p-6">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#3B6E8C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B6E8C]" />
              <span>Related posts</span>
            </div>

            <MultiPick
              options={allPosts
                .filter((p) => p.slug !== form.slug)
                .map((p) => ({ value: p.slug, label: p.title }))}
              value={form.related}
              onChange={(v) => update({ related: v })}
            />
          </div>
        </aside>
      </div>

      {/* PREVIEW OVERLAY */}
      {previewOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-paper">
          {/* PREVIEW BAR */}
          <div className="sticky top-0 z-50 flex items-center justify-between gap-4 bg-[#C2592B] px-5 py-3 text-paper shadow-md">
            <span className="font-mono text-[10px] uppercase tracking-widest">
              Preview mode · {form.status}
            </span>

            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="rounded-full bg-paper px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-ink transition-colors hover:bg-[#EFE9DF]"
            >
              ✕ Close preview
            </button>
          </div>

          {/* ARTICLE HEADER */}
          <header className="mx-auto max-w-7xl px-6 pt-10 md:pt-14">
            <div className="rounded-[2.25rem] bg-[#EFE9DF]/80 p-6 sm:p-10 md:p-14">
              <div className="grid items-end gap-8 md:grid-cols-12">
                <div className="md:col-span-8">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
                    {form.format}
                    {form.place ? ` · ${form.place}` : ""}
                  </span>

                  <h1 className="mt-5 text-balance font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
                    {form.title || "Untitled"}
                  </h1>
                </div>

                <div className="flex flex-wrap gap-2 md:col-span-4 md:flex-col md:items-end md:text-right">
                  <span className="rounded-full bg-paper px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-soft shadow-2xs">
                    {new Date(form.date).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>

                  <span className="rounded-full bg-paper/75 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-mute">
                    {form.readingTime} min read
                  </span>
                </div>
              </div>

              {form.cover.src && (
                <div className="mt-8">
                  <div className="aspect-[16/9] overflow-hidden rounded-3xl bg-[#E8E2D5] shadow-sm">
                    <img
                      src={form.cover.src}
                      alt={form.cover.alt}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {form.cover.caption && (
                    <p className="mt-3 px-2 font-mono text-[11px] italic tracking-wide text-ink-soft">
                      {form.cover.caption}
                    </p>
                  )}
                </div>
              )}

              {form.excerpt && (
                <div className="mt-8 max-w-3xl">
                  <p className="font-display text-2xl italic leading-[1.35] text-ink/85 md:text-3xl">
                    {form.excerpt}
                  </p>
                </div>
              )}
            </div>
          </header>

          {/* ARTICLE BODY */}
          <article className="mx-auto max-w-5xl px-6 py-14 md:py-20">
            <BlockRenderer blocks={form.body} />
          </article>

          {/* TAGS */}
          {form.tags.length > 0 && (
            <section className="mx-auto mb-14 max-w-3xl px-6">
              <div className="flex flex-wrap items-center gap-2.5 rounded-3xl bg-ink/[0.035] px-6 py-5">
                <span className="mr-1 font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                  Tagged
                </span>

                {form.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-paper px-3.5 py-1 font-mono text-[11px] text-ink-soft shadow-2xs"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </section>
          )}

          <div className="pb-16 text-center">
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="rounded-full bg-[#C2592B] px-6 py-3 font-mono text-[10px] uppercase tracking-widest text-paper"
            >
              ← Back to editor
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block pl-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
        {label}
      </span>
      {children}
    </label>
  );
}

function MultiPick({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const set = new Set(value);

  return (
    <div className="flex max-h-48 flex-wrap gap-1.5 overflow-auto">
      {options.map((o) => {
        const active = set.has(o.value);

        return (
          <button
            type="button"
            key={o.value}
            onClick={() =>
              onChange(
                active ? value.filter((v) => v !== o.value) : [...value, o.value],
              )
            }
            className={
              "rounded-full px-3 py-1 font-sans text-xs transition-all " +
              (active
                ? "bg-ink font-medium text-paper shadow-2xs"
                : "bg-paper text-ink-soft shadow-2xs hover:bg-[#D49B27]/15 hover:text-ink")
            }
          >
            {o.label}
          </button>
        );
      })}

      {options.length === 0 && (
        <span className="font-mono text-[10px] text-ink-mute">
          None available
        </span>
      )}
    </div>
  );
}

// ============= Block editor =============

const BLOCK_TYPES: { type: ContentBlock["type"]; label: string }[] = [
  { type: "text", label: "Rich text" },
  { type: "highlight", label: "Highlight" },
  { type: "quote", label: "Quote" },
  { type: "image", label: "Single image" },
  { type: "image-grid", label: "Image gallery" },
  { type: "video-landscape", label: "Landscape video" },
  { type: "video-grid-portrait", label: "Portrait video gallery" },
  { type: "caption", label: "Caption" },
  { type: "divider", label: "Divider" },
  { type: "reflection", label: "Reflection / Callout" },
  { type: "link", label: "Link / Resource" },
];

function newBlock(type: ContentBlock["type"]): ContentBlock {
  const id = crypto.randomUUID();

  switch (type) {
    case "text":
      return { type, id, body: "" };
    case "highlight":
      return { type, id, body: "" };
    case "quote":
      return { type, id, body: "", cite: "" };
    case "image":
      return {
        type,
        id,
        image: {
          type: "image",
          id: crypto.randomUUID(),
          src: "",
          alt: "",
          orientation: "landscape",
          aspect: "3/2",
        },
      };
    case "image-grid":
      return { type, id, images: [], caption: "" };
    case "video-landscape":
      return {
        type,
        id,
        video: {
          type: "video",
          id: crypto.randomUUID(),
          source: "youtube",
          videoId: "",
          thumbnail: "",
          alt: "",
          orientation: "landscape",
        },
      };
    case "video-grid-portrait":
      return { type, id, videos: [], lightboxGroup: id, caption: "" };
    case "caption":
      return { type, id, body: "" };
    case "divider":
      return { type, id };
    case "reflection":
      return { type, id, label: "Reflection", body: "" };
    case "link":
      return { type, id, title: "", url: "", source: "" };
  }
}

function BlocksEditor({
  blocks,
  onChange,
}: {
  blocks: ContentBlock[];
  onChange: (b: ContentBlock[]) => void;
}) {
  const [adding, setAdding] = useState(false);

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;

    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const remove = (i: number) =>
    onChange(blocks.filter((_, k) => k !== i));

  const update = (i: number, b: ContentBlock) =>
    onChange(blocks.map((x, k) => (k === i ? b : x)));

  const add = (t: ContentBlock["type"]) => {
    onChange([...blocks, newBlock(t)]);
    setAdding(false);
  };

  return (
    <fieldset className="space-y-4 rounded-3xl bg-ink/[0.03] p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
          <span>Content blocks · {blocks.length}</span>
        </span>
      </div>

      {blocks.length === 0 && (
        <p className="rounded-2xl bg-paper/70 px-4 py-6 text-center font-mono text-xs text-ink-mute">
          No blocks yet. Click “+ Add block” below to start writing.
        </p>
      )}

      {blocks.map((b, i) => (
        <div
          key={b.id}
          className="space-y-3 rounded-2xl bg-[#EFE9DF]/70 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-paper px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C2592B] shadow-2xs">
              {i + 1}. {b.type}
            </span>

            <div className="flex gap-1.5 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => move(i, -1)}
                className="rounded-full bg-paper px-2.5 py-1 text-ink shadow-2xs transition-colors hover:bg-ink hover:text-paper"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                className="rounded-full bg-paper px-2.5 py-1 text-ink shadow-2xs transition-colors hover:bg-ink hover:text-paper"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                className="rounded-full bg-red-500/10 px-2.5 py-1 text-red-700 transition-colors hover:bg-red-600 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          <BlockFields block={b} onChange={(nb) => update(i, nb)} />
        </div>
      ))}

      {adding ? (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-paper p-4 shadow-2xs">
          {BLOCK_TYPES.map((b) => (
            <button
              key={b.type}
              type="button"
              onClick={() => add(b.type)}
              className="rounded-full bg-ink/[0.05] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink transition-colors hover:bg-[#C2592B] hover:text-paper"
            >
              + {b.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAdding(false)}
            className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-mute hover:text-ink"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="rounded-full bg-[#C2592B] px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-paper shadow-2xs transition-transform hover:-translate-y-0.5"
        >
          + Add block
        </button>
      )}
    </fieldset>
  );
}

function BlockFields({
  block,
  onChange,
}: {
  block: ContentBlock;
  onChange: (b: ContentBlock) => void;
}) {
  switch (block.type) {
    case "text":
    case "highlight":
    case "caption":
      return (
        <Field label="Body">
          <textarea
            value={block.body}
            onChange={(e) => onChange({ ...block, body: e.target.value })}
            className={inputCls + " min-h-[100px]"}
          />
          {block.type === "text" && (
            <p className="mt-2 text-xs text-ink-mute">
              To add a link, use [link text](https://example.com). Example:
              [Read more](https://example.com)
            </p>
          )}
        </Field>
      );

    case "reflection":
      return (
        <>
          <Field label="Label">
            <input
              value={block.label ?? ""}
              onChange={(e) => onChange({ ...block, label: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Body">
            <textarea
              value={block.body}
              onChange={(e) => onChange({ ...block, body: e.target.value })}
              className={inputCls + " min-h-[100px]"}
            />
          </Field>
        </>
      );

    case "quote":
      return (
        <>
          <Field label="Quote">
            <textarea
              value={block.body}
              onChange={(e) => onChange({ ...block, body: e.target.value })}
              className={inputCls + " min-h-[80px]"}
            />
          </Field>
          <Field label="Citation">
            <input
              value={block.cite ?? ""}
              onChange={(e) => onChange({ ...block, cite: e.target.value })}
              className={inputCls}
            />
          </Field>
        </>
      );

    case "divider":
      return (
        <p className="font-mono text-[10px] text-ink-mute">
          A soft visual pause between sections.
        </p>
      );

    case "link":
      return (
        <>
          <Field label="Title">
            <input
              value={block.title}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="URL">
            <input
              value={block.url}
              onChange={(e) => onChange({ ...block, url: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Source / publisher">
            <input
              value={block.source ?? ""}
              onChange={(e) => onChange({ ...block, source: e.target.value })}
              className={inputCls}
            />
          </Field>
        </>
      );

    case "image":
      return (
        <ImageFields
          image={block.image}
          onChange={(image) => onChange({ ...block, image })}
        />
      );

    case "image-grid":
      return (
        <>
          <Field label="Caption">
            <input
              value={block.caption ?? ""}
              onChange={(e) => onChange({ ...block, caption: e.target.value })}
              className={inputCls}
            />
          </Field>
          <MediaListEditor
            items={block.images}
            onChange={(images) =>
              onChange({ ...block, images: images as MediaImage[] })
            }
            kind="image"
          />
        </>
      );

    case "video-landscape":
      return (
        <VideoFields
          video={block.video}
          orientation="landscape"
          onChange={(video) => onChange({ ...block, video })}
        />
      );

    case "video-grid-portrait":
      return (
        <>
          <Field label="Caption">
            <input
              value={block.caption ?? ""}
              onChange={(e) => onChange({ ...block, caption: e.target.value })}
              className={inputCls}
            />
          </Field>
          <MediaListEditor
            items={block.videos}
            onChange={(videos) =>
              onChange({ ...block, videos: videos as MediaVideo[] })
            }
            kind="video-portrait"
          />
        </>
      );
  }
}

function ImageFields({
  image,
  onChange,
}: {
  image: MediaImage;
  onChange: (i: MediaImage) => void;
}) {
  return (
    <div className="space-y-3">
      <Field label="Image URL">
        <input
          value={image.src}
          onChange={(e) => onChange({ ...image, src: e.target.value })}
          className={inputCls}
        />
        <ImageUploadButton
          onUploaded={(url) => onChange({ ...image, src: url })}
        />
      </Field>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Alt text">
          <input
            value={image.alt}
            onChange={(e) => onChange({ ...image, alt: e.target.value })}
            className={inputCls}
          />
        </Field>

        <Field label="Orientation">
          <select
            value={image.orientation}
            onChange={(e) =>
              onChange({
                ...image,
                orientation: e.target.value as MediaImage["orientation"],
              })
            }
            className={inputCls}
          >
            <option value="landscape">landscape</option>
            <option value="portrait">portrait</option>
            <option value="square">square</option>
          </select>
        </Field>

        <Field label="Caption">
          <input
            value={image.caption ?? ""}
            onChange={(e) => onChange({ ...image, caption: e.target.value })}
            className={inputCls}
          />
        </Field>

        <Field label="Credit">
          <input
            value={image.credit ?? ""}
            onChange={(e) => onChange({ ...image, credit: e.target.value })}
            className={inputCls}
          />
        </Field>
      </div>

      {image.src && (
        <div className="w-fit overflow-hidden rounded-xl bg-paper p-1.5 shadow-2xs">
          <img
            src={image.src}
            alt={image.alt}
            className="max-h-32 rounded-lg"
          />
        </div>
      )}
    </div>
  );
}

function VideoFields({
  video,
  orientation,
  onChange,
}: {
  video: MediaVideo;
  orientation: "landscape" | "portrait";
  onChange: (v: MediaVideo) => void;
}) {
  const [url, setUrl] = useState("");

  return (
    <div className="space-y-3">
      <Field label="Paste YouTube / YouTube Shorts / Vimeo URL">
        <div className="flex gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => {
              const parsed = parseVideoUrl(url);

              if (parsed) {
                onChange({
                  ...video,
                  source: parsed.source,
                  videoId: parsed.videoId,
                  orientation,
                });
              }

              setUrl("");
            }}
            className="shrink-0 rounded-full bg-ink px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-paper transition-colors hover:bg-[#C2592B]"
          >
            Parse
          </button>
        </div>
      </Field>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Source">
          <select
            value={video.source}
            onChange={(e) =>
              onChange({
                ...video,
                source: e.target.value as MediaVideo["source"],
              })
            }
            className={inputCls}
          >
            <option value="youtube">youtube</option>
            <option value="youtube-shorts">youtube-shorts</option>
            <option value="vimeo">vimeo</option>
          </select>
        </Field>

        <Field label="Video ID">
          <input
            value={video.videoId}
            onChange={(e) => onChange({ ...video, videoId: e.target.value })}
            className={inputCls}
          />
        </Field>

        <Field label="Alt text">
          <input
            value={video.alt}
            onChange={(e) => onChange({ ...video, alt: e.target.value })}
            className={inputCls}
          />
        </Field>

        <Field label="Duration (e.g. 1:23)">
          <input
            value={video.duration ?? ""}
            onChange={(e) => onChange({ ...video, duration: e.target.value })}
            className={inputCls}
          />
        </Field>
      </div>

      <Field label="Custom thumbnail URL">
        <input
          value={video.thumbnail}
          onChange={(e) => onChange({ ...video, thumbnail: e.target.value })}
          className={inputCls}
        />
        <ImageUploadButton
          onUploaded={(u) => onChange({ ...video, thumbnail: u })}
        />
      </Field>

      <Field label="Caption">
        <input
          value={video.caption ?? ""}
          onChange={(e) => onChange({ ...video, caption: e.target.value })}
          className={inputCls}
        />
      </Field>

      {video.thumbnail && (
        <div className="w-fit overflow-hidden rounded-xl bg-paper p-1.5 shadow-2xs">
          <img
            src={video.thumbnail}
            alt={video.alt}
            className="max-h-32 rounded-lg"
          />
        </div>
      )}
    </div>
  );
}

function MediaListEditor({
  items,
  onChange,
  kind,
}: {
  items: (MediaImage | MediaVideo)[];
  onChange: (i: (MediaImage | MediaVideo)[]) => void;
  kind: "image" | "video-portrait";
}) {
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;

    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const remove = (i: number) =>
    onChange(items.filter((_, k) => k !== i));

  const addImage = () =>
    onChange([
      ...items,
      {
        type: "image",
        id: crypto.randomUUID(),
        src: "",
        alt: "",
        orientation: "landscape",
        aspect: "3/2",
      },
    ] as MediaImage[]);

  const addVideo = () =>
    onChange([
      ...items,
      {
        type: "video",
        id: crypto.randomUUID(),
        source: "youtube-shorts",
        videoId: "",
        thumbnail: "",
        alt: "",
        orientation: "portrait",
      },
    ] as MediaVideo[]);

  return (
    <div className="space-y-3">
      <div className="space-y-3">
        {items.map((it, i) => (
          <div
            key={it.id}
            className="space-y-3 rounded-2xl bg-paper p-4 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                #{i + 1}
              </span>

              <div className="flex gap-1.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  className="rounded-full bg-ink/[0.05] px-2.5 py-0.5 hover:bg-ink hover:text-paper"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  className="rounded-full bg-ink/[0.05] px-2.5 py-0.5 hover:bg-ink hover:text-paper"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="rounded-full bg-red-500/10 px-2.5 py-0.5 text-red-700 hover:bg-red-600 hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            {it.type === "image" ? (
              <ImageFields
                image={it}
                onChange={(img) =>
                  onChange(items.map((x, k) => (k === i ? img : x)))
                }
              />
            ) : (
              <VideoFields
                video={it}
                orientation="portrait"
                onChange={(v) =>
                  onChange(items.map((x, k) => (k === i ? v : x)))
                }
              />
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={kind === "image" ? addImage : addVideo}
        className="rounded-full bg-paper px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink shadow-2xs transition-colors hover:bg-[#D49B27]/25"
      >
        + Add {kind === "image" ? "image" : "video"}
      </button>
    </div>
  );
}
