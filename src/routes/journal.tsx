import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { PostListItem } from "@/components/site/PostCard";
import {
  fetchPublishedPosts,
  fetchTopics,
  allPlacesFrom,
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
          "Every entry in the journal. Explore by space, place, series, format, or year.",
      },
      { property: "og:title", content: "Journal — Eureka Khong" },
      { property: "og:description", content: "Every entry in the journal." },
    ],
  }),
  component: JournalPage,
});

type Filter = {
  topic?: string;
  place?: string;
  series?: string;
  format?: string;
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
    const q = query.trim().toLowerCase();

    return posts
      .filter((p) => {
        if (
          filter.topic &&
          p.topic !== filter.topic &&
          !(p.topics ?? []).includes(filter.topic)
        )
          return false;

        if (filter.place && p.place !== filter.place) return false;

        if (filter.series && !(p.series ?? []).includes(filter.series))
          return false;

        if (filter.format && p.format !== filter.format) return false;

        if (filter.year && new Date(p.date).getFullYear() !== filter.year)
          return false;

        if (q) {
          const searchable = [
            p.title,
            p.excerpt,
            p.place,
            p.format,
            ...(p.tags ?? []),
            ...(p.topics ?? []),
            ...(p.series ?? []),
          ]
            .join(" ")
            .toLowerCase();

          if (!searchable.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [filter, query, posts]);

  const formats = useMemo(() => allFormatsFrom(posts), [posts]);
  const places = useMemo(() => allPlacesFrom(posts), [posts]);

  const series = useMemo(
    () => [...new Set(posts.flatMap((p) => p.series ?? []))].sort(),
    [posts]
  );

  const years = useMemo(() => allYearsFrom(posts), [posts]);

  const activeCount =
    Object.values(filter).filter(
      (value) => value !== undefined && value !== ""
    ).length + (query.trim() ? 1 : 0);

  const clearFilters = () => {
    setFilter({});
    setQuery("");
  };

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />

      <main className="mx-auto max-w-7xl px-6 pb-20 pt-10 md:pb-28 md:pt-14">
        <header className="mb-10 rounded-[2.25rem] bg-[#EFE9DF]/80 p-7 sm:p-10 md:mb-12 md:p-14">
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

              <p className="mt-4 max-w-xl text-base font-light leading-relaxed text-ink/80 md:text-lg">
                Browse all entries, or narrow things down by space, place,
                series, format, or year.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#3D7A5A]" />
              <span>{posts.length} entries</span>
            </div>
          </div>
        </header>

        {/* Search and filters */}
        <section
          aria-label="Journal search and filters"
          className="mb-10 rounded-3xl border border-ink/10 bg-white/45 p-5 shadow-2xs sm:p-6"
        >
          <div className="mb-5">
            <label
              htmlFor="journal-search"
              className="mb-2 block font-mono text-[10px] uppercase tracking-widest text-ink-mute"
            >
              Find an entry
            </label>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-mute">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.2 4.2" />
                </svg>
              </span>

              <input
                id="journal-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles, descriptions, places, or series..."
                className="w-full rounded-full border border-ink/10 bg-paper py-3 pl-11 pr-4 font-sans text-sm text-ink placeholder:text-ink-mute focus:border-[#C2592B]/50 focus:outline-none focus:ring-2 focus:ring-[#C2592B]/15"
              />
            </div>
          </div>

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-ink-mute">
              Narrow your search
            </span>

            {activeCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs text-[#C2592B] underline-offset-4 hover:underline"
              >
                Clear all filters ({activeCount})
              </button>
            )}
          </div>

          {/* Filters: Space, Place, Series, Format, Year */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <SelectFilter
              label="Space"
              value={filter.topic ?? ""}
              options={topics.map((t) => ({
                value: t.slug,
                label: t.name,
              }))}
              onChange={(v) =>
                setFilter((f) => ({ ...f, topic: v || undefined }))
              }
            />

            <SelectFilter
              label="Place"
              value={filter.place ?? ""}
              options={places.map((v) => ({
                value: v,
                label: v,
              }))}
              onChange={(v) =>
                setFilter((f) => ({ ...f, place: v || undefined }))
              }
            />

            <SelectFilter
              label="Series"
              value={filter.series ?? ""}
              options={series.map((v) => ({
                value: v,
                label: v,
              }))}
              onChange={(v) =>
                setFilter((f) => ({ ...f, series: v || undefined }))
              }
            />

            <SelectFilter
              label="Format"
              value={filter.format ?? ""}
              options={formats.map((v) => ({
                value: v,
                label: v,
              }))}
              onChange={(v) =>
                setFilter((f) => ({ ...f, format: v || undefined }))
              }
            />

            <SelectFilter
              label="Year"
              value={filter.year ? String(filter.year) : ""}
              options={years.map((y) => ({
                value: String(y),
                label: String(y),
              }))}
              onChange={(v) =>
                setFilter((f) => ({
                  ...f,
                  year: v ? Number(v) : undefined,
                }))
              }
            />
          </div>

          {/* Active filters */}
          {activeCount > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
              <span className="mr-1 font-mono text-[9px] uppercase tracking-widest text-ink-mute">
                Active
              </span>

              {query.trim() && (
                <ActiveFilter
                  label={`Search: ${query.trim()}`}
                  onRemove={() => setQuery("")}
                />
              )}

              {filter.topic && (
                <ActiveFilter
                  label={`Space: ${
                    topics.find((t) => t.slug === filter.topic)?.name ??
                    filter.topic
                  }`}
                  onRemove={() =>
                    setFilter((f) => ({ ...f, topic: undefined }))
                  }
                />
              )}

              {filter.place && (
                <ActiveFilter
                  label={`Place: ${filter.place}`}
                  onRemove={() =>
                    setFilter((f) => ({ ...f, place: undefined }))
                  }
                />
              )}

              {filter.series && (
                <ActiveFilter
                  label={`Series: ${filter.series}`}
                  onRemove={() =>
                    setFilter((f) => ({ ...f, series: undefined }))
                  }
                />
              )}

              {filter.format && (
                <ActiveFilter
                  label={`Format: ${filter.format}`}
                  onRemove={() =>
                    setFilter((f) => ({ ...f, format: undefined }))
                  }
                />
              )}

              {filter.year && (
                <ActiveFilter
                  label={`Year: ${filter.year}`}
                  onRemove={() =>
                    setFilter((f) => ({ ...f, year: undefined }))
                  }
                />
              )}
            </div>
          )}
        </section>

        {/* Entries */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 px-1">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C2592B]" />
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                  The archive
                </span>
              </div>

              <h2 className="font-display text-2xl text-ink md:text-3xl">
                All entries
              </h2>
            </div>

            <span className="rounded-full bg-ink/[0.05] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
              Showing {filtered.length} of {posts.length}
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-ink/[0.03] px-6 py-16 text-center">
              <p className="font-display text-xl italic text-ink-soft">
                No entries match those filters.
              </p>

              <p className="mt-2 text-sm text-ink-mute">
                Try changing a filter or clearing your search.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-full bg-[#C2592B] px-5 py-2.5 font-mono text-[10px] uppercase tracking-wider text-paper transition-colors hover:bg-ink"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              {filtered.map((post, index) => (
                <div
                  key={post.slug}
                  className="rounded-2xl px-3 transition-colors duration-200 hover:bg-[#D49B27]/12"
                >
                  <PostListItem post={post} index={index} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Browse by year */}
        <section className="mt-14 rounded-3xl bg-[#EFE9DF]/75 p-7 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#D49B27]" />
              <h3 className="font-display text-xl text-ink">
                Browse by year
              </h3>
            </div>

            {filter.year && (
              <button
                type="button"
                onClick={() =>
                  setFilter((f) => ({ ...f, year: undefined }))
                }
                className="text-xs text-[#C2592B] underline-offset-4 hover:underline"
              >
                Show all years
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {years.map((year) => {
              const selected = filter.year === year;

              return (
                <button
                  key={year}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setFilter((f) => ({
                      ...f,
                      year: f.year === year ? undefined : year,
                    }))
                  }
                  className={
                    "rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-widest transition-all " +
                    (selected
                      ? "bg-ink text-paper shadow-2xs"
                      : "bg-paper text-ink-soft shadow-2xs hover:-translate-y-0.5 hover:text-ink")
                  }
                >
                  {year}
                </button>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function SelectFilter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-widest text-ink-mute">
        {label}
      </span>

      <span className="relative block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none rounded-xl border border-ink/10 bg-paper px-3.5 py-3 pr-9 font-sans text-sm text-ink outline-none transition-colors focus:border-[#C2592B]/50 focus:ring-2 focus:ring-[#C2592B]/15"
        >
          <option value="">All {label.toLowerCase()}s</option>

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="m5 7.5 5 5 5-5" />
        </svg>
      </span>
    </label>
  );
}

function ActiveFilter({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${label} filter`}
      className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/10 px-3 py-1.5 text-xs text-[#9E4524] transition-colors hover:bg-[#C2592B]/20"
    >
      <span>{label}</span>
      <span aria-hidden="true" className="text-sm leading-none">
        ×
      </span>
    </button>
  );
}