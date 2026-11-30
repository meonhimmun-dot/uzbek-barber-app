-- Add individual weekly days_off and daily break hours to public.barbers
ALTER TABLE public.barbers
  ADD COLUMN IF NOT EXISTS days_off integer[] DEFAULT '{}'::integer[],
  ADD COLUMN IF NOT EXISTS break_start text,
  ADD COLUMN IF NOT EXISTS break_end text;
