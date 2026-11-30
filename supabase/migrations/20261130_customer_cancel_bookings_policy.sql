-- Allow customers (authenticated) and guests (anon) to cancel upcoming bookings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'bookings' AND policyname = 'Customers and guests can cancel bookings'
  ) THEN
    CREATE POLICY "Customers and guests can cancel bookings"
      ON public.bookings FOR UPDATE
      TO authenticated, anon
      USING (
        (auth.role() = 'authenticated' AND (customer_id = auth.uid() OR customer_id IS NULL))
        OR (auth.role() = 'anon' AND customer_id IS NULL)
      )
      WITH CHECK (
        status = 'cancelled'
      );
  END IF;
END $$;
