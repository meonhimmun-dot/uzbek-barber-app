-- Safe idempotent RLS policies for public.profiles, public.bookings, and public.booking_services
-- Ensures logged-in users can upsert their own profile and both authenticated & anon (guest) users can create bookings.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_services ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  -- Profiles: allow authenticated users to insert & update their own profile row
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can insert own profile'
  ) THEN
    CREATE POLICY "Users can insert own profile"
      ON public.profiles FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can update own profile'
  ) THEN
    CREATE POLICY "Users can update own profile"
      ON public.profiles FOR UPDATE
      TO authenticated
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);
  END IF;

  -- Bookings: allow both authenticated and anon (guest) users to insert new bookings
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'bookings' AND policyname = 'Authenticated and anon can insert bookings'
  ) THEN
    CREATE POLICY "Authenticated and anon can insert bookings"
      ON public.bookings FOR INSERT
      TO authenticated, anon
      WITH CHECK (
        (auth.role() = 'anon' AND customer_id IS NULL)
        OR (auth.role() = 'authenticated' AND (customer_id IS NULL OR customer_id = auth.uid()))
      );
  END IF;

  -- Bookings: allow public read of busy slots so availability calculation works for guests and customers
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'bookings' AND policyname = 'Public read bookings for slot availability'
  ) THEN
    CREATE POLICY "Public read bookings for slot availability"
      ON public.bookings FOR SELECT
      TO authenticated, anon
      USING (true);
  END IF;

  -- Booking services: allow both authenticated and anon users to insert booking_services rows
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'booking_services' AND policyname = 'Authenticated and anon can insert booking_services'
  ) THEN
    CREATE POLICY "Authenticated and anon can insert booking_services"
      ON public.booking_services FOR INSERT
      TO authenticated, anon
      WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'booking_services' AND policyname = 'Public read booking_services'
  ) THEN
    CREATE POLICY "Public read booking_services"
      ON public.booking_services FOR SELECT
      TO authenticated, anon
      USING (true);
  END IF;
END $$;
