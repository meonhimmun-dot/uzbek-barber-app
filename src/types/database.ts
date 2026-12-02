export type Locale = "uz" | "ru" | "en";

export type UserRole = "owner" | "customer";

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  preferred_lang?: Locale;
  created_at?: string;
  updated_at?: string;
}

export type UzbekistanCity =
  | "Tashkent"
  | "Tashkent Region"
  | "Samarkand"
  | "Bukhara"
  | "Namangan"
  | "Andijan"
  | "Fergana";

export const UZBEKISTAN_CITIES: UzbekistanCity[] = [
  "Tashkent",
  "Tashkent Region",
  "Samarkand",
  "Bukhara",
  "Namangan",
  "Andijan",
  "Fergana",
];

export type VerificationStatus = "pending" | "verified" | "rejected";

export type SubscriptionStatus = "trial" | "active" | "expired";

export interface Barbershop {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  city: string;
  district: string | null;
  address: string | null;
  phone: string | null;
  description_uz: string | null;
  description_ru: string | null;
  cover_image_url?: string | null;
  gallery_urls?: string[] | null;
  is_active?: boolean;
  is_approved?: boolean;
  verification_status?: VerificationStatus | null;
  subscription_status?: SubscriptionStatus | null;
  trial_ends_at?: string | null;
  subscription_expires_at?: string | null;
  social_or_map_link?: string | null;
  verification_proof_url?: string | null;
  telegram_chat_id?: string | null;
  last_reminder_sent_at?: string | null;
  rejection_reason?: string | null;
  rating?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface ReviewRecord {
  id: string;
  barbershop_id: string;
  booking_id?: string | null;
  customer_id?: string | null;
  customer_name?: string | null;
  reviewer_name?: string | null;
  rating: number;
  comment?: string | null;
  created_at?: string;
}

export type BarberLevel = "junior" | "senior" | "top";

export interface Barber {
  id: string;
  barbershop_id: string;
  name: string;
  level: BarberLevel;
  bio_uz: string | null;
  bio_ru: string | null;
  avatar_url?: string | null;
  is_active: boolean;
  days_off?: number[] | null;
  break_start?: string | null;
  break_end?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface BarberWorkingHour {
  id?: string;
  barber_id: string;
  day_of_week: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  start_time: string; // "HH:mm" or "HH:mm:ss"
  end_time: string; // "HH:mm" or "HH:mm:ss"
  is_day_off: boolean;
}

export interface Service {
  id: string;
  barbershop_id: string;
  name_uz: string;
  name_ru: string;
  duration_minutes: number;
  price_uzs: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export type BookingStatus =
  | "pending"
  | "pending_verification"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show"
  | "blocked";

export interface BookingServiceRecord {
  id?: string;
  booking_id: string;
  service_id: string;
  price_uzs?: number | null;
  duration_minutes?: number | null;
  service?: Service | null;
}

export interface VerifiedPhoneReputation {
  phone: string;
  strike_count: number;
  completed_count: number;
  is_blocked: boolean;
  blocked_until: string | null;
}

export interface BookingRecord {
  id: string;
  barbershop_id: string;
  barber_id?: string | null;
  service_id?: string | null;
  customer_id?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  starts_at?: string | null;
  start_time?: string | null;
  ends_at?: string | null;
  end_time?: string | null;
  price_uzs?: number | null;
  total_price_uzs?: number | null;
  notes?: string | null;
  verification_token?: string | null;
  status: string;
  booking_services?: BookingServiceRecord[];
  created_at?: string;
}
