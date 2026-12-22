import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { PostCardSmall } from "@/components/site/PostCard";
import {
  fetchPostsBySeries,
  fetchSeriesBySlug,
} from "@/lib/cms/queries";
import type { Post, Series } from "@/lib/cms/types";

export const Route = createFileRoute("/series/$slug")({
  loader: async ({
    params,
  }): Promise<{ series: Series; posts: Post[] }> => {
    const series = await fetchSeriesBySlug(params.slug);
    if (!series) throw notFound();

    const posts = await fetchPostsBySeries(params.slug);
    return { series, posts };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Series — Eureka Khong" }] };
    const { series } = loaderData;
    return {
      meta: [
        { title: `${series.name} — Series — Eureka Khong` },
        { name: "description", content: series.description || `Entries in the ${series.name} series.` },
        { property: "og:title", content: `${series.name} — Series — Eureka Khong` },
        { property: "og:description", content: series.description || `Entries in the ${series.name} series.` },
        ...(series.thumbnail?.src
          ? [{ property: "og:image", content: series.thumbnail.src }]
          : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center bg-paper px-6 text-center text-ink">
      <div className="max-w-md rounded-[2rem] bg-[#EFE9DF]/85 p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#7A659B]/12 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#665181]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7A659B]" />
          Series not found
        </div>
        <h1 className="mt-4 font-display text-3xl italic">No such series.</h1>
        <Link
          to="/series"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#7A659B] px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-wider text-paper transition-transform hover:-translate-y-0.5"
        >
          ← All series
        </Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="grid min-h-screen place-items-center bg-paper px-6 text-center text-ink">
      <div className="max-w-md rounded-[2rem] bg-[#EFE9DF]/85 p-10">
        <p className="font-mono text-sm text-ink-soft">{error.message}</p>
      </div>
    </div>
  ),
  component: SeriesPage,
});

function SeriesPage() {
  const { series, posts } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#7A659B]/20">
      <SiteNav />
      <header className="mx-auto max-w-7xl px-6 pb-10 pt-10 md:pb-14 md:pt-14">
        <div className="overflow-hidden rounded-[2.25rem] bg-[#EFE9DF]/80">
          {series.thumbnail?.src && (
            <div className="aspect-[16/7] max-h-[420px] overflow-hidden bg-[#E8E2D5]">
              <img
                src={series.thumbnail.src}
                alt={series.thumbnail.alt || series.name}
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <div className="p-7 sm:p-10 md:p-14">
            <Link
              to="/series"
              className="inline-flex items-center gap-2 rounded-full bg-[#7A659B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#665181] transition-colors hover:bg-[#7A659B]/20"
            >
              ← All series
            </Link>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-widest text-[#7A659B]">
              A collection of entries
            </p>
            <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl md:text-6xl">
              <span className="font-normal italic text-[#7A659B]">{series.name}</span>
            </h1>
            {series.description && (
              <p className="mt-5 max-w-2xl font-display text-xl italic leading-relaxed text-ink/85 md:text-2xl">
                {series.description}
              </p>
            )}
            <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#7A659B]" />
              {posts.length} {posts.length === 1 ? "entry" : "entries"}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-20 md:pb-28">
        <div className="mb-8 flex items-center gap-3 px-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#7A659B]" />
          <h2 className="font-display text-2xl text-ink md:text-3xl">
            Entries in this series
          </h2>
        </div>
        {posts.length === 0 ? (
          <div className="rounded-3xl bg-ink/[0.03] px-6 py-16 text-center">
            <p className="font-display text-xl italic text-ink-soft">
              No published entries have been added to this series yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-3 md:gap-10">
            {posts.map((post) => (
              <PostCardSmall key={post.slug} post={post} />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
