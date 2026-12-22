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

// Subtle, joyful color pops for topic pills and markers
const COLOR_POPS = [
  { dot: "bg-[#D97736]", pill: "bg-[#D97736]/12 text-[#9A4B16]" }, // Terracotta
  { dot: "bg-[#3D7A5A]", pill: "bg-[#3D7A5A]/12 text-[#26543C]" }, // Botanical green
  { dot: "bg-[#D49B27]", pill: "bg-[#D49B27]/15 text-[#875F0D]" }, // Sunlit ochre
  { dot: "bg-[#3B6E8C]", pill: "bg-[#3B6E8C]/12 text-[#23485E]" }, // Mountain sky
  { dot: "bg-[#A64253]", pill: "bg-[#A64253]/12 text-[#7A2937]" }, // Warm berry
];

function HomePage() {
  const { posts, topics } = Route.useLoaderData() as {
    posts: import("@/lib/cms/types").Post[];
    topics: import("@/lib/cms/types").Topic[];
  };

  const featured = posts.filter((p) => p.featured);
  const heroPost = featured[0];
  const otherFeatured = featured.slice(1, 4);

  // Exclude heroPost from latest so the same cover image isn't repeated
  const latest = posts
    .filter((p) => p.slug !== heroPost?.slug)
    .slice(0, 7);

  const places = allPlacesFrom(posts);
  const [activeTopicIdx, setActiveTopicIdx] = React.useState(0);
  const years = allYearsFrom(posts);

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />

      <main>
        {/* FIRST SCREEN — Intro content occupies one viewport below navigation */}
        <section className="flex min-h-[calc(100svh-5rem)] flex-col justify-between">
        {/* HERO — Warm, expressive, zero rigid lines */}
        <header className="mx-auto max-w-7xl px-6 pb-14 pt-14 md:pb-20 md:pt-20">
          <div className="grid grid-cols-1 items-end gap-10 md:grid-cols-12 md:gap-10">
            <div className="animate-reveal md:col-span-8">
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full bg-[#D49B27]/15 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#7A5408]">
                <span className="h-2 w-2 rounded-full bg-[#D97736]" />
                Thoughts, Places & Spaces
              </div>


<h1 className="max-w-4xl font-display text-4xl leading-[1.06] tracking-tight md:text-6xl lg:text-7xl">
  Socio-ecological
  <br className="hidden md:block" />
  design for{" "}
  <span className="font-normal italic text-[#C2592B]">
    regenerative
  </span>{" "}
  <br className="hidden md:block" />
  living.
</h1>
            </div>

            <div className="flex flex-col justify-between md:col-span-4">
              <p className="text-base font-light leading-relaxed text-ink/85">
                Projects, reflections, and small observations where ecology, design, and community meet everyday life.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/journal"
                  className="rounded-full bg-ink px-5 py-2.5 font-sans text-[11px] uppercase tracking-wider text-paper transition-transform duration-300 hover:-translate-y-0.5 hover:bg-[#C2592B]"
                >
                  Enter journal →
                </Link>

                <Link
                  to="/about"
                  className="rounded-full bg-ink/[0.06] px-5 py-2.5 font-sans text-[11px] uppercase tracking-wider text-ink transition-colors hover:bg-[#D49B27]/20"
                >
                  About Eureka
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* FEATURED FIELD NOTE — Tactile rounded frame + warm sunlit card */}
        {heroPost && (
          <section className="mx-auto max-w-7xl px-6 pb-24 md:pb-32">
            <div className="grid grid-cols-1 items-center gap-8 rounded-[2rem] bg-ink/[0.035] p-5 sm:p-8 md:grid-cols-12 md:gap-12 md:p-10">
              {/* FEATURED IMAGE */}
              <Link
                to="/journal/$slug"
                params={{ slug: heroPost.slug }}
                className="group relative block md:col-span-7"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-home-ash-soft shadow-sm md:aspect-[16/11]">
                  <img
                    src={heroPost.cover.src}
                    alt={heroPost.cover.alt}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>

                {heroPost.place && (
                  <span className="absolute bottom-4 left-4 rounded-full bg-paper/95 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-ink shadow-sm backdrop-blur-sm">
                    ● {heroPost.place}
                  </span>
                )}
              </Link>

              {/* FEATURED TEXT */}
              <div className="flex flex-col justify-center md:col-span-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#3D7A5A]/15 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#26543C]">
                    Featured reflection
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                    ·{" "}
                    {new Date(heroPost.date).toLocaleDateString("en-GB", {
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <h2 className="mt-5 font-display text-3xl leading-[1.15] md:text-4xl">
                  <Link
                    to="/journal/$slug"
                    params={{ slug: heroPost.slug }}
                    className="transition-colors hover:text-[#C2592B]"
                  >
                    {heroPost.title}
                  </Link>
                </h2>

                <p className="mt-5 text-base font-light leading-relaxed text-ink/80">
                  {heroPost.excerpt}
                </p>

                <div className="mt-8 flex items-center justify-between gap-4 pt-2">
                  <Link
                    to="/journal/$slug"
                    params={{ slug: heroPost.slug }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#C2592B] px-5 py-2.5 font-sans text-[11px] uppercase tracking-wider text-paper transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    Read reflection ↗
                  </Link>

                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                    No. 01
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SLOW DOWN / EDITORIAL BREATHING SPACE */}
        <section className="mx-auto max-w-4xl px-6 pb-12 text-center md:pb-16">
          <div className="inline-flex items-center gap-2 text-[#D97736]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
            <span className="h-2 w-2 rounded-full bg-[#D49B27]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
          </div>
          <p className="mt-5 font-display text-2xl italic leading-relaxed text-ink/85 md:text-3xl">
            “To notice a place deeply is the beginning of caring for how we
            live within it.”
          </p>
        </section>
        </section>

        {/* ALSO FEATURED */}
        {otherFeatured.length > 0 && (
          <section className="mx-auto max-w-7xl px-6 pb-24 md:pb-32">
            <SectionHead
              title="Selected work"
              sub="Projects, ideas and ongoing inquiries"
              accentColor="bg-[#3D7A5A]"
            />

            <div className="grid gap-10 md:grid-cols-3 md:gap-8">
              {otherFeatured.map((p, index) => (
                <div
                  key={p.slug}
                  className={index === 1 ? "md:mt-10" : ""}
                >
                  <PostCardSmall post={p} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FEATURED VIDEOS — Staggered, rounded, no stiff lines */}
        <FeaturedVideos />

        {/* SPACES IN MY MIND (Interactive Mind Map) */}
        {topics.length > 0 && (
          <section className="mx-auto max-w-7xl px-6 py-16 md:py-24">
            <div className="rounded-[2.25rem] bg-[#EFE9DF]/85 p-6 sm:p-10 md:p-14">
              <SectionHead
                title="Spaces in my mind"
                sub="Different threads of the same exploration"
                link={{
                  to: "/topics",
                  label: "Explore all",
                }}
                accentColor="bg-[#D49B27]"
              />

              {/* INTERACTIVE PILL CLUSTER */}
              <div className="flex flex-wrap items-center gap-3 md:gap-4">
                {topics.map((t, index) => {
                  const pop = COLOR_POPS[index % COLOR_POPS.length];
                  const isActive = index === activeTopicIdx;

                  return (
                    <button
                      key={t.slug}
                      type="button"
                      onMouseEnter={() => setActiveTopicIdx(index)}
                      onClick={() => setActiveTopicIdx(index)}
                      className={`group inline-flex items-center gap-3 rounded-full px-5 py-3 font-display text-lg transition-all duration-300 md:px-6 md:py-3.5 md:text-xl ${
                        isActive
                          ? "scale-[1.02] bg-ink text-paper shadow-md"
                          : "bg-paper text-ink shadow-2xs hover:-translate-y-0.5 hover:bg-paper/80"
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full transition-transform duration-300 ${
                          pop.dot
                        } ${isActive ? "scale-125" : ""}`}
                      />
                      <span>{t.name}</span>
                      <span
                        className={`font-mono text-[10px] ${
                          isActive ? "text-paper/60" : "text-ink-mute"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* ACTIVE SPACE PREVIEW CARD */}
              {topics[activeTopicIdx] && (() => {
                const active = topics[activeTopicIdx];
                const pop = COLOR_POPS[activeTopicIdx % COLOR_POPS.length];

                return (
                  <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl bg-paper p-6 shadow-2xs transition-all duration-300 sm:flex-row sm:items-center md:p-8">
                    <div className="max-w-2xl">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`rounded-full px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider ${pop.pill}`}
                        >
                          Space {String(activeTopicIdx + 1).padStart(2, "0")}
                        </span>
                        <h3 className="font-display text-2xl text-ink md:text-3xl">
                          {active.name}
                        </h3>
                      </div>

                      {active.description && (
                        <p className="mt-3 text-sm font-light leading-relaxed text-ink-soft md:text-base">
                          {active.description}
                        </p>
                      )}
                    </div>

                    <Link
                      to="/topics/$slug"
                      params={{ slug: active.slug }}
                      className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#C2592B] px-5 py-2.5 font-sans text-[11px] uppercase tracking-wider text-paper transition-transform duration-300 hover:-translate-y-0.5"
                    >
                      Enter space →
                    </Link>
                  </div>
                );
              })()}
            </div>
          </section>
        )}

        {/* LATEST ENTRIES */}
        <section className="mx-auto max-w-7xl px-6 py-14 md:py-20">
          <SectionHead
            title="Recent thoughts"
            sub="Notes from an ongoing inquiry"
            link={{
              to: "/journal",
              label: "Enter journal",
            }}
            accentColor="bg-[#C2592B]"
          />

          {latest[0]?.cover?.src ? (
            <div className="grid items-start gap-8 md:grid-cols-12 md:gap-10">
              {/* COMPACT LEFT CARD */}
              <Link
                to="/journal/$slug"
                params={{ slug: latest[0].slug }}
                className="group rounded-2xl bg-ink/[0.035] p-4 transition-colors hover:bg-ink/[0.06] md:col-span-5"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#E8E2D5]">
                  <img
                    src={latest[0].cover.src}
                    alt={latest[0].cover.alt}
                    loading="lazy"
                    onError={(e) => {
                      const wrapper = e.currentTarget.parentElement;
                      if (wrapper) wrapper.style.display = "none";
                    }}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />

                  <span className="absolute left-3 top-3 rounded-full bg-[#D49B27] px-3 py-1 font-mono text-[9px] uppercase tracking-wider text-ink shadow-sm">
                    Latest note
                  </span>
                </div>

                <div className="mt-4 px-1">
                  <h3 className="font-display text-xl leading-snug transition-colors group-hover:text-[#C2592B] md:text-2xl">
                    {latest[0].title}
                  </h3>

                  {latest[0].excerpt && (
                    <p className="mt-2 line-clamp-2 text-sm font-light leading-relaxed text-ink/80">
                      {latest[0].excerpt}
                    </p>
                  )}
                </div>
              </Link>

              {/* COMPACT RIGHT INDEX */}
              <div className="md:col-span-7">
                {latest.slice(1).map((p, i) => (
                  <div
                    key={p.slug}
                    className="rounded-xl px-3 transition-colors duration-200 hover:bg-[#D49B27]/12"
                  >
                    <PostListItem
                      post={p}
                      index={i + 1}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid gap-x-10 gap-y-1 md:grid-cols-2">
              {latest.map((p, i) => (
                <div
                  key={p.slug}
                  className="rounded-xl px-3 transition-colors duration-200 hover:bg-[#D49B27]/12"
                >
                  <PostListItem
                    post={p}
                    index={i}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ARCHIVE */}
        <section className="mx-auto max-w-7xl px-6 pb-20 md:pb-24">
          <div className="rounded-[2rem] bg-ink/[0.035] p-8 md:p-12">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
              {/* BY PLACE */}
              <ArchiveCol title="Places noticed" dotColor="bg-[#3D7A5A]">
                <div className="flex flex-wrap gap-2">
                  {places.slice(0, 8).map((p) => (
                    <span
                      key={p}
                      className="rounded-full bg-paper px-3.5 py-1.5 font-sans text-xs text-ink/85 shadow-2xs"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </ArchiveCol>

              {/* BY YEAR */}
              <ArchiveCol title="Timeline" dotColor="bg-[#D49B27]">
                <ul className="space-y-2.5">
                  {years.map((y) => (
                    <li
                      key={y}
                      className="flex items-center justify-between gap-4 rounded-xl bg-paper/70 px-4 py-2.5 font-mono text-sm"
                    >
                      <span className="font-medium">{y}</span>

                      <span className="rounded-full bg-[#D97736]/12 px-2.5 py-0.5 text-[11px] text-[#9A4B16]">
                        {posts.filter(
                          (p) => new Date(p.date).getFullYear() === y,
                        ).length}{" "}
                        notes
                      </span>
                    </li>
                  ))}
                </ul>
              </ArchiveCol>

              {/* ENTRY POINTS */}
              <ArchiveCol title="Wander further" dotColor="bg-[#C2592B]">
                <ul className="space-y-2.5">
                  {[
                    { label: "Blog", to: "/journal" },
                    { label: "Assets", to: "/visuals" },
                    { label: "Spaces", to: "/topics" },
                    { label: "About Me", to: "/about" },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link
                        to={item.to}
                        className="group flex items-center justify-between rounded-xl px-3 py-1.5 font-display text-lg text-ink transition-colors hover:bg-paper hover:text-[#C2592B]"
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-xs text-[#C2592B] transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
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
      badgeClass: "bg-[#3B6E8C]/12 text-[#23485E]",
    },
    {
      id: "cv-GBxD157s",
      number: "02",
      title: "Self Expression for Community Transformation",
      category: "Talk",
      badgeClass: "bg-[#D97736]/12 text-[#9A4B16]",
    },
  ];

  return (

<section className="mx-auto max-w-7xl px-6 pt-40 pb-24 md:pt-56 md:pb-32">
      <SectionHead
        title="On video"
        sub="Conversations, talks and moving images"
        link={{
          to: "/visuals",
          label: "Visual archive",
        }}
        accentColor="bg-[#3B6E8C]"
      />

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-10">
        {videos.map((video, idx) => (
          <article
            key={video.id}
            className={`group ${idx === 1 ? "md:mt-10" : ""}`}
          >
            {/* THUMBNAIL */}
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-home-ash shadow-sm">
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
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />

                {/* IMAGE OVERLAY */}
                <div className="absolute inset-0 bg-ink/10 transition-colors group-hover:bg-ink/20" />

                {/* PLAY BUTTON */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-paper/95 text-[#C2592B] shadow-md transition-transform duration-300 group-hover:scale-110">
                    <svg
                      viewBox="0 0 24 24"
                      className="ml-1 h-5 w-5 fill-current"
                      aria-hidden="true"
                    >
                      <path d="M7 4.5v15l12-7.5z" />
                    </svg>
                  </div>
                </div>
              </a>
            </div>

            {/* VIDEO DETAILS — No rigid border-t */}
            <div className="mt-4 flex items-start justify-between gap-4 px-1">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-1 rounded-full bg-ink/[0.06] px-2.5 py-0.5 font-mono text-[10px] text-ink/70">
                  {video.number}
                </span>

                <div>
                  <h3 className="font-display text-xl leading-snug transition-colors group-hover:text-[#C2592B]">
                    {video.title}
                  </h3>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider ${video.badgeClass}`}
                  >
                    {video.category}
                  </span>
                </div>
              </div>

              <a
                href={`https://youtu.be/${video.id}`}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 pt-1 font-sans text-[11px] uppercase tracking-wider text-[#C2592B] transition-opacity hover:opacity-60"
              >
                Watch ↗
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* SECTION HEADER — Expressive serif + color dot, zero border lines           */
/* -------------------------------------------------------------------------- */

function SectionHead({
  title,
  sub,
  link,
  accentColor = "bg-[#C2592B]",
  inverse = false,
}: {
  title: string;
  sub?: string;
  link?: {
    to: string;
    label: string;
  };
  accentColor?: string;
  inverse?: boolean;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <span className={`h-2.5 w-2.5 rounded-full ${accentColor}`} />
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            {title}
          </h2>
        </div>

        {sub && (
          <p
            className={`mt-1.5 pl-5.5 font-display text-base italic ${
              inverse ? "text-paper/70" : "text-ink-soft"
            }`}
          >
            {sub}
          </p>
        )}
      </div>

      {link && (
        <Link
          to={link.to}
          className={`shrink-0 rounded-full px-4 py-2 font-sans text-[11px] uppercase tracking-wider transition-colors ${
            inverse
              ? "bg-paper/10 text-paper hover:bg-paper/20"
              : "bg-ink/[0.06] text-ink hover:bg-[#C2592B] hover:text-paper"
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
  dotColor = "bg-[#C2592B]",
  children,
}: {
  title: string;
  dotColor?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-5 flex items-center gap-2.5">
        <span className={`h-2 w-2 rounded-full ${dotColor}`} />
        <h4 className="font-mono text-[11px] uppercase tracking-widest text-ink/75">
          {title}
        </h4>
      </div>

      {children}
    </div>
  );
}