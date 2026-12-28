create extension if not exists btree_gist with schema extensions;

create type public.user_role as enum ('customer', 'admin');
create type public.unit_status as enum ('available', 'maintenance', 'retired');
create type public.booking_status as enum (
  'pending', 'paid', 'confirmed', 'ongoing', 'completed', 'cancelled', 'expired'
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create table public.categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  slug text not null unique
);

create table public.products (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.categories (id),
  name text not null,
  slug text not null unique,
  brand text not null,
  description text not null default '',
  specs jsonb not null default '{}',
  daily_price integer not null check (daily_price > 0),
  deposit integer not null default 0 check (deposit >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.products (category_id);

create table public.product_images (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  path text not null,
  alt text not null,
  sort_order integer not null default 0
);
create index on public.product_images (product_id);

create table public.units (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products (id),
  serial_number text not null unique,
  status public.unit_status not null default 'available',
  condition_note text not null default ''
);
create index on public.units (product_id);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique
    default 'SK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  user_id uuid not null references public.profiles (id),
  start_date date not null,
  end_date date not null,
  days integer not null check (days > 0),
  status public.booking_status not null default 'pending',
  subtotal bigint not null default 0,
  deposit_total bigint not null default 0,
  late_fee bigint not null default 0,
  damage_fee bigint not null default 0 check (damage_fee >= 0),
  customer_note text not null default '',
  admin_note text not null default '',
  expires_at timestamptz not null default now() + interval '2 hours',
  paid_at timestamptz,
  picked_up_at timestamptz,
  returned_at timestamptz,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);
create index on public.bookings (user_id);
create index on public.bookings (status, start_date);

create table public.booking_items (
  id bigint generated always as identity primary key,
  booking_id uuid not null references public.bookings (id) on delete cascade,
  product_id bigint not null references public.products (id),
  unit_id bigint not null references public.units (id),
  product_name text not null,
  daily_price integer not null,
  deposit integer not null,
  period daterange not null,
  is_blocking boolean not null default true,
  constraint no_double_booking
    exclude using gist (unit_id with =, period with &&) where (is_blocking)
);
create index on public.booking_items (booking_id);
