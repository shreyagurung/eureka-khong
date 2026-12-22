
-- Add a separate thumbnail image to posts.
-- Existing posts will keep using their cover image until a thumbnail is added.
ALTER TABLE public.posts
ADD COLUMN IF NOT EXISTS thumbnail jsonb;

-- Store series information.
CREATE TABLE IF NOT EXISTS public.series (
  slug text PRIMARY KEY,
  name text NOT NULL,
  description text,
  thumbnail jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Connect posts to series.
-- A post can belong to multiple series.
-- A post can also exist without belonging to any series.
CREATE TABLE IF NOT EXISTS public.post_series (
  post_slug text NOT NULL REFERENCES public.posts(slug) ON DELETE CASCADE,
  series_slug text NOT NULL REFERENCES public.series(slug) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_slug, series_slug)
);

-- Permissions
GRANT SELECT ON public.series TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.series TO authenticated;
GRANT ALL ON public.series TO service_role;

GRANT SELECT ON public.post_series TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.post_series TO authenticated;
GRANT ALL ON public.post_series TO service_role;

-- Row-level security
ALTER TABLE public.series ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_series ENABLE ROW LEVEL SECURITY;

CREATE POLICY "series public read"
ON public.series FOR SELECT
USING (true);

CREATE POLICY "series admin write"
ON public.series FOR ALL
USING (private.has_role(auth.uid(), 'admin'))
WITH CHECK (private.has_role(auth.uid(), 'admin'));

CREATE POLICY "post_series public read"
ON public.post_series FOR SELECT
USING (true);

CREATE POLICY "post_series admin write"
ON public.post_series FOR ALL
USING (private.has_role(auth.uid(), 'admin'))
WITH CHECK (private.has_role(auth.uid(), 'admin'));

-- Keep updated_at current when a series is edited.
CREATE TRIGGER series_touch
BEFORE UPDATE ON public.series
FOR EACH ROW
EXECUTE FUNCTION public.touch_updated_at();

-- Useful indexes
CREATE INDEX IF NOT EXISTS post_series_series_idx
ON public.post_series (series_slug);

CREATE INDEX IF NOT EXISTS post_series_order_idx
ON public.post_series (series_slug, sort_order);
