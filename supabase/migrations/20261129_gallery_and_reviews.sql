-- Safe idempotent migration for Shop Photo Gallery & Customer Reviews
-- 1. Add gallery columns to barbershops
ALTER TABLE public.barbershops
  ADD COLUMN IF NOT EXISTS cover_image_url text,
  ADD COLUMN IF NOT EXISTS gallery_urls text[] DEFAULT '{}'::text[];

-- 2. Ensure public storage bucket "shop-photos" exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('shop-photos', 'shop-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage policies for shop-photos (idempotent via DO block)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read shop-photos'
  ) THEN
    CREATE POLICY "Public read shop-photos"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'shop-photos');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Authenticated upload shop-photos'
  ) THEN
    CREATE POLICY "Authenticated upload shop-photos"
      ON storage.objects FOR INSERT
      TO authenticated
      WITH CHECK (bucket_id = 'shop-photos');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Authenticated delete shop-photos'
  ) THEN
    CREATE POLICY "Authenticated delete shop-photos"
      ON storage.objects FOR DELETE
      TO authenticated
      USING (bucket_id = 'shop-photos');
  END IF;
END $$;

-- 3. Ensure reviews table exists with customer_name support
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  barbershop_id uuid NOT NULL REFERENCES public.barbershops(id) ON DELETE CASCADE,
  customer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS customer_name text,
  ADD COLUMN IF NOT EXISTS customer_id uuid,
  ADD COLUMN IF NOT EXISTS comment text;

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'reviews' AND policyname = 'Public read reviews'
  ) THEN
    CREATE POLICY "Public read reviews"
      ON public.reviews FOR SELECT
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'reviews' AND policyname = 'Anyone can insert reviews'
  ) THEN
    CREATE POLICY "Anyone can insert reviews"
      ON public.reviews FOR INSERT
      WITH CHECK (rating >= 1 AND rating <= 5);
  END IF;
END $$;
