import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { PostCardSmall } from "@/components/site/PostCard";
import {
  fetchPostsByTopic,
  fetchTopicBySlug,
  fetchTopics,
} from "@/lib/cms/queries";
import type { Post, Topic } from "@/lib/cms/types";

export const Route = createFileRoute("/topics/$slug")({
  loader: async ({
    params,
  }): Promise<{ topic: Topic; items: Post[]; others: Topic[] }> => {
    const topic = await fetchTopicBySlug(params.slug);
    if (!topic) throw notFound();
    const [items, all] = await Promise.all([
      fetchPostsByTopic(params.slug),
      fetchTopics(),
    ]);
    return { topic, items, others: all.filter((t) => t.slug !== topic.slug) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Topic — Eureka Khong" }] };
    const t = loaderData.topic;
    return {
      meta: [
        { title: `${t.name} — Topics — Eureka Khong` },
        { name: "description", content: t.description },
        { property: "og:title", content: `${t.name} — Eureka Khong` },
        { property: "og:description", content: t.description },
        { property: "og:image", content: t.cover },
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
  component: TopicPage,
});

const DOT_COLORS = [
  "bg-[#C2592B]",
  "bg-[#3D7A5A]",
  "bg-[#D49B27]",
  "bg-[#3B6E8C]",
  "bg-[#A64253]",
];

function TopicPage() {
  const { topic, items, others } = Route.useLoaderData() as {
    topic: Topic;
    items: Post[];
    others: Topic[];
  };

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />

      {/* HERO HEADER (Photo-free, aligned with Spaces in my mind) */}
      <header className="mx-auto max-w-7xl px-6 pb-12 pt-10 md:pb-16 md:pt-14">
        <div className="rounded-[2.25rem] bg-[#EFE9DF]/80 p-7 sm:p-10 md:p-14">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-3xl animate-reveal">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/topics"
                  className="inline-flex items-center gap-2 rounded-full bg-[#D49B27]/20 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#7A5408] transition-colors hover:bg-[#D49B27]/35"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
                  <span>← Spaces in my mind</span>
                </Link>
              </div>

              <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
                <span className="font-normal italic text-[#C2592B]">
                  {topic.name}
                </span>
              </h1>

              {topic.description && (
                <p className="mt-5 max-w-2xl font-display text-xl italic leading-relaxed text-ink/85 md:text-2xl">
                  {topic.description}
                </p>
              )}
            </div>

            <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#3D7A5A]" />
              <span>
                {items.length} {items.length === 1 ? "entry" : "entries"} on
                file
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ENTRIES + ADJACENT SPACES */}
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
            {items.map((p) => (
              <PostCardSmall key={p.slug} post={p} />
            ))}
          </div>
        )}

        {/* ADJACENT SPACES */}
        {others.length > 0 && (
          <section className="mt-20 rounded-[2rem] bg-ink/[0.035] p-7 sm:p-10">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#D49B27]" />
              <h3 className="font-display text-xl text-ink md:text-2xl">
                Other spaces in my mind
              </h3>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {others.map((t, idx) => (
                <Link
                  key={t.slug}
                  to="/topics/$slug"
                  params={{ slug: t.slug }}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-paper px-5 py-2.5 font-display text-base text-ink shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#C2592B] hover:text-paper"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      DOT_COLORS[idx % DOT_COLORS.length]
                    } group-hover:bg-paper`}
                  />
                  <span>{t.name}</span>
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
