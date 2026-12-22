// Supabase-backed CMS query layer.
// The database now has separate Spaces and Topics.
// A Topic belongs to one Space. Posts can belong to multiple Spaces and Topics.

import { supabase } from "@/integrations/supabase/client";
import type {
  ContentBlock,
  MediaImage,
  MediaItem,
  MediaVideo,
  Post,
  Series,
  Space,
  Topic,
} from "./types";
import type { Json } from "@/integrations/supabase/types";

// The generated Supabase types are updated separately after this migration.
// Keep the query layer compatible with the new tables while those types are refreshed.
const db = supabase as any;

// ---------- Database row types ----------

type DbPost = {
  slug: string;
  title: string;
  date: string;
  excerpt: string | null;
  cover: unknown;
  thumbnail: unknown;
  primary_space: string | null;
  spaces: string[] | null;
  topic: string | null;
  topics: string[] | null;
  tags: string[] | null;
  place: string | null;
  format: string;
  featured: boolean;
  reading_time: number;
  status: string;
  body: unknown;
  related: string[] | null;
  published_at: string | null;
};

type DbSpace = {
  slug: string;
  name: string;
  description: string | null;
  cover: string | null;
};

type DbTopic = {
  slug: string;
  space_slug: string;
  name: string;
  description: string | null;
  cover: string | null;
};

type DbSeries = {
  slug: string;
  name: string;
  description: string | null;
  thumbnail: unknown;
};

type DbPostSeries = {
  post_slug: string;
  series_slug: string;
  sort_order: number;
};

// ---------- Media mapping ----------

function mapCover(cover: unknown, fallbackAlt: string): MediaImage {
  const value = (cover ?? {}) as Partial<MediaImage> & { src?: string };

  return {
    type: "image",
    id: value.id ?? "cover",
    src: value.src ?? "",
    alt: value.alt ?? fallbackAlt,
    caption: value.caption,
    credit: value.credit,
    orientation: value.orientation ?? "landscape",
    aspect: value.aspect ?? "3/2",
  };
}

function mapSpace(row: DbSpace): Space {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description ?? "",
    cover: row.cover ?? "",
  };
}

function mapTopic(row: DbTopic): Topic {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description ?? "",
    cover: row.cover ?? "",
    spaceSlug: row.space_slug,
  };
}

// ---------- Post mapping ----------

function mapPost(row: DbPost, series: string[] = []): Post {
  const spaces = row.spaces ?? (row.primary_space ? [row.primary_space] : []);
  const topicSlugs = [
    ...new Set([...(row.topic ? [row.topic] : []), ...(row.topics ?? [])]),
  ];

  return {
    slug: row.slug,
    title: row.title,
    date: row.date,
    excerpt: row.excerpt ?? "",
    cover: mapCover(row.cover, row.title),
    thumbnail: row.thumbnail ? mapCover(row.thumbnail, row.title) : undefined,

    // New taxonomy fields.
    spaces,
    topicSlugs,

    // Keep the existing frontend contract working during the UI update.
    // The current editor and /topics routes still use these fields for Spaces.
    topic: row.primary_space ?? spaces[0] ?? "",
    topics: spaces.filter((slug) => slug !== (row.primary_space ?? spaces[0])) ,

    tags: row.tags ?? [],
    place: row.place ?? "",
    format: (row.format as Post["format"]) ?? "essay",
    featured: !!row.featured,
    readingTime: row.reading_time ?? 0,
    visibility: row.status === "published" ? "public" : "draft",
    body: Array.isArray(row.body) ? (row.body as ContentBlock[]) : [],
    related: row.related ?? [],
    series,
  };
}

const POST_COLUMNS =
  "slug,title,date,excerpt,cover,thumbnail,primary_space,spaces,topic,topics,tags,place,format,featured,reading_time,status,body,related,published_at";

// ---------- Post and Series relationships ----------

