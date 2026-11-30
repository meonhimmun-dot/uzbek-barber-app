# BRONIM

**BRONIM** is an online barbershop booking marketplace and business management platform built for Uzbekistan (`Asia/Tashkent`, `UZS`, `+998`), with full `uz`, `ru`, and `en` localization.

## Features

- **Public Marketplace (`/`)**: Live barbershop discovery across Tashkent, Samarkand, Bukhara, Namangan, Andijan, and Fergana with search by shop or service name, average ratings, and transparent UZS pricing.
- **Shop Profile & Self-Service Booking (`/barbershops/[slug]`)**: Photo gallery, bilingual descriptions, 4-step booking wizard with real-time 30-minute availability calculation in `Asia/Tashkent`, and customer reviews.
- **Business Portal (`/biz`)**:
  - **Calendar (`/biz/calendar`)**: Booksy-style daily barber schedule grid with quick walk-in booking, time blocking, status updates, and double-booking conflict protection.
  - **Barbers (`/biz/barbers`)**: Team roster and 7-day working hours editor.
  - **Services (`/biz/services`)**: Bilingual (`uz`/`ru`) service menu with duration and UZS pricing.
  - **Shop Profile (`/biz/settings`)**: Shop details and Supabase Storage photo gallery manager.
- **Customer Portal (`/my-bookings`)**: View upcoming and past appointments.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
