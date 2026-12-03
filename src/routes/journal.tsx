import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { PostListItem } from "@/components/site/PostCard";
import {
  fetchPublishedPosts,
  fetchTopics,
  allPlacesFrom,
  allTagsFrom,
  allFormatsFrom,
  allYearsFrom,
} from "@/lib/cms/queries";
import type { Post, Topic } from "@/lib/cms/types";

export const Route = createFileRoute("/journal")({
  loader: async (): Promise<{ posts: Post[]; topics: Topic[] }> => {
    const [posts, topics] = await Promise.all([
      fetchPublishedPosts(),
      fetchTopics(),
    ]);
    return { posts, topics };
  },
  head: () => ({
    meta: [
      { title: "Journal — Eureka Khong" },
      {
        name: "description",
        content:
          "Every entry in the journal. Filter by topic, format, place, tag, or year.",
      },
      { property: "og:title", content: "Journal — Eureka Khong" },
      { property: "og:description", content: "Every entry in the journal." },
    ],
  }),
  component: JournalPage,
});

type Filter = {
  topic?: string;
  format?: string;
  place?: string;
  tag?: string;
  year?: number;
};

function JournalPage() {
  const { posts, topics } = Route.useLoaderData() as {
    posts: Post[];
    topics: Topic[];
  };
  const [filter, setFilter] = useState<Filter>({});
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return posts
      .filter((p) => {
        if (
          filter.topic &&
          p.topic !== filter.topic &&
          !p.topics.includes(filter.topic)
        )
          return false;
        if (filter.format && p.format !== filter.format) return false;
        if (filter.place && p.place !== filter.place) return false;
        if (filter.tag && !p.tags.includes(filter.tag)) return false;
        if (filter.year && new Date(p.date).getFullYear() !== filter.year)
          return false;
        if (query) {
          const q = query.toLowerCase();
          if (
            !p.title.toLowerCase().includes(q) &&
            !p.excerpt.toLowerCase().includes(q) &&
            !p.place.toLowerCase().includes(q) &&
            !p.tags.some((t) => t.toLowerCase().includes(q))
          )
            return false;
        }
        return true;
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [filter, query, posts]);

  const formats = useMemo(() => allFormatsFrom(posts), [posts]);
  const places = useMemo(() => allPlacesFrom(posts), [posts]);
  const tags = useMemo(() => allTagsFrom(posts), [posts]);
  const years = useMemo(() => allYearsFrom(posts), [posts]);

  const activeCount =
    Object.values(filter).filter(Boolean).length + (query ? 1 : 0);

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />

      <main className="mx-auto max-w-7xl px-6 pb-20 pt-10 md:pb-28 md:pt-14">
        {/* HERO HEADER */}
        <header className="mb-12 rounded-[2.25rem] bg-[#EFE9DF]/80 p-7 sm:p-10 md:mb-16 md:p-14">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl animate-reveal">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
                Journal · Index
              </span>

              <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
                The complete{" "}
                <span className="font-normal italic text-[#C2592B]">
                  index.
                </span>
              </h1>

              <p className="mt-4 text-base font-light leading-relaxed text-ink/80 md:text-lg">
                Every entry, filterable by space, format, place, tag, and year.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#3D7A5A]" />
              <span>{posts.length} records on file</span>
            </div>
          </div>
        </header>

        {/* FILTER SIDEBAR + ENTRIES */}
        <div className="grid items-start gap-10 md:grid-cols-[270px_1fr] md:gap-12">
          {/* FILTER PANEL */}
          <aside className="space-y-6 rounded-3xl bg-ink/[0.035] p-6 md:sticky md:top-24">
            {/* SEARCH */}
            <div>
              <label className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
                <span>Search</span>
              </label>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Title, place, tag…"
                className="w-full rounded-full bg-paper px-4 py-2.5 font-sans text-sm text-ink shadow-2xs placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-[#C2592B]/40"
              />
            </div>

            <FilterGroup
              label="Spaces"
              dotColor="bg-[#C2592B]"
              options={topics.map((t) => ({ value: t.slug, label: t.name }))}
              value={filter.topic}
              onChange={(v) => setFilter((f) => ({ ...f, topic: v }))}
            />

            <FilterGroup
              label="Format"
              dotColor="bg-[#3D7A5A]"
              options={formats.map((v) => ({ value: v, label: v }))}
              value={filter.format}
              onChange={(v) => setFilter((f) => ({ ...f, format: v }))}
            />

            <FilterGroup
              label="Place"
              dotColor="bg-[#D49B27]"
              options={places.map((v) => ({ value: v, label: v }))}
              value={filter.place}
              onChange={(v) => setFilter((f) => ({ ...f, place: v }))}
            />

            <FilterGroup
              label="Tag"
              dotColor="bg-[#3B6E8C]"
              options={tags.map((v) => ({ value: v, label: v }))}
              value={filter.tag}
              onChange={(v) => setFilter((f) => ({ ...f, tag: v }))}
            />

            <FilterGroup
              label="Year"
              dotColor="bg-[#A64253]"
              options={years.map((y) => ({
                value: String(y),
                label: String(y),
              }))}
              value={filter.year ? String(filter.year) : undefined}
              onChange={(v) =>
                setFilter((f) => ({ ...f, year: v ? Number(v) : undefined }))
              }
            />

            {activeCount > 0 && (
              <button
                onClick={() => {
                  setFilter({});
                  setQuery("");
                }}
                className="w-full rounded-full bg-[#C2592B] px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest text-paper transition-transform hover:-translate-y-0.5"
              >
                Clear all ({activeCount})
              </button>
            )}
          </aside>

          {/* ENTRIES LIST */}
          <section>
            <div className="mb-4 flex items-center justify-between gap-4 px-3">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C2592B]" />
                <h2 className="font-display text-2xl text-ink md:text-3xl">
                  Entries
                </h2>
              </div>

              <span className="rounded-full bg-ink/[0.05] px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
                {filtered.length} of {posts.length}
              </span>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-3xl bg-ink/[0.03] px-6 py-16 text-center">
                <p className="font-display text-xl italic text-ink-soft">
                  No entries match those filters.
                </p>
                <button
                  onClick={() => {
                    setFilter({});
                    setQuery("");
                  }}
                  className="mt-4 rounded-full bg-paper px-5 py-2 font-mono text-[10px] uppercase tracking-wider text-[#C2592B] shadow-2xs transition-colors hover:bg-[#C2592B] hover:text-paper"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {filtered.map((p, i) => (
                  <div
                    key={p.slug}
                    className="rounded-2xl px-3 transition-colors duration-200 hover:bg-[#D49B27]/12"
                  >
                    <PostListItem post={p} index={i} />
                  </div>
                ))}
              </div>
            )}

            {/* BY YEAR ARCHIVE */}
            <div className="mt-14 rounded-3xl bg-[#EFE9DF]/75 p-7 sm:p-8">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#D49B27]" />
                <h3 className="font-display text-xl text-ink">
                  Year archives
                </h3>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {years.map((y) => {
                  const isSelected = filter.year === y;
                  return (
                    <button
                      key={y}
                      onClick={() =>
                        setFilter((f) => ({
                          ...f,
                          year: f.year === y ? undefined : y,
                        }))
                      }
                      className={
                        "rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-widest transition-all " +
                        (isSelected
                          ? "bg-ink text-paper shadow-2xs"
                          : "bg-paper text-ink-soft shadow-2xs hover:-translate-y-0.5 hover:text-ink")
                      }
                    >
                      {y}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

function FilterGroup({
  label,
  dotColor = "bg-[#C2592B]",
  options,
  value,
  onChange,
}: {
  label: string;
  dotColor?: string;
  options: { value: string; label: string }[];
  value?: string;
  onChange: (v: string | undefined) => void;
}) {
  if (options.length === 0) return null;

  return (
    <div>
      <div className="mb-2.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink-mute">
        <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
        <span>{label}</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const active = value === o.value;
          return (
            <button
              key={o.value}
              onClick={() => onChange(active ? undefined : o.value)}
              className={
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-sans text-xs transition-all " +
                (active
                  ? "bg-ink font-medium text-paper shadow-2xs"
                  : "bg-paper text-ink-soft shadow-2xs hover:bg-[#D49B27]/15 hover:text-ink")
              }
            >
              <span>{o.label}</span>
              {active && <span className="font-mono text-[9px]">✕</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}