async function attachSeriesToPosts(rows: DbPost[]): Promise<Post[]> {
  if (!rows.length) return [];

  const slugs = rows.map((post) => post.slug);
  const { data, error } = await db
    .from("post_series")
    .select("post_slug,series_slug,sort_order")
    .in("post_slug", slugs)
    .order("sort_order", { ascending: true });

  if (error) throw error;

  const seriesByPost = new Map<string, string[]>();
  for (const relation of (data ?? []) as DbPostSeries[]) {
    const current = seriesByPost.get(relation.post_slug) ?? [];
    current.push(relation.series_slug);
    seriesByPost.set(relation.post_slug, current);
  }

  return rows.map((row) => mapPost(row, seriesByPost.get(row.slug) ?? []));
}

async function syncPostSeries(postSlug: string, seriesSlugs: string[]): Promise<void> {
  const { error: deleteError } = await db
    .from("post_series")
    .delete()
    .eq("post_slug", postSlug);
  if (deleteError) throw deleteError;

  if (!seriesSlugs.length) return;

  const relations = seriesSlugs.map((seriesSlug, index) => ({
    post_slug: postSlug,
    series_slug: seriesSlug,
    sort_order: index,
  }));

  const { error: insertError } = await db.from("post_series").insert(relations);
  if (insertError) throw insertError;
}

// ---------- Post queries ----------

export async function fetchPublishedPosts(): Promise<Post[]> {
  const { data, error } = await db
    .from("posts")
    .select(POST_COLUMNS)
    .eq("status", "published")
    .order("date", { ascending: false });
  if (error) throw error;
  return attachSeriesToPosts((data ?? []) as DbPost[]);
}

export async function fetchAllPosts(): Promise<Post[]> {
  const { data, error } = await db
    .from("posts")
    .select(POST_COLUMNS)
    .order("date", { ascending: false });
  if (error) throw error;
  return attachSeriesToPosts((data ?? []) as DbPost[]);
}

export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  const { data, error } = await db
    .from("posts")
    .select(POST_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const posts = await attachSeriesToPosts([data as DbPost]);
  return posts[0] ?? null;
}

export async function fetchPostsBySlugs(slugs: string[]): Promise<Post[]> {
  if (!slugs.length) return [];

  const { data, error } = await db
    .from("posts")
    .select(POST_COLUMNS)
    .in("slug", slugs)
    .eq("status", "published");
  if (error) throw error;

  return attachSeriesToPosts((data ?? []) as DbPost[]);
}

// Legacy route helper: the existing /topics pages represent Spaces.
// Use fetchPostsByChildTopic for the new child Topic collection.
export async function fetchPostsByTopic(slug: string): Promise<Post[]> {
  return fetchPostsBySpace(slug);
}

export async function fetchPostsByChildTopic(slug: string): Promise<Post[]> {
  const posts = await fetchPublishedPosts();
  return posts.filter((post) => post.topicSlugs?.includes(slug) ?? false);
}

export async function fetchPostsBySpace(slug: string): Promise<Post[]> {
  const posts = await fetchPublishedPosts();
  return posts.filter(
    (post) => post.spaces?.includes(slug) ?? false,
  );
}

export async function fetchPostsBySeries(slug: string): Promise<Post[]> {
  const posts = await fetchPublishedPosts();
  return posts.filter((post) => post.series?.includes(slug));
}

// ---------- Spaces ----------

export async function fetchSpaces(): Promise<Space[]> {
  const { data, error } = await db
    .from("spaces")
    .select("slug,name,description,cover")
    .order("name");
  if (error) throw error;
  return ((data ?? []) as DbSpace[]).map(mapSpace);
}

export async function fetchSpaceBySlug(slug: string): Promise<Space | null> {
  const { data, error } = await db
    .from("spaces")
    .select("slug,name,description,cover")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data ? mapSpace(data as DbSpace) : null;
}

export async function upsertSpace(space: Space): Promise<void> {
  const { error } = await db.from("spaces").upsert(
    {
      slug: space.slug,
      name: space.name,
      description: space.description || null,
      cover: space.cover || null,
    },
    { onConflict: "slug" },
  );
  if (error) throw error;
}

