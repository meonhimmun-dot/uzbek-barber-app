-- Track last automated reminder timestamp to prevent duplicate same-day alerts
ALTER TABLE public.barbershops
  ADD COLUMN IF NOT EXISTS last_reminder_sent_at timestamptz;
