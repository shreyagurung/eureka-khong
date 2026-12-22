import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { BlockRenderer } from "@/components/blocks/Blocks";
import { fetchPostBySlug } from "@/lib/cms/queries";

export const Route = createFileRoute("/admin/posts/$slug/preview")({
  loader: async ({ params }) => {
    const post = await fetchPostBySlug(params.slug);

    if (!post) throw notFound();

    return { post };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `Preview: ${loaderData?.post.title ?? "Entry"} — Eureka Khong` },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: DraftPreview,
});

function DraftPreview() {
  const { post } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 bg-[#C2592B] px-6 py-3 text-paper">
        <span className="font-mono text-[10px] uppercase tracking-widest">
          Draft preview · Only visible in the admin area
        </span>

        <Link
          to="/admin/posts/$slug"
          params={{ slug: post.slug }}
          className="rounded-full bg-paper px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-ink"
        >
          Back to editor
        </Link>
      </div>

      <SiteNav />

      <header className="mx-auto max-w-7xl px-6 pt-10 md:pt-14">
        <div className="rounded-[2.25rem] bg-[#EFE9DF]/80 p-6 sm:p-10 md:p-14">
          <div className="grid items-end gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
                {post.format} · {post.place}
              </span>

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

          {post.cover?.src && (
            <div className="mt-8">
              <div className="aspect-[16/9] overflow-hidden rounded-3xl bg-[#E8E2D5] shadow-sm">
                <img
                  src={post.cover.src}
                  alt={post.cover.alt}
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

          {post.excerpt && (
            <div className="mt-8 max-w-3xl">
              <p className="font-display text-2xl italic leading-[1.35] text-ink/85 md:text-3xl">
                {post.excerpt}
              </p>
            </div>
          )}
        </div>
      </header>

      <article className="px-6 py-14 md:py-20">
        <BlockRenderer blocks={post.body} />
      </article>

      {post.tags.length > 0 && (
        <section className="mx-auto mb-14 max-w-3xl px-6">
          <div className="flex flex-wrap items-center gap-2.5 rounded-3xl bg-ink/[0.035] px-6 py-5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-widest text-ink-mute">
              Tagged
            </span>

            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-paper px-3.5 py-1 font-mono text-[11px] text-ink-soft shadow-2xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        </section>
      )}

      <div className="mx-auto max-w-7xl px-6 pb-12">
        <Link
          to="/admin/posts/$slug"
          params={{ slug: post.slug }}
          className="inline-flex rounded-full bg-[#EFE9DF] px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-ink"
        >
          ← Return to editor
        </Link>
      </div>

      <SiteFooter />
    </div>
  );
}