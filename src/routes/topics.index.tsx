import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import {
  fetchChildTopics,
  fetchPublishedPosts,
  fetchSpaces,
} from "@/lib/cms/queries";
import type { Post, Space, Topic } from "@/lib/cms/types";

export const Route = createFileRoute("/topics/")({
  loader: async (): Promise<{
    spaces: Space[];
    topics: Topic[];
    posts: Post[];
  }> => {
    const [spaces, topics, posts] = await Promise.all([
      fetchSpaces(),
      fetchChildTopics(),
      fetchPublishedPosts(),
    ]);
    return { spaces, topics, posts };
  },
  head: () => ({
    meta: [
      { title: "Spaces in my mind — Eureka Khong" },
      {
        name: "description",
        content: "Different corners of life and what I notice within them.",
      },
      { property: "og:title", content: "Spaces in my mind — Eureka Khong" },
      {
        property: "og:description",
        content: "Different corners of life and what I notice within them.",
      },
    ],
  }),
  component: SpacesIndex,
});

const SPACE_PALETTES = [
  { card: "bg-[#F4EAE1]", dot: "bg-[#C2592B]", pill: "bg-[#C2592B]/12 text-[#8F3D19]" },
  { card: "bg-[#E7EFE9]", dot: "bg-[#3D7A5A]", pill: "bg-[#3D7A5A]/12 text-[#26543C]" },
  { card: "bg-[#F3ECD9]", dot: "bg-[#D49B27]", pill: "bg-[#D49B27]/18 text-[#7A5408]" },
  { card: "bg-[#E5EDF1]", dot: "bg-[#3B6E8C]", pill: "bg-[#3B6E8C]/12 text-[#23485E]" },
  { card: "bg-[#F2E6E9]", dot: "bg-[#A64253]", pill: "bg-[#A64253]/12 text-[#7A2937]" },
];

function SpacesIndex() {
  const { spaces, topics, posts } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-6 pb-20 pt-10 md:pb-28 md:pt-14">
        <header className="mb-12 rounded-[2.25rem] bg-[#EFE9DF]/80 p-7 sm:p-10 md:mb-16 md:p-14">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl animate-reveal">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#D49B27]/20 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#7A5408]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
                Spaces · Index
              </span>
              <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
                Spaces in my{" "}
                <span className="font-normal italic text-[#C2592B]">mind.</span>
              </h1>
              <p className="mt-4 text-base font-light leading-relaxed text-ink/80 md:text-lg">
                Each space gathers entries that return to a shared preoccupation.
                Topics offer a closer look at the ideas within each space.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#3D7A5A]" />
              <span>{spaces.length} spaces</span>
            </div>
          </div>
        </header>

        {spaces.length === 0 ? (
          <div className="rounded-3xl bg-ink/[0.03] px-6 py-16 text-center">
            <p className="font-display text-xl italic text-ink-soft">No spaces have been added yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {spaces.map((space, index) => {
              const spaceTopics = topics.filter((topic) => topic.spaceSlug === space.slug);
              const count = posts.filter((post) => post.spaces?.includes(space.slug) ?? false).length;
              const palette = SPACE_PALETTES[index % SPACE_PALETTES.length];

              return (
                <Link
                  key={space.slug}
                  to="/topics/$slug"
                  params={{ slug: space.slug }}
                  className={`group flex flex-col justify-between rounded-[2rem] p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-8 ${palette.card}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${palette.pill}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${palette.dot}`} />
                        Space {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-full bg-paper/80 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                        {count} {count === 1 ? "entry" : "entries"}
                      </span>
                    </div>
                    <h2 className="mt-6 font-display text-3xl leading-snug text-ink transition-colors group-hover:text-[#C2592B]">
                      {space.name}
                    </h2>
                    {space.description && (
                      <p className="mt-3 text-sm font-light leading-relaxed text-ink/80">{space.description}</p>
                    )}
                    {spaceTopics.length > 0 && (
                      <div className="mt-6 border-t border-ink/10 pt-4">
                        <p className="mb-2 font-mono text-[9px] uppercase tracking-widest text-ink-soft">Topics</p>
                        <div className="flex flex-wrap gap-2">
                          {spaceTopics.map((topic) => (
                            <span key={topic.slug} className="rounded-full bg-paper/75 px-3 py-1.5 font-mono text-[10px] text-ink-soft">
                              {topic.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-8 flex items-center justify-between pt-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-4 py-2 font-sans text-xs font-medium text-ink shadow-2xs transition-colors group-hover:bg-[#C2592B] group-hover:text-paper">
                      <span>Enter space</span>
                      <span className="transition-transform group-hover:translate-x-0.5">→</span>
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