export async function deleteSpace(slug: string): Promise<void> {
  const { error } = await db.from("spaces").delete().eq("slug", slug);
  if (error) throw error;
}

// ---------- Topics and legacy compatibility ----------

// The existing dashboard and /topics routes still call these legacy names
// for Spaces. Keep them working while the new Spaces/Topics screens are added.
export async function fetchTopics(): Promise<Topic[]> {
  const spaces = await fetchSpaces();
  return spaces.map((space) => ({
    slug: space.slug,
    name: space.name,
    description: space.description,
    cover: space.cover,
  }));
}

export async function fetchTopicBySlug(slug: string): Promise<Topic | null> {
  const space = await fetchSpaceBySlug(slug);
  if (!space) return null;
  return {
    slug: space.slug,
    name: space.name,
    description: space.description,
    cover: space.cover,
  };
}

// A Topic with spaceSlug is a child Topic. Without it, this legacy function
// saves the record as a Space so the current dashboard does not break.
export async function upsertTopic(topic: Topic): Promise<void> {
  if (!topic.spaceSlug) {
    await upsertSpace({
      slug: topic.slug,
      name: topic.name,
      description: topic.description,
      cover: topic.cover,
    });
    return;
  }
  await upsertChildTopic(topic);
}

export async function deleteTopic(slug: string): Promise<void> {
  await deleteSpace(slug);
}

export async function fetchChildTopics(): Promise<Topic[]> {
  const { data, error } = await db
    .from("topics")
    .select("slug,space_slug,name,description,cover")
    .order("name");
  if (error) throw error;
  return ((data ?? []) as DbTopic[]).map(mapTopic);
}

export async function fetchChildTopicBySlug(slug: string): Promise<Topic | null> {
  const { data, error } = await db
    .from("topics")
    .select("slug,space_slug,name,description,cover")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data ? mapTopic(data as DbTopic) : null;
}

export async function upsertChildTopic(topic: Topic): Promise<void> {
  if (!topic.spaceSlug) {
    throw new Error("Choose a Space for this Topic before saving.");
  }
  const { error } = await db.from("topics").upsert(
    {
      slug: topic.slug,
      space_slug: topic.spaceSlug,
      name: topic.name,
      description: topic.description || null,
      cover: topic.cover || null,
    },
    { onConflict: "slug" },
  );
  if (error) throw error;
}

export async function deleteChildTopic(slug: string): Promise<void> {
  const { error } = await db.from("topics").delete().eq("slug", slug);
  if (error) throw error;
}

// ---------- Series ----------

function mapSeries(row: DbSeries, posts: string[] = []): Series {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description ?? "",
    thumbnail: mapCover(row.thumbnail, row.name),
    posts,
  };
}

export async function fetchSeries(): Promise<Series[]> {
  const { data, error } = await db
    .from("series")
    .select("slug,name,description,thumbnail")
    .order("name");
  if (error) throw error;

  const rows = (data ?? []) as DbSeries[];
  if (!rows.length) return [];

  const slugs = rows.map((series) => series.slug);
  const { data: relations, error: relationError } = await db
    .from("post_series")
    .select("post_slug,series_slug,sort_order")
    .in("series_slug", slugs)
    .order("sort_order", { ascending: true });
  if (relationError) throw relationError;

  const postsBySeries = new Map<string, string[]>();
  for (const relation of (relations ?? []) as DbPostSeries[]) {
    const current = postsBySeries.get(relation.series_slug) ?? [];
    current.push(relation.post_slug);
    postsBySeries.set(relation.series_slug, current);
  }

  return rows.map((row) => mapSeries(row, postsBySeries.get(row.slug) ?? []));
}

export async function fetchSeriesBySlug(slug: string): Promise<Series | null> {
  const all = await fetchSeries();
  return all.find((series) => series.slug === slug) ?? null;
}

