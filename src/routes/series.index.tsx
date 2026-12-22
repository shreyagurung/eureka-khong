import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { fetchPublishedPosts, fetchSeries } from "@/lib/cms/queries";
import type { Post, Series } from "@/lib/cms/types";

export const Route = createFileRoute("/series/")({
  loader: async (): Promise<{ series: Series[]; posts: Post[] }> => {
    const [series, posts] = await Promise.all([
      fetchSeries(),
      fetchPublishedPosts(),
    ]);
    return { series, posts };
  },
  head: () => ({
    meta: [
      { title: "Series — Eureka Khong" },
      {
        name: "description",
        content: "Collections of related writing and field notes from Eureka Khong.",
      },
    ],
  }),
  component: SeriesIndex,
});

function SeriesIndex() {
  const { series, posts } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-6 pb-20 pt-10 md:pb-28 md:pt-14">
        <header className="mb-12 rounded-[2.25rem] bg-[#EFE9DF]/80 p-7 sm:p-10 md:mb-16 md:p-14">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#7A659B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#665181]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7A659B]" />
              Collections · Index
            </span>
            <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
              Threads of{" "}
              <span className="font-normal italic text-[#7A659B]">thought.</span>
            </h1>
            <p className="mt-4 text-base font-light leading-relaxed text-ink/80 md:text-lg">
              Collections of entries that belong together. Each series follows a thread across different moments, places and ideas.
            </p>
          </div>
          <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-[#7A659B]" />
            {series.length} {series.length === 1 ? "series" : "series"}
          </div>
        </header>

        {series.length === 0 ? (
          <div className="rounded-3xl bg-ink/[0.03] px-6 py-16 text-center">
            <p className="font-display text-xl italic text-ink-soft">No series have been published yet.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {series.map((item, index) => {
              const itemPosts = posts.filter((post) => post.series?.includes(item.slug));
              return (
                <Link
                  key={item.slug}
                  to="/series/$slug"
                  params={{ slug: item.slug }}
                  className="group overflow-hidden rounded-[2rem] bg-[#EFE9DF]/75 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#E8E2D5]">
                    {item.thumbnail?.src ? (
                      <img
                        src={item.thumbnail.src}
                        alt={item.thumbnail.alt || item.name}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="grid h-full place-items-center font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                        Series {String(index + 1).padStart(2, "0")}
                      </div>
                    )}
                  </div>
                  <div className="p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#7A659B]">
                        Series {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-full bg-paper px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                        {itemPosts.length} {itemPosts.length === 1 ? "entry" : "entries"}
                      </span>
                    </div>
                    <h2 className="mt-4 font-display text-2xl text-ink transition-colors group-hover:text-[#7A659B]">
                      {item.name}
                    </h2>
                    {item.description && (
                      <p className="mt-3 line-clamp-3 text-sm font-light leading-relaxed text-ink/80">
                        {item.description}
                      </p>
                    )}
                    <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 font-sans text-xs font-medium text-ink shadow-2xs transition-colors group-hover:bg-[#7A659B] group-hover:text-paper">
                      Explore series <span>→</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
