// CMS-style content model.
// Keep data structures separate from layouts.
//
// The CMS is being organised into five content areas:
// Series, Posts, Spaces, Topics and Places.
// A Topic belongs to one Space. Posts may be assigned to multiple
// Spaces and Topics.
//
// During the migration from the earlier Topics-as-Spaces structure,
// the legacy Post.topic and Post.topics fields are retained so existing
// pages and saved content continue to type-check while the query layer,
// database and UI are updated in sequence.

export type Orientation = "landscape" | "portrait" | "square";
export type VideoSource = "youtube" | "youtube-shorts" | "vimeo";

export type MediaImage = {
  type: "image";
  id: string;
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
  orientation: Orientation;
  aspect?: string;
};

export type MediaVideo = {
  type: "video";
  id: string;
  source: VideoSource;
  videoId: string;
  thumbnail: string;
  alt: string;
  caption?: string;
  credit?: string;
  orientation: Orientation;
  duration?: string;
};

export type MediaItem = MediaImage | MediaVideo;

// ---------- Content blocks ----------

export type TextBlock = {
  type: "text";
  id: string;
  body: string;
};

export type HighlightBlock = {
  type: "highlight";
  id: string;
  body: string;
};

export type QuoteBlock = {
  type: "quote";
  id: string;
  body: string;
  cite?: string;
};

export type SingleImageBlock = {
  type: "image";
  id: string;
  image: MediaImage;
};

export type ImageGridBlock = {
  type: "image-grid";
  id: string;
  images: MediaImage[];
  caption?: string;
};

export type LandscapeVideoBlock = {
  type: "video-landscape";
  id: string;
  video: MediaVideo;
};

export type PortraitVideoGridBlock = {
  type: "video-grid-portrait";
  id: string;
  videos: MediaVideo[];
  caption?: string;
  lightboxGroup: string;
};

export type CaptionBlock = {
  type: "caption";
  id: string;
  body: string;
};

export type DividerBlock = {
  type: "divider";
  id: string;
};

export type ReflectionBlock = {
  type: "reflection";
  id: string;
  label?: string;
  body: string;
};

export type LinkBlock = {
  type: "link";
  id: string;
  title: string;
  url: string;
  source?: string;
};

export type ContentBlock =
  | TextBlock
  | HighlightBlock
  | QuoteBlock
  | SingleImageBlock
  | ImageGridBlock
  | LandscapeVideoBlock
  | PortraitVideoGridBlock
  | CaptionBlock
  | DividerBlock
  | ReflectionBlock
  | LinkBlock;

// ---------- Collections ----------

export type Space = {
  slug: string;
  name: string;
  description: string;
  cover: string;
};

export type Topic = {
  slug: string;
  name: string;
  description: string;
  cover: string;
  /** Slug of the parent Space. Optional only while legacy records are migrated. */
  spaceSlug?: string;
};

// A series is a collection of posts.
// Posts can belong to multiple series or none.
export type Series = {
  slug: string;
  name: string;
  description: string;
  thumbnail: MediaImage;
  posts: string[];
};

export type Post = {
  slug: string;
  title: string;
  date: string; // Original writing date
  excerpt: string;
  cover: MediaImage;
  thumbnail?: MediaImage;

  /** New CMS assignments. A post may belong to multiple Spaces. */
  spaces?: string[];
  /** Slugs of child Topics assigned to this post. */
  topicSlugs?: string[];

  /**
   * Legacy taxonomy fields. In the old CMS these referred to Spaces,
   * which were labelled Topics. Retained during migration so existing
   * records and pages are not broken mid-update. The query layer will
   * map legacy values into spaces and the new child-topic assignments.
   */
  topic: string;
  topics: string[];

  tags: string[];
  place: string;
  series?: string[];
  format: "essay" | "field notes" | "visual" | "multimedia";
  featured: boolean;
  readingTime: number;
  visibility: "public" | "draft";
  body: ContentBlock[];
  related: string[];
};
