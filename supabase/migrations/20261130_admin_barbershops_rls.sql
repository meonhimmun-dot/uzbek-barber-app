-- Allow Super Admin (meonhimmun@gmail.com) to read and update all barbershops
ALTER TABLE public.barbershops ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'barbershops' AND policyname = 'Super admin can read all barbershops'
  ) THEN
    CREATE POLICY "Super admin can read all barbershops"
      ON public.barbershops FOR SELECT
      TO authenticated
      USING (lower(coalesce(auth.jwt() ->> 'email', '')) = 'meonhimmun@gmail.com');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'barbershops' AND policyname = 'Super admin can update all barbershops'
  ) THEN
    CREATE POLICY "Super admin can update all barbershops"
      ON public.barbershops FOR UPDATE
      TO authenticated
      USING (lower(coalesce(auth.jwt() ->> 'email', '')) = 'meonhimmun@gmail.com')
      WITH CHECK (lower(coalesce(auth.jwt() ->> 'email', '')) = 'meonhimmun@gmail.com');
  END IF;
END $$;