export async function upsertSeries(series: Series): Promise<void> {
  const { error } = await db.from("series").upsert(
    {
      slug: series.slug,
      name: series.name,
      description: series.description || null,
      thumbnail: series.thumbnail as unknown as Json,
    },
    { onConflict: "slug" },
  );
  if (error) throw error;
}

export async function deleteSeries(slug: string): Promise<void> {
  const { error } = await db.from("series").delete().eq("slug", slug);
  if (error) throw error;
}

// ---------- Derivations ----------

export function allYearsFrom(posts: Post[]): number[] {
  return Array.from(new Set(posts.map((post) => new Date(post.date).getFullYear())))
    .sort((a, b) => b - a);
}

export function allPlacesFrom(posts: Post[]): string[] {
  return Array.from(new Set(posts.map((post) => post.place).filter(Boolean))).sort();
}

export function allTagsFrom(posts: Post[]): string[] {
  return Array.from(new Set(posts.flatMap((post) => post.tags))).sort();
}

export function allFormatsFrom(posts: Post[]): string[] {
  return Array.from(new Set(posts.map((post) => post.format))).sort();
}

export function allMediaFrom(posts: Post[]): (MediaItem & { postSlug: string })[] {
  const output: (MediaItem & { postSlug: string })[] = [];

  for (const post of posts) {
    if (post.cover?.src) output.push({ ...post.cover, postSlug: post.slug });
    if (post.thumbnail?.src) output.push({ ...post.thumbnail, postSlug: post.slug });

    for (const block of post.body) {
      if (block.type === "image") output.push({ ...block.image, postSlug: post.slug });
      if (block.type === "image-grid") {
        block.images.forEach((image) => output.push({ ...image, postSlug: post.slug }));
      }
      if (block.type === "video-landscape") {
        output.push({ ...block.video, postSlug: post.slug });
      }
      if (block.type === "video-grid-portrait") {
        block.videos.forEach((video) => output.push({ ...video, postSlug: post.slug }));
      }
    }
  }

  return output;
}

// ---------- Admin post mutations ----------

export type PostInput = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  cover: MediaImage;
  thumbnail?: MediaImage;

  // New taxonomy assignments.
  spaces?: string[];
  topicSlugs?: string[];

  // Existing editor fields retained until the editor UI is updated.
  topic: string;
  topics: string[];

  tags: string[];
  place: string;
  format: Post["format"];
  featured: boolean;
  readingTime: number;
  status: "draft" | "published";
  body: ContentBlock[];
  related: string[];
  series?: string[];
};

function toPostRow(input: PostInput) {
  const assignedSpaces = input.spaces ?? [
    ...new Set([...(input.topic ? [input.topic] : []), ...(input.topics ?? [])]),
  ];

  return {
    slug: input.slug,
    title: input.title,
    date: input.date,
    excerpt: input.excerpt,
    cover: input.cover as unknown as Json,
    ...(input.thumbnail !== undefined
      ? { thumbnail: input.thumbnail as unknown as Json }
      : {}),
    ...(input.spaces !== undefined
      ? {
          primary_space: assignedSpaces[0] ?? null,
          spaces: assignedSpaces,
        }
      : {}),
    ...(input.topicSlugs !== undefined
      ? {
          topic: input.topicSlugs[0] ?? null,
          topics: input.topicSlugs.slice(1),
        }
      : {}),
    tags: input.tags,
    place: input.place || null,
    format: input.format,
    featured: input.featured,
    reading_time: input.readingTime,
    status: input.status,
    body: input.body as unknown as Json,
    related: input.related,
    published_at: input.status === "published" ? new Date().toISOString() : null,
  };
}

