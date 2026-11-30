-- Ensure barbershops cover_image_url & gallery_urls exist and owners can update/manage shop-photos
ALTER TABLE public.barbershops
  ADD COLUMN IF NOT EXISTS cover_image_url text,
  ADD COLUMN IF NOT EXISTS gallery_urls text[] DEFAULT '{}'::text[];

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'barbershops' AND policyname = 'Owners can update own barbershop'
  ) THEN
    CREATE POLICY "Owners can update own barbershop"
      ON public.barbershops FOR UPDATE
      TO authenticated
      USING (auth.uid() = owner_id)
      WITH CHECK (auth.uid() = owner_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Authenticated update shop-photos'
  ) THEN
    CREATE POLICY "Authenticated update shop-photos"
      ON storage.objects FOR UPDATE
      TO authenticated
      USING (bucket_id = 'shop-photos')
      WITH CHECK (bucket_id = 'shop-photos');
  END IF;
END $$;
