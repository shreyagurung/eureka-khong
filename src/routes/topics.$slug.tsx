import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { PostCardSmall } from "@/components/site/PostCard";
import {
  fetchChildTopics,
  fetchPostsBySpace,
  fetchSpaceBySlug,
  fetchSpaces,
} from "@/lib/cms/queries";
import type { Post, Space, Topic } from "@/lib/cms/types";

export const Route = createFileRoute("/topics/$slug")({
  loader: async ({
    params,
  }): Promise<{ space: Space; items: Post[]; others: Space[]; topics: Topic[] }> => {
    const space = await fetchSpaceBySlug(params.slug);
    if (!space) throw notFound();

    const [items, allSpaces, allTopics] = await Promise.all([
      fetchPostsBySpace(params.slug),
      fetchSpaces(),
      fetchChildTopics(),
    ]);

    return {
      space,
      items,
      others: allSpaces.filter((item) => item.slug !== space.slug),
      topics: allTopics.filter((topic) => topic.spaceSlug === space.slug),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Space — Eureka Khong" }] };
    const space = loaderData.space;
    return {
      meta: [
        { title: `${space.name} — Spaces — Eureka Khong` },
        { name: "description", content: space.description },
        { property: "og:title", content: `${space.name} — Spaces — Eureka Khong` },
        { property: "og:description", content: space.description },
        ...(space.cover ? [{ property: "og:image", content: space.cover }] : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center bg-paper px-6 text-center text-ink">
      <div className="max-w-md rounded-[2rem] bg-[#EFE9DF]/85 p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
          Space not found
        </div>
        <h1 className="mt-4 font-display text-3xl italic">No such space.</h1>
        <Link
          to="/topics"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C2592B] px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-wider text-paper transition-transform hover:-translate-y-0.5"
        >
          ← All spaces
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
  component: SpacePage,
});

const DOT_COLORS = [
  "bg-[#C2592B]",
  "bg-[#3D7A5A]",
  "bg-[#D49B27]",
  "bg-[#3B6E8C]",
  "bg-[#A64253]",
];

function SpacePage() {
  const { space, items, others, topics } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />

      <header className="mx-auto max-w-7xl px-6 pb-12 pt-10 md:pb-16 md:pt-14">
        <div className="rounded-[2.25rem] bg-[#EFE9DF]/80 p-7 sm:p-10 md:p-14">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-3xl animate-reveal">
              <Link
                to="/topics"
                className="inline-flex items-center gap-2 rounded-full bg-[#D49B27]/20 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#7A5408] transition-colors hover:bg-[#D49B27]/35"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
                <span>← Spaces in my mind</span>
              </Link>

              <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
                <span className="font-normal italic text-[#C2592B]">{space.name}</span>
              </h1>

              {space.description && (
                <p className="mt-5 max-w-2xl font-display text-xl italic leading-relaxed text-ink/85 md:text-2xl">
                  {space.description}
                </p>
              )}
            </div>

            <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#3D7A5A]" />
              <span>{items.length} {items.length === 1 ? "entry" : "entries"} on file</span>
            </div>
          </div>

          {topics.length > 0 && (
            <div className="mt-8 border-t border-ink/10 pt-5">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
                Topics in this Space
              </p>
              <div className="flex flex-wrap gap-2">
                {topics.map((topic, index) => (
                  <Link
                    key={topic.slug}
                    to="/topics/$slug/$topicSlug"
                    params={{ slug: space.slug, topicSlug: topic.slug }}
                    className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-xs text-ink-soft shadow-2xs transition-colors hover:bg-[#C2592B] hover:text-paper"
                  >
                    <span className={`h-2 w-2 rounded-full ${DOT_COLORS[index % DOT_COLORS.length]}`} />
                    {topic.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-20 md:pb-28">
        <div className="mb-8 flex items-center gap-3 px-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C2592B]" />
          <h2 className="font-display text-2xl text-ink md:text-3xl">
            Entries in this space
          </h2>
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl bg-ink/[0.03] px-6 py-16 text-center">
            <p className="font-display text-xl italic text-ink-soft">
              No entries yet under this space.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-3 md:gap-10">
            {items.map((post) => (
              <PostCardSmall key={post.slug} post={post} />
            ))}
          </div>
        )}

        {others.length > 0 && (
          <section className="mt-20 rounded-[2rem] bg-ink/[0.035] p-7 sm:p-10">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#D49B27]" />
              <h3 className="font-display text-xl text-ink md:text-2xl">
                Other spaces in my mind
              </h3>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {others.map((other, index) => (
                <Link
                  key={other.slug}
                  to="/topics/$slug"
                  params={{ slug: other.slug }}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-paper px-5 py-2.5 font-display text-base text-ink shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#C2592B] hover:text-paper"
                >
                  <span className={`h-2 w-2 rounded-full ${DOT_COLORS[index % DOT_COLORS.length]} group-hover:bg-paper`} />
                  <span>{other.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
