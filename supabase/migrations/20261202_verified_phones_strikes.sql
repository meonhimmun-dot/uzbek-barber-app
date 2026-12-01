-- 3-Strike No-Show & Late Cancellation Reputation System on public.verified_phones
CREATE TABLE IF NOT EXISTS public.verified_phones (
  phone text PRIMARY KEY,
  strike_count integer NOT NULL DEFAULT 0,
  completed_count integer NOT NULL DEFAULT 0,
  is_blocked boolean NOT NULL DEFAULT false,
  blocked_until timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.verified_phones
  ADD COLUMN IF NOT EXISTS strike_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS completed_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_blocked boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS blocked_until timestamptz NULL;

ALTER TABLE public.verified_phones ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'verified_phones' AND policyname = 'Public read verified_phones'
  ) THEN
    CREATE POLICY "Public read verified_phones"
      ON public.verified_phones FOR SELECT
      TO authenticated, anon
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'verified_phones' AND policyname = 'Allow insert verified_phones'
  ) THEN
    CREATE POLICY "Allow insert verified_phones"
      ON public.verified_phones FOR INSERT
      TO authenticated, anon
      WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'verified_phones' AND policyname = 'Allow update verified_phones'
  ) THEN
    CREATE POLICY "Allow update verified_phones"
      ON public.verified_phones FOR UPDATE
      TO authenticated, anon
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;
