-- 골목컷 Supabase 테이블 스키마 (places, short_reviews, candidate_items)

CREATE TABLE IF NOT EXISTS public.places (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  badge_text TEXT NOT NULL,
  summary TEXT NOT NULL,
  address TEXT NOT NULL,
  short_address TEXT NOT NULL,
  walk_minutes INTEGER NOT NULL DEFAULT 4,
  distance_m INTEGER NOT NULL DEFAULT 250,
  category TEXT NOT NULL,
  purpose_tags TEXT[] NOT NULL DEFAULT '{}',
  filter_tags TEXT[] NOT NULL DEFAULT '{}',
  taste_point TEXT NOT NULL,
  mood_point TEXT NOT NULL,
  waiting_point TEXT NOT NULL,
  value_point TEXT NOT NULL,
  quick_tags TEXT[] NOT NULL DEFAULT '{}',
  primary_cta_label TEXT NOT NULL DEFAULT '오늘 저녁 후보에 넣기',
  cta_variant TEXT NOT NULL DEFAULT 'primary',
  image_url TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL DEFAULT 37.4515,
  lng DOUBLE PRECISION NOT NULL DEFAULT 126.6572,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.short_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id TEXT NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  place_name TEXT NOT NULL,
  taste_tags TEXT[] NOT NULL DEFAULT '{}',
  waiting_tag TEXT NOT NULL,
  purpose_tag TEXT NOT NULL,
  tip TEXT NOT NULL CHECK (char_length(tip) <= 35),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.candidate_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id TEXT NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  place_name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  list_type TEXT NOT NULL DEFAULT 'dinner',
  status TEXT NOT NULL DEFAULT 'selected',
  is_selected BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.short_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read places" ON public.places FOR SELECT USING (true);
CREATE POLICY "Allow public read short_reviews" ON public.short_reviews FOR SELECT USING (true);
CREATE POLICY "Allow public insert short_reviews" ON public.short_reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read candidate_items" ON public.candidate_items FOR SELECT USING (true);
CREATE POLICY "Allow public insert candidate_items" ON public.candidate_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update candidate_items" ON public.candidate_items FOR UPDATE USING (true);
CREATE POLICY "Allow public delete candidate_items" ON public.candidate_items FOR DELETE USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.places;
ALTER PUBLICATION supabase_realtime ADD TABLE public.short_reviews;
ALTER PUBLICATION supabase_realtime ADD TABLE public.candidate_items;