export async function upsertPost(input: PostInput, originalSlug?: string): Promise<void> {
  const lookupSlug = originalSlug ?? input.slug;
  const row: Record<string, unknown> = toPostRow(input);

  // Until the post editor exposes Space selectors, retain existing Space
  // assignments instead of clearing them when an older form is saved.
  if (input.spaces === undefined) {
    const { data: existing, error: lookupError } = await db
      .from("posts")
      .select("primary_space,spaces,topic,topics")
      .eq("slug", lookupSlug)
      .maybeSingle();
    if (lookupError) throw lookupError;

    if (existing) {
      row.primary_space = existing.primary_space ?? null;
      // Old editor fields are Space selectors. Prefer them when supplied;
      // otherwise retain existing assignments from the database.
      if (input.spaces === undefined) {
        const formSpaces = [
          ...new Set([...(input.topic ? [input.topic] : []), ...(input.topics ?? [])]),
        ];
        row.primary_space = formSpaces[0] ?? existing.primary_space ?? null;
        row.spaces = formSpaces.length
          ? formSpaces
          : (existing.spaces ?? (existing.primary_space ? [existing.primary_space] : []));
      }
      if (input.topicSlugs === undefined) {
        row.topic = existing.topic ?? null;
        row.topics = existing.topics ?? [];
      }
    } else {
      row.primary_space = null;
      row.spaces = [];
      if (input.topicSlugs === undefined) {
        row.topic = null;
        row.topics = [];
      }
    }
  }

  if (originalSlug && originalSlug !== input.slug) {
    const { error: insertError } = await db.from("posts").upsert(row, { onConflict: "slug" });
    if (insertError) throw insertError;

    if (input.series !== undefined) await syncPostSeries(input.slug, input.series);

    const { error: deleteError } = await db.from("posts").delete().eq("slug", originalSlug);
    if (deleteError) throw deleteError;
    return;
  }

  const { error } = await db.from("posts").upsert(row, { onConflict: "slug" });
  if (error) throw error;

  if (input.series !== undefined) await syncPostSeries(input.slug, input.series);
}

export async function deletePost(slug: string): Promise<void> {
  const { error } = await db.from("posts").delete().eq("slug", slug);
  if (error) throw error;
}

// ---------- Tags ----------

export async function fetchTags(): Promise<{ slug: string; name: string }[]> {
  const { data, error } = await db.from("tags").select("slug,name").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function upsertTag(tag: { slug: string; name: string }): Promise<void> {
  const { error } = await db.from("tags").upsert(tag, { onConflict: "slug" });
  if (error) throw error;
}

export async function deleteTag(slug: string): Promise<void> {
  const { error } = await db.from("tags").delete().eq("slug", slug);
  if (error) throw error;
}

// ---------- Places ----------

export async function fetchPlaces(): Promise<{ slug: string; name: string }[]> {
  const { data, error } = await db.from("places").select("slug,name").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function upsertPlace(place: { slug: string; name: string }): Promise<void> {
  const { error } = await db.from("places").upsert(place, { onConflict: "slug" });
  if (error) throw error;
}

export async function deletePlace(slug: string): Promise<void> {
  const { error } = await db.from("places").delete().eq("slug", slug);
  if (error) throw error;
}

// ---------- Media upload ----------

export async function uploadImage(file: File): Promise<string> {
  const extension = file.name.split(".").pop() ?? "jpg";
  const path = `${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage.from("media").upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return data.publicUrl;
}

// ---------- Video URL parsing ----------

export function parseVideoUrl(
  url: string,
): { source: MediaVideo["source"]; videoId: string } | null {
  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/shorts/")) {
        return { source: "youtube-shorts", videoId: parsed.pathname.split("/")[2] };
      }
      const videoId = parsed.searchParams.get("v");
      if (videoId) return { source: "youtube", videoId };
    }

    if (parsed.hostname === "youtu.be") {
      const videoId = parsed.pathname.slice(1);
      if (videoId) return { source: "youtube", videoId };
    }

    if (parsed.hostname.includes("vimeo.com")) {
      const videoId = parsed.pathname.split("/").filter(Boolean).pop();
      if (videoId) return { source: "vimeo", videoId };
    }
  } catch {
    // Invalid URLs are ignored.
  }

  return null;
}
