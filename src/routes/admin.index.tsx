import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  deletePost,
  deletePlace,
  deleteTag,
  deleteChildTopic,
  deleteSpace,
  fetchAllPosts,
  fetchChildTopics,
  fetchPlaces,
  fetchSpaces,
  fetchTags,
  upsertChildTopic,
  upsertPlace,
  upsertSpace,
  upsertTag,
  uploadImage,
} from "@/lib/cms/queries";
import type { Post, Space, Topic } from "@/lib/cms/types";
import { SeriesPanel } from "@/admin/SeriesPanel";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

type Tab = "posts" | "series" | "spaces" | "topics" | "places" | "tags" | "media";

const TAB_CONFIG: { id: Tab; label: string; dot: string }[] = [
  { id: "posts", label: "Posts", dot: "bg-[#C2592B]" },
  { id: "series", label: "Series", dot: "bg-[#7A659B]" },
  { id: "spaces", label: "Spaces", dot: "bg-[#D49B27]" },
  { id: "topics", label: "Topics", dot: "bg-[#3B6E8C]" },
  { id: "places", label: "Places", dot: "bg-[#3B6E8C]" },
  { id: "tags", label: "Tags", dot: "bg-[#3D7A5A]" },
  { id: "media", label: "Media", dot: "bg-[#A64253]" },
];

function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("posts");

  return (
    <div className="space-y-8 font-home-body text-ink">
      {/* HEADER CARD */}
      <header className="flex flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-[#EFE9DF]/85 p-6 sm:p-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
            Editor Studio
          </span>
          <h1 className="mt-3 font-display text-3xl text-ink sm:text-4xl">
            Content <span className="font-normal italic text-[#C2592B]">dashboard.</span>
          </h1>
        </div>

        <Link
          to="/admin/posts/$slug"
          params={{ slug: "new" }}
          className="inline-flex items-center gap-2 rounded-full bg-[#C2592B] px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-wider text-paper shadow-2xs transition-transform duration-200 hover:-translate-y-0.5"
        >
          <span>+ New entry</span>
        </Link>
      </header>

      {/* PILL TABS */}
      <nav className="inline-flex flex-wrap items-center gap-1.5 rounded-3xl bg-ink/[0.045] p-1.5 sm:rounded-full">
        {TAB_CONFIG.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={
                "inline-flex items-center gap-2 rounded-full px-4 py-2 font-sans text-xs font-medium tracking-wide transition-all duration-200 " +
                (active
                  ? "bg-paper text-ink shadow-2xs"
                  : "text-ink-soft hover:bg-paper/60 hover:text-ink")
              }
            >
              <span
                className={`h-2 w-2 rounded-full ${t.dot} ${active ? "scale-110" : "opacity-75"}`}
              />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {tab === "posts" && <PostsPanel />}
      {tab === "spaces" && <SpacesPanel />}
      {tab === "topics" && <TopicsPanel />}
      {tab === "series" && <SeriesPanel />}
      {tab === "tags" && <TaxonomyPanel kind="tag" />}
      {tab === "places" && <TaxonomyPanel kind="place" />}
      {tab === "media" && <MediaPanel />}
    </div>
  );
}

// ---------- Posts list ----------

