-- Add Telegram phone verification support to bookings and verified_phones
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS verification_token text;

CREATE INDEX IF NOT EXISTS idx_bookings_verification_token
  ON public.bookings (verification_token)
  WHERE verification_token IS NOT NULL;

ALTER TABLE public.verified_phones
  ADD COLUMN IF NOT EXISTS telegram_chat_id text,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz DEFAULT now();
