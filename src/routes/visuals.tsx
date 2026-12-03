import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";
import { PortraitVideoGrid, LandscapeVideo } from "@/components/media/VideoGrid";
import { allMediaFrom, fetchPublishedPosts } from "@/lib/cms/queries";
import type { MediaImage, MediaVideo, Post } from "@/lib/cms/types";

export const Route = createFileRoute("/visuals")({
  loader: async (): Promise<{ posts: Post[] }> => {
    const posts = await fetchPublishedPosts();
    return { posts };
  },
  head: () => ({
    meta: [
      { title: "Visual archive — Eureka Khong" },
      {
        name: "description",
        content:
          "Photographs and videos from the archive, browsable separately from the journal.",
      },
      { property: "og:title", content: "Visual archive — Eureka Khong" },
      {
        property: "og:description",
        content: "A dedicated browse of photographs and moving image.",
      },
    ],
  }),
  component: VisualsPage,
});

type Mode = "all" | "photo" | "video" | "vertical";

function VisualsPage() {
  const { posts } = Route.useLoaderData() as { posts: Post[] };
  const items = useMemo(() => allMediaFrom(posts), [posts]);
  const [mode, setMode] = useState<Mode>("all");

  const photos = items.filter(
    (i): i is MediaImage & { postSlug: string } => i.type === "image",
  );
  const videos = items.filter(
    (i): i is MediaVideo & { postSlug: string } => i.type === "video",
  );
  const portraitVideos = videos.filter((v) => v.orientation === "portrait");
  const landscapeVideos = videos.filter((v) => v.orientation === "landscape");

  const filterModes: { id: Mode; label: string; dot: string }[] = [
    { id: "all", label: "All media", dot: "bg-[#C2592B]" },
    { id: "photo", label: "Photographs", dot: "bg-[#3D7A5A]" },
    { id: "vertical", label: "Vertical motion", dot: "bg-[#D49B27]" },
    { id: "video", label: "Landscape motion", dot: "bg-[#3B6E8C]" },
  ];

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />

      <main className="mx-auto max-w-7xl px-6 pb-20 pt-10 md:pb-28 md:pt-14">
        {/* HERO HEADER */}
        <header className="mb-10 rounded-[2.25rem] bg-[#EFE9DF]/80 p-7 sm:p-10 md:mb-12 md:p-14">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl animate-reveal">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#3B6E8C]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#23485E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B6E8C]" />
                Visual · Archive
              </span>

              <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
                The{" "}
                <span className="font-normal italic text-[#C2592B]">
                  visual
                </span>{" "}
                archive.
              </h1>

              <p className="mt-4 text-base font-light leading-relaxed text-ink/80 md:text-lg">
                Photographs and moving image, decoupled from their parent essays
                and presented as a contact-sheet browse.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#D49B27]" />
              <span>{items.length} visual fragments</span>
            </div>
          </div>
        </header>

        {/* TACTILE MODE FILTER PILLS */}
        <div className="mb-14 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ink/[0.035] p-3 sm:px-5 sm:py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            {filterModes.map((m) => {
              const isActive = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={
                    "inline-flex items-center gap-2 rounded-full px-4 py-2 font-sans text-xs font-medium tracking-wide transition-all duration-200 " +
                    (isActive
                      ? "bg-ink text-paper shadow-2xs"
                      : "bg-paper text-ink-soft shadow-2xs hover:-translate-y-0.5 hover:text-ink")
                  }
                >
                  <span
                    className={`h-2 w-2 rounded-full ${m.dot} ${
                      isActive ? "scale-110" : ""
                    }`}
                  />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <span className="px-2 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
            Showing{" "}
            {mode === "all"
              ? items.length
              : mode === "photo"
                ? photos.length
                : mode === "vertical"
                  ? portraitVideos.length
                  : landscapeVideos.length}{" "}
            items
          </span>
        </div>

        {/* PHOTOGRAPHS */}
        {(mode === "all" || mode === "photo") && photos.length > 0 && (
          <section className="mb-20">
            <SectionHeading
              title="Photographs"
              count={photos.length}
              dotColor="bg-[#3D7A5A]"
            />
            <PhotoGrid items={photos} />
          </section>
        )}

        {/* VERTICAL MOTION */}
        {(mode === "all" || mode === "vertical") &&
          portraitVideos.length > 0 && (
            <section className="mb-20">
              <SectionHeading
                title="Vertical motion · 9:16"
                count={portraitVideos.length}
                dotColor="bg-[#D49B27]"
              />
              <div className="rounded-[2rem] bg-ink/[0.03] p-5 sm:p-8">
                <PortraitVideoGrid videos={portraitVideos} />
              </div>
            </section>
          )}

        {/* LANDSCAPE MOTION */}
        {(mode === "all" || mode === "video") &&
          landscapeVideos.length > 0 && (
            <section className="mb-12">
              <SectionHeading
                title="Landscape motion · 16:9"
                count={landscapeVideos.length}
                dotColor="bg-[#3B6E8C]"
              />
              <div className="grid gap-6 md:grid-cols-2">
                {landscapeVideos.map((v) => (
                  <div
                    key={v.id}
                    className="overflow-hidden rounded-3xl bg-ink/[0.035] p-3.5 shadow-2xs"
                  >
                    <LandscapeVideo video={v} />
                  </div>
                ))}
              </div>
            </section>
          )}
      </main>

      <SiteFooter />
    </div>
  );
}

function SectionHeading({
  title,
  count,
  dotColor = "bg-[#C2592B]",
}: {
  title: string;
  count: number;
  dotColor?: string;
}) {
  return (
    <div className="mb-8 flex items-center justify-between gap-4 px-1">
      <div className="flex items-center gap-3">
        <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
        <h2 className="font-display text-2xl text-ink md:text-3xl">{title}</h2>
      </div>

      <span className="rounded-full bg-ink/[0.05] px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
        {count} items
      </span>
    </div>
  );
}

function PhotoGrid({
  items,
}: {
  items: (MediaImage & { postSlug: string })[];
}) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {items.map((i) => (
        <Link
          key={i.id}
          to="/journal/$slug"
          params={{ slug: i.postSlug }}
          className="group flex flex-col rounded-3xl bg-ink/[0.03] p-3 transition-all duration-300 hover:-translate-y-1 hover:bg-[#EFE9DF]/90 hover:shadow-sm"
        >
          <figure className="aspect-square overflow-hidden rounded-2xl bg-[#E8E2D5]">
            <img
              src={i.src}
              alt={i.alt}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          </figure>
          <figcaption className="mt-3 flex items-center justify-between gap-2 px-1.5 pb-0.5">
            <span className="truncate font-sans text-xs text-ink/80 transition-colors group-hover:text-[#C2592B]">
              {i.alt}
            </span>
            <span className="shrink-0 font-mono text-[10px] text-[#C2592B] opacity-0 transition-opacity group-hover:opacity-100">
              ↗
            </span>
          </figcaption>
        </Link>
      ))}
    </div>
  );
}