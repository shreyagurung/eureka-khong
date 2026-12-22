import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { BlockRenderer } from "@/components/blocks/Blocks";
import { PostCardSmall } from "@/components/site/PostCard";
import {
  fetchPostBySlug,
  fetchPostsBySlugs,
  fetchPublishedPosts,
  fetchSpaces,
  fetchChildTopics,
  fetchSeries,
} from "@/lib/cms/queries";
import type { Post, Space, Topic, Series } from "@/lib/cms/types";

export const Route = createFileRoute("/journal_/$slug")({
  loader: async ({
    params,
  }): Promise<{
    post: Post;
    related: Post[];
    prev?: { slug: string; title: string };
    next?: { slug: string; title: string };
    assignedSpaces: Space[];
    assignedTopics: Topic[];
    assignedSeries: Series[];
  }> => {
    const post = await fetchPostBySlug(params.slug);
    if (!post || post.visibility !== "public") throw notFound();
    const [all, related, spaces, topics, series] = await Promise.all([
      fetchPublishedPosts(),
      fetchPostsBySlugs(post.related ?? []),
      fetchSpaces(),
      fetchChildTopics(),
      fetchSeries(),
    ]);

    const assignedSpaces = spaces.filter((space) =>
      post.spaces?.includes(space.slug),
    );
    const assignedTopics = topics.filter(
      (topic) => Boolean(topic.spaceSlug) && post.topicSlugs?.includes(topic.slug),
    );
    const assignedSeries = series.filter((item) =>
      post.series?.includes(item.slug),
    );
    const sorted = [...all].sort((a, b) => +new Date(a.date) - +new Date(b.date));
    const idx = sorted.findIndex((p) => p.slug === post.slug);
    const prev = idx > 0 ? sorted[idx - 1] : undefined;
    const next = idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : undefined;
    return {
      post,
      related,
      prev: prev ? { slug: prev.slug, title: prev.title } : undefined,
      next: next ? { slug: next.slug, title: next.title } : undefined,
      assignedSpaces,
      assignedTopics,
      assignedSeries,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Entry — Eureka Khong" }] };
    const p = loaderData.post;
    return {
      meta: [
        { title: `${p.title} — Eureka Khong` },
        { name: "description", content: p.excerpt },
        { property: "og:title", content: p.title },
        { property: "og:description", content: p.excerpt },
        { property: "og:image", content: p.cover.src },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: p.cover.src },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center bg-paper px-6 text-center text-ink">
      <div className="max-w-md rounded-[2rem] bg-[#EFE9DF]/85 p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
          Entry not found
        </div>
        <h1 className="mt-4 font-display text-3xl italic">
          No record matches that slug.
        </h1>
        <Link
          to="/journal"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C2592B] px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-wider text-paper transition-transform hover:-translate-y-0.5"
        >
          ← Return to index
        </Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="grid min-h-screen place-items-center bg-paper px-6 text-center text-ink">
      <div className="max-w-md rounded-[2rem] bg-[#EFE9DF]/85 p-10">
        <h1 className="font-display text-3xl italic">
          This entry didn't open.
        </h1>
        <p className="mt-3 font-mono text-xs text-ink-soft">
  {error instanceof Error ? error.message : String(error)}
</p>
      </div>
    </div>
  ),
  component: PostPage,
});

function PostPage() {
  const {
    post,
    related,
    prev,
    next,
    assignedSpaces,
    assignedTopics,
    assignedSeries,
  } = Route.useLoaderData() as {
    post: Post;
    related: Post[];
    prev?: { slug: string; title: string };
    next?: { slug: string; title: string };
    assignedSpaces: Space[];
    assignedTopics: Topic[];
    assignedSeries: Series[];
  };

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />

      {/* HEADER */}
      <header className="mx-auto max-w-7xl px-6 pt-10 md:pt-14">
        <div className="rounded-[2.25rem] bg-[#EFE9DF]/80 p-6 sm:p-10 md:p-14">
          <div className="grid items-end gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
                  {post.format} · {post.place}
                </span>

                {assignedSpaces.map((space) => (
                  <Link
                    key={`space-${space.slug}`}
                    to="/topics/$slug"
                    params={{ slug: space.slug }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#3D7A5A]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#26543C] transition-colors hover:bg-[#3D7A5A]/22"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
                    <span>{space.name}</span>
                  </Link>
                ))}

                {assignedTopics.map((topic) => (
                  <Link
                    key={`topic-${topic.slug}`}
                    to="/topics/$slug/$topicSlug"
                    params={{ slug: topic.spaceSlug ?? "", topicSlug: topic.slug }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#D49B27]/15 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#7A5408] transition-colors hover:bg-[#D49B27]/30"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
                    <span>{topic.name}</span>
                  </Link>
                ))}

                {assignedSeries.map((item) => (
                  <Link
                    key={`series-${item.slug}`}
                    to="/series/$slug"
                    params={{ slug: item.slug }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#7A659B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#665181] transition-colors hover:bg-[#7A659B]/22"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7A659B]" />
                    <span>{item.name}</span>
                  </Link>
                ))}
              </div>

              <h1 className="mt-5 text-balance font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
                {post.title}
              </h1>
            </div>

            <div className="flex flex-wrap gap-2 md:col-span-4 md:flex-col md:items-end md:text-right">
              <span className="rounded-full bg-paper px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-soft shadow-2xs">
                {new Date(post.date).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </span>

              <span className="rounded-full bg-paper/75 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-mute">
                {post.readingTime} min read
              </span>
            </div>
          </div>

          {/* COVER IMAGE */}
          {post.cover?.src && (
            <div className="mt-8">
              <div className="aspect-[16/9] overflow-hidden rounded-3xl bg-[#E8E2D5] shadow-sm">
                <img
                  src={post.cover.src}
                  alt={post.cover.alt}
                  onError={(e) => {
                    const wrapper = e.currentTarget.parentElement;
                    if (wrapper) wrapper.style.display = "none";
                  }}
                  className="h-full w-full object-cover"
                />
              </div>

              {post.cover.caption && (
                <p className="mt-3 px-2 font-mono text-[11px] italic tracking-wide text-ink-soft">
                  {post.cover.caption}
                </p>
              )}
            </div>
          )}

          {/* EXCERPT */}
          {post.excerpt && (
            <div className="mt-8 max-w-3xl">
              <p className="font-display text-2xl italic leading-[1.35] text-ink/85 md:text-3xl">
                {post.excerpt}
              </p>
            </div>
          )}
        </div>
      </header>

      {/* ARTICLE BODY */}
      <article className="px-6 py-14 md:py-20">
        <BlockRenderer blocks={post.body} />
      </article>

      {/* TAG PILLS */}
      {post.tags.length > 0 && (
        <section className="mx-auto mb-14 max-w-3xl px-6">
          <div className="flex flex-wrap items-center gap-2.5 rounded-3xl bg-ink/[0.035] px-6 py-5">
            <span className="mr-1 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink-mute">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
              <span>Tagged</span>
            </span>

            {post.tags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-paper px-3.5 py-1 font-mono text-[11px] text-ink-soft shadow-2xs"
              >
                #{t}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* PREV / NEXT NAVIGATION CARDS */}
      {(prev || next) && (
        <nav className="mx-auto mb-20 grid max-w-7xl gap-5 px-6 md:grid-cols-2">
          {prev ? (
            <Link
              to="/journal/$slug"
              params={{ slug: prev.slug }}
              className="group flex flex-col justify-between rounded-3xl bg-ink/[0.035] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#EFE9DF]/90 sm:p-8"
            >
              <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink-mute">
                <span className="text-[#C2592B] transition-transform group-hover:-translate-x-1">
                  ←
                </span>
                <span>Previous entry</span>
              </div>
              <div className="mt-3 font-display text-2xl text-ink transition-colors group-hover:text-[#C2592B]">
                {prev.title}
              </div>
            </Link>
          ) : (
            <div />
          )}

          {next ? (
            <Link
              to="/journal/$slug"
              params={{ slug: next.slug }}
              className="group flex flex-col justify-between rounded-3xl bg-ink/[0.035] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#EFE9DF]/90 sm:p-8 md:text-right"
            >
              <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink-mute md:justify-end">
                <span>Next entry</span>
                <span className="text-[#C2592B] transition-transform group-hover:translate-x-1">
                  →
                </span>
              </div>
              <div className="mt-3 font-display text-2xl text-ink transition-colors group-hover:text-[#C2592B]">
                {next.title}
              </div>
            </Link>
          ) : (
            <div />
          )}
        </nav>
      )}

      {/* RELATED ENTRIES */}
      {related.length > 0 && (
        <section className="mx-auto mb-20 max-w-7xl px-6">
          <div className="mb-8 flex items-center justify-between gap-4 px-1">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3D7A5A]" />
              <h2 className="font-display text-2xl text-ink md:text-3xl">
                Related entries
              </h2>
            </div>

            <Link
              to="/journal"
              className="rounded-full bg-ink/[0.05] px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-soft transition-colors hover:bg-[#C2592B] hover:text-paper"
            >
              All entries →
            </Link>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {related.map((p) => (
              <PostCardSmall key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <SiteFooter />
    </div>
  );
}