function PostsPanel() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setPosts(await fetchAllPosts());
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (err)
    return <p className="rounded-2xl bg-red-50 px-4 py-3 font-mono text-sm text-red-700">{err}</p>;

  if (!posts) return <p className="font-mono text-xs text-ink-mute">Loading entries…</p>;

  return (
    <div>
      {posts.length === 0 && (
        <div className="rounded-3xl bg-ink/[0.03] px-6 py-14 text-center">
          <p className="font-display text-xl italic text-ink-soft">
            No entries yet. Create the first one.
          </p>
        </div>
      )}

      <ul className="space-y-3">
        {posts.map((p) => (
          <li
            key={p.slug}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink/[0.03] px-5 py-4 transition-colors hover:bg-[#EFE9DF]/85"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/admin/posts/$slug"
                  params={{ slug: p.slug }}
                  className="font-display text-xl text-ink transition-colors hover:text-[#C2592B]"
                >
                  {p.title}
                </Link>

                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-widest ${
                    p.visibility === "public"
                      ? "bg-[#3D7A5A]/15 text-[#26543C]"
                      : "bg-ink/[0.07] text-ink-soft"
                  }`}
                >
                  {p.visibility === "public" ? "Published" : "Draft"}
                </span>

                {p.featured && (
                  <span className="rounded-full bg-[#D49B27]/20 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-[#7A5408]">
                    ★ Featured
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                <span>{p.slug}</span>
                <span>·</span>
                <span>{new Date(p.date).toLocaleDateString()}</span>
                {p.place && (
                  <>
                    <span>·</span>
                    <span>{p.place}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
              {p.visibility === "public" && (
                <Link
                  to="/journal/$slug"
                  params={{ slug: p.slug }}
                  className="rounded-full bg-paper px-3.5 py-1.5 text-ink-soft shadow-2xs transition-colors hover:text-[#3D7A5A]"
                >
                  View
                </Link>
              )}

              <Link
                to="/admin/posts/$slug"
                params={{ slug: p.slug }}
                className="rounded-full bg-paper px-3.5 py-1.5 text-ink shadow-2xs transition-colors hover:bg-[#C2592B] hover:text-paper"
              >
                Edit
              </Link>

              <button
                onClick={async () => {
                  if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
                  await deletePost(p.slug);
                  load();
                }}
                className="rounded-full bg-red-500/10 px-3.5 py-1.5 text-red-700 transition-colors hover:bg-red-600 hover:text-white"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Spaces ----------

function SpacesPanel() {
  const [spaces, setSpaces] = useState<Space[] | null>(null);
  const [editing, setEditing] = useState<Space | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setErr(null);
      setSpaces(await fetchSpaces());
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="grid items-start gap-8 md:grid-cols-[1fr_340px]">
      <div>
        {err && (
          <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 font-mono text-sm text-red-700">
            {err}
          </p>
        )}
        {!spaces ? (
          <p className="font-mono text-xs text-ink-mute">Loading Spaces…</p>
        ) : spaces.length === 0 ? (
          <div className="rounded-3xl bg-ink/[0.03] px-6 py-12 text-center">
            <p className="font-display text-xl italic text-ink-soft">No Spaces yet.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {spaces.map((space) => (
              <li
                key={space.slug}
                className="flex items-center justify-between gap-4 rounded-2xl bg-ink/[0.03] px-5 py-4 transition-colors hover:bg-[#EFE9DF]/85"
              >
                <div className="min-w-0">
                  <div className="font-display text-xl text-ink">{space.name}</div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                    {space.slug}
                  </div>
                  {space.description && (
                    <p className="mt-1 text-sm text-ink-soft">{space.description}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2 font-mono text-[10px] uppercase tracking-widest">
                  <button
                    onClick={() => setEditing(space)}
                    className="rounded-full bg-paper px-3.5 py-1.5 text-ink shadow-2xs transition-colors hover:bg-[#D49B27]/25"
                  >
                    Edit
                  </button>
                  <button
                    onClick={async () => {
                      if (!confirm(`Delete Space "${space.name}"?`)) return;
                      try {
                        await deleteSpace(space.slug);
                        if (editing?.slug === space.slug) setEditing(null);
                        await load();
                      } catch (e) {
                        setErr(e instanceof Error ? e.message : String(e));
                      }
                    }}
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

      <SpaceEditor
        key={editing?.slug ?? "new"}
        initial={editing ?? { slug: "", name: "", description: "", cover: "" }}
        onSaved={() => {
          setEditing(null);
          load();
        }}
        onCancel={() => setEditing(null)}
      />
    </div>
  );
}

function SpaceEditor({
  initial,
  onSaved,
  onCancel,
}: {
  initial: Space;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [space, setSpace] = useState<Space>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setErr(null);
        try {
          await upsertSpace({
            ...space,
            slug: space.slug.trim(),
            name: space.name.trim(),
          });
          onSaved();
        } catch (e) {
          setErr(e instanceof Error ? e.message : String(e));
        } finally {
          setBusy(false);
        }
      }}
      className="h-fit space-y-4 rounded-3xl bg-[#EFE9DF]/85 p-6"
    >
      <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#D49B27]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
        <span>{initial.slug ? "Edit Space" : "New Space"}</span>
      </div>
      <Field label="Slug">
        <input
          required
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          value={space.slug}
          disabled={Boolean(initial.slug)}
          onChange={(event) => setSpace({ ...space, slug: event.target.value })}
          className={inputCls}
        />
      </Field>
      <Field label="Name">
        <input
          required
          value={space.name}
          onChange={(event) => setSpace({ ...space, name: event.target.value })}
          className={inputCls}
        />
      </Field>
      <Field label="Description">
        <textarea
          value={space.description}
          onChange={(event) => setSpace({ ...space, description: event.target.value })}
          className={inputCls + " min-h-[84px] resize-none"}
        />
      </Field>
      <Field label="Cover image URL">
        <input
          value={space.cover}
          onChange={(event) => setSpace({ ...space, cover: event.target.value })}
          className={inputCls}
        />
        <ImageUploadButton onUploaded={(url) => setSpace({ ...space, cover: url })} />
      </Field>
      {err && <p className="font-mono text-[11px] text-red-700">{err}</p>}
      <div className="flex gap-2 pt-1">
        <button
          disabled={busy}
          className="rounded-full bg-[#C2592B] px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-paper shadow-2xs transition-transform hover:-translate-y-0.5 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save Space"}
        </button>
        {initial.slug && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full bg-paper px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-ink-soft shadow-2xs hover:text-ink"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

// ---------- Topics (nested under Spaces) ----------

function TopicsPanel() {
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [editing, setEditing] = useState<Topic | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setErr(null);
      const [topicRows, spaceRows] = await Promise.all([
        fetchChildTopics(),
        fetchSpaces(),
      ]);
      setTopics(topicRows);
      setSpaces(spaceRows);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="grid items-start gap-8 md:grid-cols-[1fr_340px]">
      <div>
        {err && (
          <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 font-mono text-sm text-red-700">
            {err}
          </p>
        )}
        {!topics ? (
          <p className="font-mono text-xs text-ink-mute">Loading Topics…</p>
        ) : topics.length === 0 ? (
          <div className="rounded-3xl bg-ink/[0.03] px-6 py-12 text-center">
            <p className="font-display text-xl italic text-ink-soft">No Topics yet.</p>
            <p className="mt-2 text-sm text-ink-mute">Create a Topic and assign it to a Space.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {topics.map((topic) => (
              <li
                key={topic.slug}
                className="flex items-center justify-between gap-4 rounded-2xl bg-ink/[0.03] px-5 py-4 transition-colors hover:bg-[#EFE9DF]/85"
              >
                <div className="min-w-0">
                  <div className="font-display text-xl text-ink">{topic.name}</div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                    {topic.slug}
                  </div>
                  <div className="mt-1 text-xs text-ink-soft">
                    Space: {spaces.find((space) => space.slug === topic.spaceSlug)?.name ?? topic.spaceSlug}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2 font-mono text-[10px] uppercase tracking-widest">
                  <button
                    onClick={() => setEditing(topic)}
                    className="rounded-full bg-paper px-3.5 py-1.5 text-ink shadow-2xs transition-colors hover:bg-[#D49B27]/25"
                  >
                    Edit
                  </button>
                  <button
                    onClick={async () => {
                      if (!confirm(`Delete Topic "${topic.name}"?`)) return;
                      try {
                        await deleteChildTopic(topic.slug);
                        if (editing?.slug === topic.slug) setEditing(null);
                        await load();
                      } catch (e) {
                        setErr(e instanceof Error ? e.message : String(e));
                      }
                    }}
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

      <TopicEditor
        key={editing?.slug ?? "new"}
        initial={editing ?? { slug: "", name: "", description: "", cover: "", spaceSlug: "" }}
        spaces={spaces}
        onSaved={() => {
          setEditing(null);
          load();
        }}
        onCancel={() => setEditing(null)}
      />
    </div>
  );
}

function TopicEditor({
  initial,
  spaces,
  onSaved,
  onCancel,
}: {
  initial: Topic;
  spaces: Space[];
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [topic, setTopic] = useState<Topic>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setErr(null);
        try {
          await upsertChildTopic({
            ...topic,
            slug: topic.slug.trim(),
            name: topic.name.trim(),
            spaceSlug: topic.spaceSlug || "",
          });
          onSaved();
        } catch (e) {
          setErr(e instanceof Error ? e.message : String(e));
        } finally {
          setBusy(false);
        }
      }}
      className="h-fit space-y-4 rounded-3xl bg-[#EFE9DF]/85 p-6"
    >
      <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#3B6E8C]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#3B6E8C]" />
        <span>{initial.slug ? "Edit Topic" : "New Topic"}</span>
      </div>
      <Field label="Parent Space">
        <select
          required
          value={topic.spaceSlug ?? ""}
          onChange={(event) => setTopic({ ...topic, spaceSlug: event.target.value })}
          className={inputCls}
        >
          <option value="">Choose a Space</option>
          {spaces.map((space) => (
            <option key={space.slug} value={space.slug}>{space.name}</option>
          ))}
        </select>
      </Field>
      <Field label="Slug">
        <input
          required
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          value={topic.slug}
          disabled={Boolean(initial.slug)}
          onChange={(event) => setTopic({ ...topic, slug: event.target.value })}
          className={inputCls}
        />
      </Field>
      <Field label="Name">
        <input
          required
          value={topic.name}
          onChange={(event) => setTopic({ ...topic, name: event.target.value })}
          className={inputCls}
        />
      </Field>
      <Field label="Description">
        <textarea
          value={topic.description}
          onChange={(event) => setTopic({ ...topic, description: event.target.value })}
          className={inputCls + " min-h-[84px] resize-none"}
        />
      </Field>
      <Field label="Cover image URL">
        <input
          value={topic.cover}
          onChange={(event) => setTopic({ ...topic, cover: event.target.value })}
          className={inputCls}
        />
        <ImageUploadButton onUploaded={(url) => setTopic({ ...topic, cover: url })} />
      </Field>
      {err && <p className="font-mono text-[11px] text-red-700">{err}</p>}
      <div className="flex gap-2 pt-1">
        <button
          disabled={busy || spaces.length === 0}
          className="rounded-full bg-[#3B6E8C] px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-paper shadow-2xs transition-transform hover:-translate-y-0.5 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save Topic"}
        </button>
        {initial.slug && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full bg-paper px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-ink-soft shadow-2xs hover:text-ink"
          >
            Cancel
          </button>
        )}
      </div>
      {spaces.length === 0 && (
        <p className="text-xs text-ink-mute">Create a Space first, then add Topics under it.</p>
      )}
    </form>
  );
}

// ---------- Tags / Places ----------

function TaxonomyPanel({ kind }: { kind: "tag" | "place" }) {
  const [items, setItems] = useState<{ slug: string; name: string }[] | null>(null);
  const [form, setForm] = useState({ slug: "", name: "" });
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(kind === "tag" ? await fetchTags() : await fetchPlaces());
    } catch (e) {
      setErr(String(e));
    }
  }, [kind]);
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="grid items-start gap-8 md:grid-cols-[1fr_340px]">
      <div>
        {err && (
          <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 font-mono text-sm text-red-700">
            {err}
          </p>
        )}
        {!items ? (
          <p className="font-mono text-xs text-ink-mute">Loading…</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {items.map((i) => (
              <li
                key={i.slug}
                className="flex items-center justify-between gap-3 rounded-2xl bg-ink/[0.03] px-4 py-3.5 transition-colors hover:bg-[#EFE9DF]/85"
              >
                <div className="min-w-0">
                  <div className="truncate font-display text-lg text-ink">{i.name}</div>
                  <div className="truncate font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                    {i.slug}
                  </div>
                </div>
                <button
                  onClick={async () => {
                    if (confirm(`Delete ${i.name}?`)) {
                      kind === "tag" ? await deleteTag(i.slug) : await deletePlace(i.slug);
                      load();
                    }
                  }}
                  className="shrink-0 rounded-full bg-red-500/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-red-700 transition-colors hover:bg-red-600 hover:text-white"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            kind === "tag" ? await upsertTag(form) : await upsertPlace(form);
            setForm({ slug: "", name: "" });
            load();
          } catch (e) {
            setErr(String(e));
          }
        }}
        className="h-fit space-y-4 rounded-3xl bg-[#EFE9DF]/85 p-6"
      >
        <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#3D7A5A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
          <span>New {kind}</span>
        </div>

        <Field label="Slug">
          <input
            required
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className={inputCls}
          />
        </Field>

        <Field label="Name">
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputCls}
          />
        </Field>

        <button className="rounded-full bg-[#3D7A5A] px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-paper shadow-2xs transition-transform hover:-translate-y-0.5">
          Add {kind}
        </button>
      </form>
    </div>
  );
}

// ---------- Media panel ----------

function MediaPanel() {
  const [files, setFiles] = useState<{ name: string; url: string }[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const { data, error } = await supabase.storage
        .from("media")
        .list("", { limit: 200, sortBy: { column: "created_at", order: "desc" } });
      if (error) throw error;
      const rows = (data ?? [])
        .filter((f) => !f.name.endsWith("/"))
        .map((f) => ({
          name: f.name,
          url: supabase.storage.from("media").getPublicUrl(f.name).data.publicUrl,
        }));
      setFiles(rows);
    } catch (e) {
      setErr(String(e));
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#EFE9DF]/85 p-6">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
            <span>Upload</span>
          </div>
          <p className="mt-1.5 text-sm text-ink-soft">
            Images stored in the{" "}
            <code className="rounded-md bg-paper px-1.5 py-0.5 text-xs">media</code> bucket. Click
            any image below to copy its public URL.
          </p>
        </div>

        <label className="cursor-pointer rounded-full bg-[#C2592B] px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest text-paper shadow-2xs transition-transform hover:-translate-y-0.5">
          {busy ? "Uploading…" : "Select file"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setBusy(true);
              setErr(null);
              try {
                await uploadImage(f);
                await load();
              } catch (e) {
                setErr(String(e));
              } finally {
                setBusy(false);
                e.target.value = "";
              }
            }}
          />
        </label>
      </div>

      {err && (
        <p className="rounded-2xl bg-red-50 px-4 py-3 font-mono text-sm text-red-700">{err}</p>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {files.map((f) => {
          const isCopied = copiedName === f.name;
          return (
            <button
              key={f.name}
              onClick={() => {
                navigator.clipboard.writeText(f.url);
                setCopiedName(f.name);
                setTimeout(() => setCopiedName(null), 1600);
              }}
              className="group flex flex-col overflow-hidden rounded-2xl bg-ink/[0.035] p-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EFE9DF]"
              title="Click to copy URL"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#E8E2D5]">
                <img
                  src={f.url}
                  alt={f.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                {isCopied && (
                  <span className="absolute inset-0 flex items-center justify-center bg-ink/70 font-mono text-[10px] uppercase tracking-widest text-paper">
                    Copied!
                  </span>
                )}
              </div>
              <div className="mt-2 truncate px-1 font-mono text-[10px] text-ink-soft group-hover:text-[#C2592B]">
                {f.name}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- helpers ----------

const inputCls =
  "w-full rounded-xl bg-paper px-3 py-2 font-sans text-sm text-ink shadow-2xs placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-[#C2592B]/40";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="block pl-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
        {label}
      </span>
      {children}
    </label>
  );
}

export function ImageUploadButton({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-paper px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink shadow-2xs transition-colors hover:bg-[#D49B27]/25">
      {busy ? "Uploading…" : "Upload image"}
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setBusy(true);
          try {
            const url = await uploadImage(f);
            onUploaded(url);
          } finally {
            setBusy(false);
            e.target.value = "";
          }
        }}
      />
    </label>
  );
}
