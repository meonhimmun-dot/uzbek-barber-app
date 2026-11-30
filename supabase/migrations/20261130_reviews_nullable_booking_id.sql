-- Make booking_id and customer_id nullable on public.reviews so customers and guests
-- can post shop reviews without requiring a linked booking_id.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'reviews'
      AND column_name = 'booking_id'
  ) THEN
    ALTER TABLE public.reviews ALTER COLUMN booking_id DROP NOT NULL;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'reviews'
      AND column_name = 'customer_id'
  ) THEN
    ALTER TABLE public.reviews ALTER COLUMN customer_id DROP NOT NULL;
  END IF;
END $$;

ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS customer_name text;

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'reviews' AND policyname = 'Public read reviews'
  ) THEN
    CREATE POLICY "Public read reviews"
      ON public.reviews FOR SELECT
      TO authenticated, anon
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'reviews' AND policyname = 'Anyone can insert reviews'
  ) THEN
    CREATE POLICY "Anyone can insert reviews"
      ON public.reviews FOR INSERT
      TO authenticated, anon
      WITH CHECK (rating >= 1 AND rating <= 5);
  END IF;
END $$;
