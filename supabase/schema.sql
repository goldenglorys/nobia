-- ============================================================
-- NOBIA WAX — Supabase Schema
-- ============================================================

create extension if not exists "uuid-ossp";

-- ============================================================
-- SERVICES
-- ============================================================
create table if not exists services (
  id               uuid primary key default uuid_generate_v4(),
  name             text not null,
  description      text,
  category         text not null,         -- 'face' | 'body' | 'intimate' | 'packages'
  duration         text not null,
  duration_minutes int not null,
  price            numeric(8,2) not null,
  image_url        text,
  is_active        boolean default true,
  sort_order       int default 0,
  created_at       timestamptz default now()
);

-- ============================================================
-- POLICIES
-- ============================================================
create table if not exists policies (
  id         uuid primary key default uuid_generate_v4(),
  type       text not null,   -- 'cancellation' | 'rescheduling' | 'refunds' | 'general'
  title      text not null,
  body       text not null,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ============================================================
-- BOOKINGS
-- ============================================================
create table if not exists bookings (
  id               uuid primary key default uuid_generate_v4(),
  customer_name    text not null,
  customer_phone   text not null,
  customer_email   text not null,
  appointment_note text,
  appointment_at   timestamptz not null,
  service_ids      uuid[] not null,
  total_price      numeric(8,2) not null,
  deposit_amount   numeric(8,2) not null,
  deposit_paid     boolean default false,
  status           text default 'pending', -- 'pending' | 'confirmed' | 'cancelled' | 'completed'
  policy_accepted  boolean not null default false,
  created_at       timestamptz default now()
);

-- ============================================================
-- TIME SLOTS (availability management)
-- ============================================================
create table if not exists time_slots (
  id           uuid primary key default uuid_generate_v4(),
  slot_date    date not null,
  slot_time    time not null,
  is_available boolean default true,
  booking_id   uuid references bookings(id) on delete set null,
  created_at   timestamptz default now(),
  unique(slot_date, slot_time)
);

-- ============================================================
-- SEED — Services (with Unsplash category images)
-- ============================================================
insert into services (name, description, category, duration, duration_minutes, price, image_url, sort_order) values
  -- Face
  ('Eyebrow Shaping',   'Precisely sculpted arches tailored to your bone structure.',   'face', '20 mins', 20, 14.00, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80', 1),
  ('Upper Lip',         'Swift, clean removal for a smooth, defined lip line.',          'face', '10 mins', 10, 10.00, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80', 2),
  ('Chin',              'Clean and define the chin area with precision.',                'face', '10 mins', 10, 10.00, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80', 3),
  ('Sideburns',         'Soft removal to frame and balance your face.',                  'face', '15 mins', 15, 12.00, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80', 4),
  ('Full Face',         'Complete face wax — brows, lip, chin and cheeks.',             'face', '30 mins', 30, 28.00, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80', 5),

  -- Body
  ('Underarm',          'Fresh, smooth underarms — fast and thorough.',                  'body', '15 mins', 15, 14.00, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', 1),
  ('Half Leg',          'Smooth from knee to ankle — silky, lasting results.',           'body', '25 mins', 25, 22.00, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', 2),
  ('Full Leg',          'Complete leg smoothness from ankle to upper thigh.',            'body', '45 mins', 45, 38.00, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', 3),
  ('Half Arm',          'From wrist to elbow, smooth and refined.',                      'body', '20 mins', 20, 18.00, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', 4),
  ('Full Arm',          'Silky arms from wrist to shoulder.',                            'body', '30 mins', 30, 24.00, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', 5),
  ('Back',              'Full back wax for a completely smooth finish.',                  'body', '35 mins', 35, 30.00, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', 6),
  ('Chest',             'Clean and defined chest wax for a polished look.',              'body', '20 mins', 20, 20.00, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80', 7),

  -- Intimate
  ('Bikini Line',       'Tidy and shape the bikini area — clean and comfortable.',       'intimate', '20 mins', 20, 22.00, 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=400&q=80', 1),
  ('Brazilian',         'All hair removed from front, leaving a small strip if desired.','intimate', '30 mins', 30, 38.00, 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=400&q=80', 2),
  ('Hollywood',         'Complete hair removal from front to back — entirely bare.',     'intimate', '35 mins', 35, 45.00, 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=400&q=80', 3),

  -- Packages
  ('Brazilian + Underarm', 'Two essentials, one appointment. A smooth, confident pairing.', 'packages', '45 mins', 45, 48.00, 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=400&q=80', 1),
  ('Full Leg + Brazilian',  'Head-to-toe smoothness — legs and intimate area.',              'packages', '75 mins', 75, 68.00, 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=400&q=80', 2),
  ('Full Wax Package',      'Complete body treatment — legs, underarm, intimate and more.',  'packages', '90 mins', 90, 85.00, 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=400&q=80', 3);

-- ============================================================
-- SEED — Policies (updated cancellation content)
-- ============================================================
insert into policies (type, title, body, sort_order) values
  ('cancellation', 'Cancellation Policy',
   '24+ hours notice: Full refund of your reservation fee or reschedule at no charge.

Less than 24 hours notice: Reservation fee is non-refundable, but you may reschedule once within 30 days.

No-show: Reservation fee is forfeited. A new reservation fee will be required to book again.

Late arrivals: If you arrive more than 15 minutes late, we reserve the right to reschedule your appointment, and your reservation fee may be forfeited.',
   1),

  ('rescheduling', 'Rescheduling',
   'You may reschedule your appointment up to 24 hours in advance at no charge. Appointments cannot be moved to a date more than 30 days in the future. Rescheduling within 24 hours may incur an admin fee of €10.',
   2),

  ('refunds', 'Deposits & Refunds',
   'All deposits are non-refundable unless Nobia Wax cancels or modifies the appointment. Deposits are fully credited toward your service total on the day of your appointment.',
   3),

  ('general', 'General Policy',
   'Please arrive 5 minutes before your scheduled appointment. Late arrivals may result in a shortened service or rescheduling at our discretion. Nobia Wax reserves the right to refuse service. All treatments are performed by trained professionals only.',
   4);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table services   enable row level security;
alter table policies   enable row level security;
alter table bookings   enable row level security;
alter table time_slots enable row level security;

-- Public reads
create policy "Public read services"   on services   for select using (is_active = true);
create policy "Public read policies"   on policies   for select using (true);
create policy "Public read time_slots" on time_slots for select using (true);

-- Anyone can create a booking (anon guests via service role key in API)
create policy "Public insert bookings" on bookings for insert with check (true);

-- Authenticated (service role) can do everything
create policy "Service role all bookings"    on bookings    for all using (true) with check (true);
create policy "Service role all services"    on services    for all using (true) with check (true);
create policy "Service role all policies"    on policies    for all using (true) with check (true);
create policy "Service role all time_slots"  on time_slots  for all using (true) with check (true);
