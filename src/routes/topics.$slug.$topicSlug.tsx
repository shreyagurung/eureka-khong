import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { PostCardSmall } from "@/components/site/PostCard";
import {
  fetchChildTopicBySlug,
  fetchPostsByChildTopic,
  fetchSpaceBySlug,
} from "@/lib/cms/queries";
import type { Post, Space, Topic } from "@/lib/cms/types";

export const Route = createFileRoute("/topics/$slug/$topicSlug")({
  loader: async ({
    params,
  }): Promise<{ topic: Topic; space: Space; posts: Post[] }> => {
    const topic = await fetchChildTopicBySlug(params.topicSlug);
    if (!topic) throw notFound();

    const [space, posts] = await Promise.all([
      fetchSpaceBySlug(topic.spaceSlug),
      fetchPostsByChildTopic(topic.slug),
    ]);

    if (!space) throw notFound();
    return { topic, space, posts };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Topic — Eureka Khong" }] };
    const { topic, space } = loaderData;
    return {
      meta: [
        { title: `${topic.name} — ${space.name} — Eureka Khong` },
        { name: "description", content: topic.description || `Entries filed under ${topic.name}.` },
        { property: "og:title", content: `${topic.name} — ${space.name} — Eureka Khong` },
        { property: "og:description", content: topic.description || `Entries filed under ${topic.name}.` },
        ...(topic.cover ? [{ property: "og:image", content: topic.cover }] : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center bg-paper px-6 text-center text-ink">
      <div className="max-w-md rounded-[2rem] bg-[#EFE9DF]/85 p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
          Topic not found
        </div>
        <h1 className="mt-4 font-display text-3xl italic">No such topic.</h1>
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

function TopicPage() {
  const { topic, space, posts } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />
      <header className="mx-auto max-w-7xl px-6 pb-10 pt-10 md:pb-14 md:pt-14">
        <div className="rounded-[2.25rem] bg-[#EFE9DF]/80 p-7 sm:p-10 md:p-14">
          <Link
            to="/topics/$slug"
            params={{ slug: space.slug }}
            className="inline-flex items-center gap-2 rounded-full bg-[#D49B27]/20 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#7A5408] transition-colors hover:bg-[#D49B27]/35"
          >
            ← {space.name}
          </Link>
          <p className="mt-6 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
            Topic within {space.name}
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl md:text-6xl">
            <span className="font-normal italic text-[#C2592B]">{topic.name}</span>
          </h1>
          {topic.description && (
            <p className="mt-5 max-w-2xl font-display text-xl italic leading-relaxed text-ink/85 md:text-2xl">
              {topic.description}
            </p>
          )}
          <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-[#3D7A5A]" />
            {posts.length} {posts.length === 1 ? "entry" : "entries"}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-20 md:pb-28">
        <div className="mb-8 flex items-center gap-3 px-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C2592B]" />
          <h2 className="font-display text-2xl text-ink md:text-3xl">Entries in this topic</h2>
        </div>
        {posts.length === 0 ? (
          <div className="rounded-3xl bg-ink/[0.03] px-6 py-16 text-center">
            <p className="font-display text-xl italic text-ink-soft">No entries yet under this topic.</p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-3 md:gap-10">
            {posts.map((post) => <PostCardSmall key={post.slug} post={post} />)}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
