import React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { PostCardSmall, PostListItem } from "@/components/site/PostCard";
import {
  fetchPublishedPosts,
  fetchTopics,
  allPlacesFrom,
  allYearsFrom,
} from "@/lib/cms/queries";

export const Route = createFileRoute("/")({
  loader: async (): Promise<{
    posts: import("@/lib/cms/types").Post[];
    topics: import("@/lib/cms/types").Topic[];
  }> => {
    const [posts, topics] = await Promise.all([
      fetchPublishedPosts(),
      fetchTopics(),
    ]);

    return { posts, topics };
  },

  head: () => ({
    meta: [
      {
        title: "Eureka Khong — Regenerative Ecological Design & Field Notes",
      },
      {
        name: "description",
        content:
          "Eureka Khong explores regenerative ecological design, social and ecological systems, architecture, community, art and the everyday work of making life more meaningful.",
      },
      {
        property: "og:title",
        content: "Eureka Khong — Regenerative Ecological Design & Field Notes",
      },
      {
        property: "og:description",
        content:
          "Projects, reflections and observations exploring ecology, design, place, community and lived experience.",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
  }),

  component: HomePage,
});

function HomePage() {
  const { posts, topics } = Route.useLoaderData() as {
    posts: import("@/lib/cms/types").Post[];
    topics: import("@/lib/cms/types").Topic[];
  };

  const featured = posts.filter((p) => p.featured);
  const heroPost = featured[0] ?? posts[0];
  const otherFeatured = featured.slice(1, 4);
  const latest = posts.slice(0, 8);

  const places = allPlacesFrom(posts);
  const years = allYearsFrom(posts);

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink">
      <SiteNav />

      <main className="space-y-0">

        {/* HERO */}
        <header className="mx-auto grid max-w-7xl grid-cols-1 items-end gap-12 px-6 pb-20 pt-16 md:grid-cols-12 md:gap-8 md:pb-32 md:pt-24">
          <div className="animate-reveal md:col-span-8">
            <h1 className="max-w-4xl font-home-display text-4xl leading-[1.1] md:text-6xl lg:text-7xl">
              Socio-ecological design for
              <br />
              <span className="font-normal italic">regenerative</span>
              <br />
              living.
            </h1>
          </div>

          <div className="flex flex-col border-t border-ink/20 pt-5 md:col-span-3 md:col-start-10">
            <p className="max-w-sm text-sm font-light leading-relaxed md:text-base">
              A collection of projects, reflections and observations at the
              intersection of ecology, design, architecture, community and lived
              experience.
            </p>

            <div className="mt-6 flex flex-wrap gap-6 font-home-display text-[10px] uppercase tracking-wide">
              <Link
                to="/about"
                className="text-accent transition-opacity hover:opacity-60"
              >
                About Eureka →
              </Link>

              <Link
                to="/journal"
                className="text-accent transition-opacity hover:opacity-60"
              >
                Enter journal →
              </Link>
            </div>
          </div>
        </header>

        {/* FEATURED FIELD NOTE */}
        {heroPost && (
          <section className="px-4 pb-20 md:px-6 md:pb-28">
            <div className="mx-auto max-w-7xl bg-accent p-4 md:p-8 lg:p-12">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:gap-6">

                {/* FEATURED IMAGE */}
                <Link
                  to="/journal/$slug"
                  params={{ slug: heroPost.slug }}
                  className="group relative block md:col-span-7"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-home-ash-soft md:aspect-[5/4]">
                    <img
                      src={heroPost.cover.src}
                      alt={heroPost.cover.alt}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                  </div>

                  <span className="absolute left-0 top-0 bg-ink px-3 py-2 font-home-display text-[9px] uppercase tracking-wide text-paper">
                    Featured reflection
                  </span>
                </Link>

                {/* FEATURED TEXT CARD */}
                <div className="md:col-span-5">
                  <div className="flex h-full min-h-[360px] flex-col bg-paper p-6 text-ink md:min-h-0 md:p-8 lg:p-10">
                    <p className="mb-6 font-home-display text-[9px] uppercase tracking-wide text-ink-soft">
                      Ref. {heroPost.slug.slice(0, 12)} · {heroPost.place}
                    </p>

                    <h2 className="font-home-display text-2xl leading-tight md:text-3xl lg:text-4xl">
                      {heroPost.title}
                    </h2>

                    <p className="mt-5 flex-1 text-sm font-light leading-relaxed">
                      {heroPost.excerpt}
                    </p>

                    <div className="mt-8 flex items-end justify-between gap-4 border-t border-ink/20 pt-4">
                      <span className="font-home-display text-[9px] uppercase tracking-wide">
                        {new Date(heroPost.date).toLocaleDateString("en-GB", {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>

                      <Link
                        to="/journal/$slug"
                        params={{ slug: heroPost.slug }}
                        className="font-home-display text-[10px] uppercase tracking-wide text-accent transition-opacity hover:opacity-60"
                      >
                        Read reflection ↗
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ALSO FEATURED */}
        {otherFeatured.length > 0 && (
          <section className="mx-auto max-w-7xl px-6 pb-20 md:pb-28">
            <SectionHead
              title="Selected work"
              sub="Projects, ideas and ongoing inquiries"
            />

            <div className="grid gap-12 md:grid-cols-3 md:gap-8">
              {otherFeatured.map((p, index) => (
                <div
                  key={p.slug}
                  className={index === 1 ? "md:mt-16" : ""}
                >
                  <PostCardSmall post={p} />
                </div>
              ))}
            </div>
          </section>
        )}
 {/* FEATURED VIDEOS */}
        <FeaturedVideos />
        {/* THEMATIC THREADS */}
        {topics.length > 0 && (
          <section className="px-4 pb-20 md:px-6 md:pb-28">
            <div className="mx-auto max-w-7xl bg-ink p-6 text-paper md:p-10 lg:p-12">
              <SectionHead
                title="Fields of inquiry"
                sub="Different threads of the same exploration"
                link={{
                  to: "/topics",
                  label: "Explore all",
                }}
                inverse
              />

              <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6">
                {topics.map((t, index) => (
                  <Link
                    key={t.slug}
                    to="/topics/$slug"
                    params={{ slug: t.slug }}
                    className="group block"
                  >
                    <div className="aspect-[4/5] overflow-hidden bg-ink">
                      <img
                        src={t.cover}
                        alt={t.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-3 border-t border-paper/20 pt-3">
                      <span className="font-home-display text-sm md:text-base">
                        {t.name}
                      </span>

                      <span className="font-home-display text-[9px] text-paper/50">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </Link>
                ))}

                <Link to="/topics" className="group hidden md:block">
                  <div className="flex aspect-[4/5] items-end bg-accent p-4">
                    <span className="font-home-display text-[10px] uppercase tracking-wide text-paper">
                      Follow an inquiry →
                    </span>
                  </div>

                  <div className="mt-3 flex items-start justify-between gap-3 border-t border-paper/20 pt-3">
                    <span className="font-home-display text-sm text-paper md:text-base">
                      All fields
                    </span>

                    <span className="font-home-display text-[9px] text-paper/50">
                      →
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* LATEST ENTRIES */}
        <section className="mx-auto max-w-7xl px-6 py-20 md:py-28">
          <SectionHead
            title="Recent thoughts"
            sub="Notes from an ongoing inquiry"
            link={{
              to: "/journal",
              label: "Enter journal",
            }}
          />

          <div className="grid gap-10 md:grid-cols-12">
            {latest[0] && (
              <Link
                to="/journal/$slug"
                params={{ slug: latest[0].slug }}
                className="group md:col-span-5"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-home-ash-soft">
                  <img
                    src={latest[0].cover.src}
                    alt={latest[0].cover.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  />

                  <span className="absolute bottom-0 left-0 bg-accent px-3 py-2 font-home-display text-[9px] uppercase tracking-wide text-paper">
                    Latest note
                  </span>
                </div>

                <h3 className="mt-5 font-home-display text-2xl leading-tight">
                  {latest[0].title}
                </h3>
              </Link>
            )}

            <div className="md:col-span-7 md:border-l md:border-ink/20 md:pl-8">
              {latest.slice(1).map((p, i) => (
                <PostListItem
                  key={p.slug}
                  post={p}
                  index={i + 1}
                />
              ))}
            </div>
          </div>
        </section>

                {/* ARCHIVE */}
        <section className="px-4 pb-12 md:px-6 md:pb-16">
          <div className="mx-auto max-w-7xl bg-ink/[0.035] px-5 py-8 md:px-10 md:py-10">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">

              {/* BY PLACE */}
              <ArchiveCol title="By place">
                {places.slice(0, 6).map((p) => (
                  <li
                    key={p}
                    className="font-home-display text-sm leading-relaxed"
                  >
                    {p}
                  </li>
                ))}
              </ArchiveCol>

              {/* BY YEAR */}
              <ArchiveCol title="By year">
                {years.map((y) => (
                  <li
                    key={y}
                    className="flex items-center justify-between gap-4 border-b border-ink/15 pb-2 font-home-display text-sm"
                  >
                    <span>{y}</span>

                    <span className="text-xs text-ink-soft">
                      {posts.filter(
                        (p) => new Date(p.date).getFullYear() === y,
                      ).length}{" "}
                      entries
                    </span>
                  </li>
                ))}
              </ArchiveCol>

              {/* ENTRY POINTS */}
              <ArchiveCol title="Entry points">
                {[
                  { label: "Journal", to: "/journal" },
                  { label: "Visual archive", to: "/visuals" },
                  { label: "Fields of inquiry", to: "/topics" },
                  { label: "About Eureka", to: "/about" },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="font-home-display text-base text-accent transition-opacity hover:opacity-60 md:text-lg"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ArchiveCol>

            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* FEATURED VIDEOS                                                            */
/* -------------------------------------------------------------------------- */

function FeaturedVideos() {
  const videos = [
    {
      id: "jx9j-trdK0U",
      number: "01",
      title: "Eureka Khong | Vision Story & Earththala",
      category: "Conversation",
    },
    {
      id: "cv-GBxD157s",
      number: "02",
      title: "Self Expression for Community Transformation",
      category: "Talk",
    },
  ];

  return (
    <section className="px-5 pb-20 pt-10 md:px-6 md:pb-24 md:pt-16">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex items-end justify-between gap-4 border-b border-ink/20 pb-4">
          <div>
            <h2 className="font-home-display text-xl md:text-2xl">
              On video
            </h2>

            <p className="mt-2 font-home-display text-[9px] uppercase tracking-[0.12em] text-ink-soft">
              Conversations, talks and moving images
            </p>
          </div>

          <Link
            to="/visuals"
            className="shrink-0 font-home-display text-[10px] uppercase tracking-wide text-accent transition-opacity hover:opacity-60"
          >
            Visual archive →
          </Link>
        </div>

        {/* VIDEOS */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
          {videos.map((video) => (
            <article key={video.id} className="group">

              {/* THUMBNAIL */}
              <div className="relative aspect-video overflow-hidden bg-home-ash">
                <a
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Watch ${video.title} on YouTube`}
                  className="absolute inset-0 block"
                >
                  <img
                    src={`https://img.youtube.com/vi/${video.id}/maxresdefault.jpg`}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  />

                  {/* IMAGE OVERLAY */}
                  <div className="absolute inset-0 bg-ink/10 transition-colors group-hover:bg-ink/20" />

                  {/* PLAY BUTTON */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-paper/80 bg-paper/90 text-accent transition-transform duration-300 group-hover:scale-110 md:h-14 md:w-14">
                      <svg
                        viewBox="0 0 24 24"
                        className="ml-1 h-4 w-4 fill-current md:h-5 md:w-5"
                        aria-hidden="true"
                      >
                        <path d="M7 4.5v15l12-7.5z" />
                      </svg>
                    </div>
                  </div>
                </a>
              </div>

              {/* VIDEO DETAILS */}
              <div className="mt-4 border-t border-ink/20 pt-3">
                <div className="flex items-start justify-between gap-4">

                  <div className="flex min-w-0 gap-3">
                    <span className="font-home-display text-[10px] text-accent">
                      {video.number}
                    </span>

                    <div>
                      <h3 className="font-home-display text-base leading-snug md:text-lg">
                        {video.title}
                      </h3>

                      <p className="mt-2 font-home-display text-[9px] uppercase tracking-[0.12em] text-ink-soft">
                        {video.category}
                      </p>
                    </div>
                  </div>

                  <a
                    href={`https://youtu.be/${video.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 pt-1 font-home-display text-[9px] uppercase tracking-wide text-accent transition-opacity hover:opacity-60"
                  >
                    Watch ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* SECTION HEADER                                                             */
/* -------------------------------------------------------------------------- */

function SectionHead({
  title,
  sub,
  link,
  inverse = false,
}: {
  title: string;
  sub?: string;
  link?: {
    to: string;
    label: string;
  };
  inverse?: boolean;
}) {
  return (
    <div
      className={`mb-8 flex items-end justify-between gap-4 border-b pb-4 ${
        inverse ? "border-paper/20" : "border-ink/20"
      }`}
    >
      <div className="min-w-0">
        <h2 className="font-home-display text-xl md:text-2xl">{title}</h2>

        {sub && (
          <p
            className={`mt-2 font-home-display text-[9px] uppercase tracking-wide ${
              inverse ? "text-paper/50" : "text-ink-soft"
            }`}
          >
            {sub}
          </p>
        )}
      </div>

      {link && (
        <Link
          to={link.to}
          className={`shrink-0 font-home-display text-[10px] uppercase tracking-wide transition-opacity hover:opacity-60 ${
            inverse ? "text-paper" : "text-accent"
          }`}
        >
          {link.label} →
        </Link>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ARCHIVE COLUMN                                                             */
/* -------------------------------------------------------------------------- */

function ArchiveCol({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h4 className="mb-6 border-b border-ink/20 pb-3 font-home-display text-[10px] uppercase tracking-wide">
        {title}
      </h4>

      <ul className="space-y-3">{children}</ul>
    </div>
  );
}
