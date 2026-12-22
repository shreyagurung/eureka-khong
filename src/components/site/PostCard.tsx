import { Link } from "@tanstack/react-router";
import type { Post } from "@/lib/cms/types";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
  });
}

export function PostListItem({ post, index }: { post: Post; index?: number }) {
  return (
    <Link
      to="/journal/$slug"
      params={{ slug: post.slug }}
      className="group block py-3 transition-all"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <div className="flex min-w-0 items-baseline gap-3">
          {index !== undefined && (
            <span className="shrink-0 font-mono text-[10px] tracking-widest text-[#C2592B]/80">
              {String(index + 1).padStart(2, "0")}
            </span>
          )}

          <div className="min-w-0">
  <h3 className="font-display text-xl leading-snug text-ink transition-colors group-hover:text-[#C2592B] md:text-2xl">
    {post.title}
  </h3>

  <div className="mt-2 flex flex-wrap gap-1.5">
    {post.spaces?.map((space) => (
      <span
        key={space}
        className="rounded-full bg-[#3D7A5A]/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#3D7A5A]"
      >
        {space}
      </span>
    ))}

    {post.series?.map((series) => (
      <span
        key={series}
        className="rounded-full bg-[#C2592B]/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#C2592B]"
      >
        {series}
      </span>
    ))}
  </div>
</div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 pl-6 font-mono text-[10px] uppercase tracking-wider text-ink-mute sm:pl-0">
          {post.place && (
            <span className="rounded-full bg-ink/[0.05] px-2.5 py-0.5 text-ink-soft">
              {post.place}
            </span>
          )}
          <span>{fmtDate(post.date)}</span>
        </div>
      </div>
    </Link>
  );
}

export function PostCardLarge({ post }: { post: Post }) {
  return (
    <Link
      to="/journal/$slug"
      params={{ slug: post.slug }}
      className="group block"
    >
      <div className="aspect-[3/2] overflow-hidden rounded-2xl bg-[#E8E2D5] shadow-sm">
        <img
          src={post.thumbnail?.src || post.cover.src}
          alt={post.thumbnail?.alt || post.cover.alt}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
          className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto] md:items-baseline">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#3D7A5A]/12 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#26543C]">
            {post.format} · {post.place}
          </div>
          <h3 className="font-display text-2xl transition-colors group-hover:text-[#C2592B] md:text-3xl">
            {post.title}
          </h3>
        </div>
        <div className="font-mono text-[11px] uppercase tracking-widest text-ink-mute">
          {fmtDate(post.date)} · {post.readingTime} min
        </div>
      </div>
      <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-soft">
        {post.excerpt}
      </p>
    </Link>
  );
}

export function PostCardSmall({ post }: { post: Post }) {
  return (
    <Link
      to="/journal/$slug"
      params={{ slug: post.slug }}
      className="group block"
    >
      <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-[#E8E2D5] shadow-sm">
        <img
          src={post.thumbnail?.src || post.cover.src}
          alt={post.thumbnail?.alt || post.cover.alt}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
          className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-4 px-1">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">
          {post.place && (
            <span className="rounded-full bg-[#D49B27]/15 px-2.5 py-0.5 text-[#7A5408]">
              {post.place}
            </span>
          )}
          <span>{fmtDate(post.date)}</span>
        </div>
        <h4 className="mt-2 font-display text-xl leading-snug transition-colors group-hover:text-[#C2592B]">
          {post.title}
        </h4>
      </div>
    </Link>
  );
}