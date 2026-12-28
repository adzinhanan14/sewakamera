# PRD Website Sewa Kamera

28 Des 2026 · @Anak Baik

## Ringkasan

Website ini dipakai satu toko rental untuk menyewakan kamera, lensa, lighting, dan aksesori per hari. Penyewa memilih tanggal, melihat unit yang benar-benar kosong, lalu booking. Admin mengurus pesanan dari pembayaran sampai alat kembali.

Nilai utama project ini untuk portofolio adalah **stok yang tidak bisa tersewa dobel**. Aturannya dijaga di database, jadi tetap aman saat dua orang booking bersamaan.

### Tujuan

1. Penyewa baru bisa menyelesaikan booking dalam waktu kurang dari 3 menit.
2. Satu unit tidak pernah punya dua pesanan aktif di tanggal yang sama.
3. Admin bisa memproses satu pesanan sampai selesai tanpa membuka database.
4. Perekrut bisa mencoba kedua peran lewat akun demo.

### Pengguna

| Peran | Kebutuhan |
| --- | --- |
| Pengunjung | Melihat katalog, harga, dan ketersediaan tanpa login |
| Penyewa | Booking beberapa alat, membayar, dan memantau pesanan |
| Admin | Mengelola alat, unit, pesanan, dan denda |

### Ruang lingkup

**Masuk versi 1:** katalog, cek tanggal, keranjang, booking, pembayaran simulasi, dashboard admin, denda.

**Tidak masuk versi 1:** pembayaran sungguhan, unggah KTP, chat, ulasan, promo, banyak cabang, pengiriman alat, dan aplikasi mobile.

Identitas penyewa diperiksa langsung saat alat diambil, sehingga website tidak menyimpan foto KTP.

## Fitur dan kriteria selesai

### Penyewa

| Kode | Fitur | Selesai jika |
| --- | --- | --- |
| P1 | Daftar dan login | Bisa daftar dengan email dan password, login, logout, dan reset password |
| P2 | Katalog | Bisa dicari menurut nama atau merek, difilter kategori, dan diurutkan harga |
| P3 | Pilih tanggal | Tanggal cukup dipilih sekali, lalu berlaku di katalog, detail, dan keranjang |
| P4 | Ketersediaan | Setiap alat menampilkan jumlah unit kosong untuk tanggal terpilih |
| P5 | Detail alat | Menampilkan foto, spesifikasi, harga per hari, deposit, dan estimasi total |
| P6 | Keranjang | Bisa berisi beberapa alat, jumlahnya bisa diubah, dan isinya bertahan setelah halaman dimuat ulang |
| P7 | Checkout | Pesanan dibuat dengan harga dari database; bila stok baru saja habis, muncul pesan yang jelas |
| P8 | Bayar (simulasi) | Tombol diberi label “Simulasi pembayaran” dan mengubah status menjadi paid |
| P9 | Pesanan saya | Menampilkan status, rincian, sisa waktu bayar, dan tombol batal bila masih diizinkan |

### Admin

| Kode | Fitur | Selesai jika |
| --- | --- | --- |
| A1 | Ringkasan | Menampilkan pengambilan hari ini, pengembalian hari ini, pesanan telat, dan pendapatan bulan ini |
| A2 | Kelola alat | Bisa tambah, ubah, nonaktifkan alat, dan unggah foto |
| A3 | Kelola unit | Bisa mencatat nomor seri, kondisi, dan status servis setiap unit |
| A4 | Proses pesanan | Bisa menyetujui, mencatat serah terima, dan membatalkan |
| A5 | Pengembalian | Denda telat dihitung otomatis; biaya kerusakan dan catatan diisi admin |
| A6 | Kalender sewa | Baris berisi unit, kolom berisi tanggal, dan blok pesanan bisa diklik |

## Aturan bisnis

- **Lama sewa:** selisih tanggal kembali dan tanggal ambil, minimal 1 hari. Ambil tanggal 10 dan kembali tanggal 12 dihitung 2 hari.
- **Unit terkunci** sejak tanggal ambil sampai tanggal kembali, termasuk kedua tanggal itu. Unit baru bisa diambil penyewa lain mulai besoknya, supaya sempat dicek.
- **Durasi maksimal** 30 hari, dan tanggal ambil tidak boleh sudah lewat. Semua tanggal memakai zona waktu Asia/Jakarta.
- **Batas bayar** 2 jam. Setelah itu pesanan kedaluwarsa dan unit dilepas.
- **Harga dan deposit disalin** ke pesanan saat booking, sehingga perubahan harga tidak mengubah pesanan lama.
- **Pembatalan** oleh penyewa hanya sebelum disetujui admin. Admin bisa membatalkan sebelum alat diserahkan.
- **Denda telat** = jumlah hari telat × total tarif harian semua alat di pesanan.
- **Unit servis** tidak ditawarkan untuk booking baru. Pesanan yang sudah ada tetap harus ditangani admin.
- **Alat telat kembali** bisa mengganggu pesanan berikutnya. Versi 1 hanya menampilkan peringatan ke admin; penggantian unit belum otomatis.

## Alur pesanan

*Diagram: Pesanan bergerak lima langkah sampai alat kembali (alur status pesanan)*

pending · menunggu bayar\
paid · sudah dibayar\
confirmed · disetujui admin\
ongoing · alat dibawa\
completed · alat kembali\
expired · lewat 2 jam\
cancelled · dibatalkan penyewa atau admin

Unit terkunci sejak pending dan dilepas otomatis saat pesanan masuk completed, cancelled, atau expired. Dari confirmed, hanya admin yang bisa membatalkan.

### Langkah penyewa

1. Pilih tanggal ambil dan kembali di beranda atau katalog.
2. Pilih alat yang tersedia dan masukkan ke keranjang.
3. Login atau daftar bila belum punya akun; isi keranjang tetap tersimpan.
4. Periksa rincian, lalu buat pesanan.
5. Tekan simulasi pembayaran dan tunggu persetujuan admin.
6. Ambil alat di toko sambil menunjukkan identitas.

## Halaman

| Alamat | Isi | Akses |
| --- | --- | --- |
| `/` | Pemilih tanggal, kategori, alat pilihan, cara sewa | Publik |
| `/katalog` | Pencarian, filter, daftar alat dan ketersediaan | Publik |
| `/alat/:slug` | Galeri, spesifikasi, harga, tombol tambah | Publik |
| `/keranjang` | Alat, tanggal, jumlah, estimasi total | Publik |
| `/checkout` | Rincian akhir, catatan, buat pesanan | Penyewa |
| `/pesanan` | Daftar pesanan sendiri | Penyewa |
| `/pesanan/:id` | Status, rincian, bayar, batal | Penyewa |
| `/profil` | Nama dan nomor HP | Penyewa |
| `/masuk`, `/daftar`, `/reset-password` | Autentikasi | Publik |
| `/admin` | Ringkasan hari ini | Admin |
| `/admin/alat`, `/admin/alat/:id` | Daftar alat, form, foto, unit | Admin |
| `/admin/pesanan`, `/admin/pesanan/:id` | Daftar, filter status, proses pesanan | Admin |
| `/admin/kalender` | Jadwal per unit | Admin |
| `*` | Halaman tidak ditemukan | Publik |

## Framework dan arsitektur

Aplikasi berupa SPA React yang berbicara langsung ke Supabase, tanpa server terpisah. Pembacaan data dibatasi Row Level Security (RLS). Semua perubahan pesanan lewat fungsi database, sehingga harga, stok, dan status tidak bisa diatur dari browser.

| Bagian | Pilihan | Versi stabil per 28 Des 2026 |
| --- | --- | --- |
| UI | React + TypeScript | React 19.3 |
| Build | Vite, butuh Node 20.19+ atau 22.12+ | 8.4 |
| Routing | React Router | 8.5 |
| Styling | Tailwind CSS lewat `@tailwindcss/vite` | 4.3 |
| Data server | TanStack Query | 5.109 |
| Form dan validasi | React Hook Form + Zod | 7.94 dan 4.6 |
| Tanggal | date-fns + React DayPicker | 4.4 dan 10.0 |
| Ikon | Lucide React | 1.96 |
| Backend | Supabase: PostgreSQL, Auth, Storage | supabase-js 2.121 |
| Pengujian | Vitest + Playwright | 5.1 dan 1.66 |
| Hosting | Vercel | — |

Versi TypeScript mengikuti template resmi Vite. Keranjang dan tanggal cukup memakai React Context + localStorage, tanpa pustaka state tambahan.

### Struktur folder

```text
sewa-kamera/
├─ docs/PRD.md
├─ supabase/
│  ├─ migrations/
│  │  ├─ 0001_tables.sql
│  │  ├─ 0002_functions.sql
│  │  ├─ 0003_security.sql
│  │  └─ 0004_cron.sql
│  └─ seed.sql
├─ src/
│  ├─ app/            router, provider, layout, penjaga akses
│  ├─ components/ui/  tombol, input, dialog, badge, skeleton
│  ├─ features/
│  │  ├─ auth/
│  │  ├─ catalog/
│  │  ├─ cart/
│  │  ├─ bookings/
│  │  └─ admin/
│  ├─ lib/            supabase, format rupiah, tanggal, pesan error
│  ├─ types/database.ts
│  └─ styles.css
├─ tests/e2e/
├─ .env.example
└─ vercel.json
```

Setiap folder fitur berisi halaman, komponen, dan hook datanya sendiri.

### Variabel lingkungan

```text
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Kedua nilai ini memang terlihat di browser. **Secret key atau service role key tidak boleh masuk ke kode frontend maupun GitHub.**

### Vercel

Aturan ini membuat halaman seperti `/katalog` tetap terbuka saat dimuat ulang:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

## Skema database

*Diagram: Setiap item pesanan mengunci satu unit fisik (relasi 7 tabel)*

profiles · penyewa dan admin\
bookings · tanggal, status, total\
booking\_items · unit + periode kunci\
categories · jenis alat\
products · model, harga, deposit\
units · barang fisik, no. seri\
product\_images · foto alat\
Panah = satu ke banyak

Satu alat (`products`) bisa punya banyak unit fisik (`units`). Pesanan mengunci unit tertentu, bukan hanya mengurangi angka stok. `booking_items` juga menyimpan `product_id`, nama, harga, dan deposit saat booking.

| Tabel | Kolom penting | Siapa yang bisa membaca |
| --- | --- | --- |
| `profiles` | nama, HP, peran | Pemilik dan admin |
| `categories` | nama, slug | Semua orang |
| `products` | nama, merek, spesifikasi, harga harian, deposit | Semua orang bila aktif |
| `product_images` | lokasi file, teks alternatif, urutan | Semua orang |
| `units` | nomor seri, status, kondisi | Admin |
| `bookings` | kode, tanggal, status, total, denda | Pemilik dan admin |
| `booking_items` | unit, salinan harga, periode terkunci | Pemilik dan admin |

### Fungsi yang dipanggil aplikasi

| Fungsi | Dipakai oleh | Hasil |
| --- | --- | --- |
| `get_availability(p_start, p_end)` | Semua orang | Jumlah unit kosong per alat |
| `create_booking(p_start, p_end, p_items, p_note)` | Penyewa | Membuat pesanan dan mengunci unit |
| `simulate_payment(p_booking)` | Penyewa | pending menjadi paid |
| `cancel_booking(p_booking)` | Penyewa, admin | Membatalkan bila masih diizinkan |
| `advance_booking(p_booking)` | Admin | paid → confirmed → ongoing |
| `complete_booking(p_booking, p_damage_fee, p_note)` | Admin | Menutup pesanan dan menghitung denda |

### SQL 1: tabel

Jalankan keempat berkas berurutan di project Supabase baru. Kunci anti-booking dobel ada pada constraint `no_double_booking`.

```sql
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
```

### SQL 2: fungsi dan trigger

```sql
-- Profil dibuat otomatis saat pengguna mendaftar
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''),
          new.raw_user_meta_data ->> 'phone');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Unit dilepas begitu pesanan selesai, batal, atau kedaluwarsa
create function public.sync_item_blocking() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status in ('completed', 'cancelled', 'expired') then
    update public.booking_items set is_blocking = false where booking_id = new.id;
  end if;
  return new;
end $$;
create trigger on_booking_status after update of status on public.bookings
  for each row execute function public.sync_item_blocking();

create function public.expire_stale_bookings() returns void
language sql security definer set search_path = '' as $$
  update public.bookings set status = 'expired'
  where status = 'pending' and expires_at < now();
$$;

-- Jumlah unit kosong per produk, tanpa membuka data penyewa lain
create function public.get_availability(p_start date, p_end date)
returns table (product_id bigint, available integer)
language sql stable security definer set search_path = '' as $$
  select p.id, count(u.id)::integer
  from public.products p
  left join public.units u on u.product_id = p.id and u.status = 'available'
    and not exists (
      select 1 from public.booking_items bi
      where bi.unit_id = u.id and bi.is_blocking
        and bi.period && daterange(p_start, p_end, '[]')
    )
  where p.is_active
  group by p.id;
$$;

-- p_items: [{"product_id": 1, "qty": 2}]
create function public.create_booking(
  p_start date, p_end date, p_items jsonb, p_note text default ''
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
  v_days integer := greatest(p_end - p_start, 1);
  v_booking uuid;
  v_product public.products;
  v_item record;
  v_count integer;
begin
  if v_user is null then raise exception 'LOGIN_REQUIRED'; end if;
  if p_start is null or p_end is null or p_start < v_today
     or p_end < p_start or p_end - p_start > 30 then
    raise exception 'INVALID_DATES';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;

  perform public.expire_stale_bookings();

  insert into public.bookings (user_id, start_date, end_date, days, customer_note)
  values (v_user, p_start, p_end, v_days, left(coalesce(p_note, ''), 500))
  returning id into v_booking;

  for v_item in
    select (i ->> 'product_id')::bigint as product_id, sum((i ->> 'qty')::integer) as qty,
           min((i ->> 'qty')::integer) as min_qty
    from jsonb_array_elements(p_items) i group by 1 order by 1
  loop
    if v_item.min_qty is null or v_item.min_qty < 1 then
      raise exception 'INVALID_QTY';
    end if;

    -- Kunci produk supaya booking bersamaan diproses bergantian
    select * into v_product from public.products
    where id = v_item.product_id and is_active for update;
    if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;

    insert into public.booking_items
      (booking_id, product_id, unit_id, product_name, daily_price, deposit, period)
    select v_booking, v_product.id, u.id, v_product.name,
           v_product.daily_price, v_product.deposit, daterange(p_start, p_end, '[]')
    from public.units u
    where u.product_id = v_product.id and u.status = 'available'
      and not exists (
        select 1 from public.booking_items bi
        where bi.unit_id = u.id and bi.is_blocking
          and bi.period && daterange(p_start, p_end, '[]')
      )
    order by u.id limit v_item.qty;

    get diagnostics v_count = row_count;
    if v_count < v_item.qty then raise exception 'NOT_AVAILABLE'; end if;
  end loop;

  update public.bookings b
  set subtotal = t.price * v_days, deposit_total = t.deposit
  from (select sum(daily_price) as price, sum(deposit) as deposit
        from public.booking_items where booking_id = v_booking) t
  where b.id = v_booking;

  return v_booking;
end $$;

create function public.simulate_payment(p_booking uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set status = 'paid', paid_at = now()
  where id = p_booking and user_id = auth.uid()
    and status = 'pending' and expires_at > now();
  if not found then raise exception 'PAYMENT_NOT_ALLOWED'; end if;
end $$;

create function public.cancel_booking(p_booking uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set status = 'cancelled'
  where id = p_booking and (
    (user_id = auth.uid() and status in ('pending', 'paid'))
    or (public.is_admin() and status in ('pending', 'paid', 'confirmed'))
  );
  if not found then raise exception 'CANCEL_NOT_ALLOWED'; end if;
end $$;

-- Admin: paid -> confirmed -> ongoing
create function public.advance_booking(p_booking uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'ADMIN_ONLY'; end if;
  update public.bookings set
    status = case status when 'paid' then 'confirmed'::public.booking_status
                         else 'ongoing'::public.booking_status end,
    picked_up_at = case when status = 'confirmed' then now() else picked_up_at end
  where id = p_booking and status in ('paid', 'confirmed');
  if not found then raise exception 'INVALID_STATUS'; end if;
end $$;

-- Admin: ongoing -> completed, denda = hari telat x tarif harian semua alat
create function public.complete_booking(
  p_booking uuid, p_damage_fee bigint default 0, p_note text default ''
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'ADMIN_ONLY'; end if;
  update public.bookings b set
    status = 'completed', returned_at = now(),
    damage_fee = coalesce(p_damage_fee, 0), admin_note = coalesce(p_note, ''),
    late_fee = greatest((now() at time zone 'Asia/Jakarta')::date - b.end_date, 0)
      * (select sum(daily_price) from public.booking_items where booking_id = b.id)
  where b.id = p_booking and b.status = 'ongoing';
  if not found then raise exception 'INVALID_STATUS'; end if;
end $$;
```

### SQL 3: hak akses

Hak akses ditulis eksplisit karena tabel baru di project Supabase baru [tidak otomatis terbuka ke Data API](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically).

```sql
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.units enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_items enable row level security;

-- Mulai dari nol, lalu buka hanya yang perlu
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant select on public.categories, public.products, public.product_images
  to anon, authenticated;
grant insert, update, delete
  on public.categories, public.products, public.product_images to authenticated;
grant select, insert, update, delete on public.units to authenticated;
grant select on public.profiles, public.bookings, public.booking_items to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

grant execute on function public.is_admin(), public.get_availability(date, date)
  to anon, authenticated;
grant execute on function
  public.create_booking(date, date, jsonb, text), public.simulate_payment(uuid),
  public.cancel_booking(uuid), public.advance_booking(uuid),
  public.complete_booking(uuid, bigint, text) to authenticated;

create policy "profil sendiri atau admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "ubah profil sendiri" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "kategori publik" on public.categories for select to anon, authenticated
  using (true);
create policy "admin kelola kategori" on public.categories for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "produk aktif publik" on public.products for select to anon, authenticated
  using (is_active or (select public.is_admin()));
create policy "admin kelola produk" on public.products for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "foto publik" on public.product_images for select to anon, authenticated
  using (true);
create policy "admin kelola foto" on public.product_images for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admin kelola unit" on public.units for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "pesanan sendiri atau admin" on public.bookings for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "item pesanan sendiri atau admin" on public.booking_items
  for select to authenticated
  using (exists (select 1 from public.bookings b where b.id = booking_id
    and (b.user_id = (select auth.uid()) or (select public.is_admin()))));

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true);
create policy "admin lihat file foto" on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "admin unggah foto" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "admin ubah foto" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "admin hapus foto" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
```

### SQL 4: pesanan kedaluwarsa

Tugas ini berjalan setiap 5 menit, jadi unit bisa terlambat dilepas paling lama sekitar 5 menit.

```sql
create extension if not exists pg_cron;
select cron.schedule('expire-bookings', '*/5 * * * *',
  'select public.expire_stale_bookings()');
```

### Menjadikan akun sebagai admin

Daftar dulu lewat website, lalu jalankan ini di SQL Editor Supabase dengan email akunmu:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'EMAIL_ADMIN');
```

SQL 1–3 sudah diuji di PostgreSQL 16 lokal dengan tiruan Auth dan Storage Supabase. Pada 12 booking bersamaan untuk 2 unit, tepat 2 yang berhasil. SQL 4 belum diuji karena membutuhkan `pg_cron` di Supabase.

## Desain

Arah visualnya terinspirasi label alat di rak rental: bersih, tegas, dan foto alat menjadi pusat perhatian. Ciri khasnya adalah **bar tanggal** yang selalu terlihat di katalog. Begitu tanggal diganti, ketersediaan semua alat ikut berubah.

| Elemen | Nilai |
| --- | --- |
| Latar | `#F6F7F8` |
| Permukaan | `#FFFFFF` |
| Teks utama | `#14181B` |
| Teks sekunder | `#566069` |
| Aksi utama | `#FFC21A` dengan teks `#14181B` |
| Tersedia | `#1B7A4B` |
| Habis atau telat | `#B3261E` |
| Huruf | Archivo; angka harga memakai tabular numbers |
| Sudut | 6 px untuk tombol dan input, 10 px untuk panel |
| Gerak | 150–200 ms, mati saat `prefers-reduced-motion` aktif |

- Kuning hanya untuk aksi utama, bukan hiasan.
- Status selalu memakai teks, tidak hanya warna.
- Setiap daftar punya tampilan memuat, kosong, dan gagal.
- Di HP, filter dibuka sebagai panel bawah dan tabel admin menjadi daftar.
- Pakai foto milik sendiri atau foto berlisensi bebas.

## Kebutuhan nonfungsional

- **Keamanan:** RLS aktif di semua tabel, dan peran admin tidak bisa diubah dari browser.
- **Aksesibilitas:** semua fitur bisa dipakai dengan keyboard, label form jelas, dan kontras memenuhi WCAG AA.
- **Performa:** target LCP di bawah 2,5 detik pada halaman katalog; foto dikompres dan dimuat bertahap.
- **Responsif:** nyaman mulai lebar 360 px.
- **Format:** harga memakai rupiah tanpa desimal dan tanggal memakai bahasa Indonesia.

### Pesan error

| Kode dari database | Pesan ke pengguna |
| --- | --- |
| `NOT_AVAILABLE` | Alat ini baru saja habis untuk tanggal tersebut. Ubah tanggal atau jumlahnya. |
| `INVALID_DATES` | Tanggal tidak valid. Pilih mulai hari ini, maksimal 30 hari. |
| `INVALID_QTY` | Jumlah alat minimal 1. |
| `EMPTY_CART` | Keranjang masih kosong. |
| `PRODUCT_NOT_FOUND` | Alat ini sudah tidak disewakan. Hapus dari keranjang untuk melanjutkan. |
| `LOGIN_REQUIRED` | Masuk dulu untuk membuat pesanan. |
| `PAYMENT_NOT_ALLOWED` | Batas bayar sudah lewat atau pesanan sudah diproses. |
| `CANCEL_NOT_ALLOWED` | Pesanan ini sudah tidak bisa dibatalkan. |
| `INVALID_STATUS` | Status pesanan sudah berubah. Muat ulang halaman. |
| `ADMIN_ONLY` | Kamu tidak punya akses untuk tindakan ini. |

## Pengujian wajib

- [ ] Dua orang booking unit terakhir bersamaan: satu berhasil, satu mendapat pesan stok habis
- [ ] Sewa tanggal 10–12 menolak booking tanggal 12, tetapi menerima tanggal 13
- [ ] Penyewa A tidak bisa membuka pesanan penyewa B
- [ ] Penyewa tidak bisa mengubah perannya menjadi admin
- [ ] Harga yang diubah di browser tidak memengaruhi total pesanan
- [ ] Pesanan yang dibatalkan melepas unitnya
- [ ] Alur lengkap berjalan dari booking sampai alat kembali
- [ ] Denda telat 2 hari sesuai rumus

## Tahap pengerjaan

Selesaikan dan coba satu tahap sebelum lanjut ke tahap berikutnya.

1. **Fondasi:** project, tema, routing, dan komponen dasar.
2. **Database dan akun:** migrasi, data contoh, login, dan penjaga akses.
3. **Katalog:** pilih tanggal, pencarian, ketersediaan, dan detail alat.
4. **Booking:** keranjang, checkout, simulasi bayar, dan pesanan saya.
5. **Admin:** ringkasan, alat, unit, pesanan, dan kalender.
6. **Rilis:** pengujian, perapian, akun demo, README, dan hosting.

### Bahan portofolio

- Tautan website, kode GitHub, dan akun demo untuk kedua peran.
- Diagram status dan relasi tabel dari dokumen ini.
- Video singkat dua browser yang berebut unit terakhir.
- Cerita singkat: masalah, keputusan teknis, dan hasil pengujian.

Akun demo admin sebaiknya memakai data contoh yang mudah diisi ulang, karena pengunjung bisa mengubahnya. Project Supabase gratis juga [dijeda bila aktivitas database terlalu sedikit selama seminggu](https://supabase.com/kb/faqs/platform/free-project-pausing), jadi cek website sebelum mengirim lamaran.

## Prompt siap tempel

Unduh dokumen ini sebagai Markdown, lalu simpan di folder project sebagai `docs/PRD.md`. Kirim prompt utama dulu, kemudian prompt tahap 1 sampai 6 satu per satu. Bila AI-mu tidak bisa membaca berkas project, lampirkan dokumennya bersama prompt utama.

### Prompt utama

```text
Kamu adalah senior fullstack developer. Bantu saya membangun website sewa kamera untuk portofolio.

Baca docs/PRD.md sampai selesai sebelum menulis kode. PRD itu adalah acuan utama untuk fitur, aturan bisnis, halaman, database, dan desain.

Stack: React + TypeScript + Vite, React Router, Tailwind CSS lewat @tailwindcss/vite, TanStack Query, React Hook Form + Zod, date-fns, React DayPicker, Lucide React, Supabase, Vitest, Playwright. Hosting di Vercel.

Aturan kerja:
1. Kerjakan hanya tahap yang saya minta. Jangan menambah fitur di luar PRD.
2. Salin SQL dari PRD persis ke supabase/migrations. Bila menemukan masalah, jelaskan dulu sebelum mengubahnya.
3. Semua perubahan pesanan harus lewat fungsi database di PRD. Jangan insert atau update tabel bookings dan booking_items dari browser.
4. Harga dan stok selalu berasal dari database. Total di keranjang hanya estimasi.
5. Jangan pernah memakai secret key atau service role key di frontend. Rahasia hanya di .env.local dan tidak masuk Git.
6. Simpan tanggal sewa sebagai teks YYYY-MM-DD. Jangan memakai toISOString() untuk tanggal sewa karena harinya bisa bergeser.
7. Semua teks antarmuka memakai bahasa Indonesia yang singkat dan jelas. Format harga: Rp150.000.
8. Setiap halaman data punya tampilan memuat, kosong, dan gagal.
9. Tampilan harus nyaman di lebar 360 px dan bisa dipakai dengan keyboard.
10. Ikuti token desain di PRD. Jangan memakai gradasi, efek kaca, emoji sebagai ikon, atau testimoni dan statistik palsu.
11. Di akhir tahap, jalankan build, pemeriksaan tipe, dan tes yang ada. Perbaiki error, lalu laporkan apa yang dibuat, cara mencobanya, dan apa yang belum teruji.

Sekarang jangan menulis kode dulu. Rangkum pemahamanmu dalam maksimal 10 poin, sebutkan hal yang bertentangan atau kurang jelas di PRD, lalu tunggu saya mengirim tahap 1.
```

### Tahap 1: fondasi

```text
Kerjakan Tahap 1: Fondasi sesuai docs/PRD.md.

- Buat project Vite dengan template React TypeScript di folder ini tanpa menghapus docs/.
- Pasang pustaka di PRD dan atur Tailwind lewat @tailwindcss/vite.
- Buat struktur folder, token desain, dan huruf Archivo.
- Buat komponen dasar: Button, Input, Select, Textarea, Dialog, Badge status, Skeleton, EmptyState, ErrorState, Toast.
- Buat layout publik, layout admin, dan semua rute di PRD dengan halaman sementara, termasuk halaman tidak ditemukan.
- Buat fungsi formatRupiah, formatTanggal, dan hitungHariSewa beserta unit test.
- Tambahkan .env.example, .gitignore, dan vercel.json.

Selesai jika build lolos, semua rute terbuka, dan hitungHariSewa memberi 2 untuk tanggal 10-12 serta 1 untuk ambil dan kembali di hari yang sama.
```

### Tahap 2: database dan akun

```text
Kerjakan Tahap 2: Database dan akun sesuai docs/PRD.md.

- Salin SQL 1-4 dari PRD ke 0001_tables.sql, 0002_functions.sql, 0003_security.sql, dan 0004_cron.sql.
- Buat supabase/seed.sql: 4 kategori, 12 alat, dan 1-3 unit per alat. Gunakan nomor seri contoh yang jelas bukan asli.
- Beri saya langkah menjalankan migrasi dan seed di Supabase. Jangan menjalankannya ke database saya tanpa persetujuan.
- Buat klien Supabase dan tipe database.
- Buat daftar, masuk, keluar, reset password, dan halaman profil. Kirim full_name dan phone sebagai metadata saat daftar.
- Buat penjaga rute untuk penyewa dan admin. Setelah masuk, kembalikan pengguna ke halaman yang tadi dituju.
- Buat satu tempat untuk mengubah kode error database menjadi pesan di PRD.

Selesai jika penyewa tidak bisa membuka /admin, tidak bisa mengubah role, dan admin bisa masuk ke /admin.
```

### Tahap 3: katalog

```text
Kerjakan Tahap 3: Katalog sesuai fitur P2-P5 di docs/PRD.md.

- Buat pemilih rentang tanggal dengan batas hari ini dan maksimal 30 hari. Simpan pilihannya di Context dan localStorage, serta di parameter URL katalog.
- Buat beranda: pemilih tanggal sebagai fokus utama, kategori, alat pilihan, dan cara sewa.
- Buat katalog dengan pencarian, filter kategori, dan urutan harga. Filter tersimpan di URL.
- Panggil get_availability sekali untuk satu rentang tanggal, lalu pakai hasilnya untuk semua alat.
- Bar tanggal selalu terlihat di katalog. Bila tanggal belum dipilih, tampilkan ajakan memilih tanggal, bukan angka stok.
- Buat detail alat dengan galeri, spesifikasi, harga, deposit, ketersediaan, dan estimasi total.

Selesai jika mengganti tanggal langsung memperbarui ketersediaan, dan URL katalog yang dibagikan membuka filter serta tanggal yang sama.
```

### Tahap 4: booking

```text
Kerjakan Tahap 4: Booking sesuai fitur P6-P9 di docs/PRD.md.

- Buat keranjang yang bertahan setelah halaman dimuat ulang. Satu keranjang memakai satu rentang tanggal.
- Bila tanggal diganti, periksa ulang stok dan tandai alat yang tidak cukup.
- Buat checkout yang memanggil create_booking. Kirim hanya tanggal, product_id, qty, dan catatan. Cegah klik ganda.
- Setelah berhasil, kosongkan keranjang dan buka detail pesanan. Bila gagal, isi keranjang tetap ada.
- Buat daftar pesanan dan detailnya: status, rincian, deposit, denda, dan hitung mundur batas bayar.
- Tombol "Simulasi pembayaran" memanggil simulate_payment. Jelaskan bahwa tidak ada uang yang dipindahkan.
- Tombol batal memanggil cancel_booking setelah konfirmasi, dan hanya muncul saat diizinkan.

Selesai jika dua browser yang berebut unit terakhir menghasilkan satu pesanan berhasil dan satu pesan stok habis.
```

### Tahap 5: admin

```text
Kerjakan Tahap 5: Admin sesuai fitur A1-A6 di docs/PRD.md.

- Ringkasan: pengambilan hari ini, pengembalian hari ini, pesanan telat, dan pendapatan bulan ini. Pendapatan = subtotal + denda telat + biaya kerusakan dari pesanan completed berdasarkan returned_at. Deposit tidak dihitung.
- Alat: tambah, ubah, nonaktifkan, dan unggah foto ke bucket product-images. Batasi ke JPG, PNG, WebP maksimal 2 MB, dan wajibkan teks alternatif.
- Unit: nomor seri, kondisi, dan status available, maintenance, atau retired. Beri peringatan bila unit masih punya pesanan aktif.
- Pesanan: filter status, cari kode, dan tombol tindakan sesuai status lewat advance_booking atau cancel_booking.
- Pengembalian: tampilkan perkiraan denda telat, isi biaya kerusakan dan catatan, lalu panggil complete_booking.
- Kalender: baris berisi unit, kolom berisi 14 hari, dan blok pesanan bisa diklik. Tandai pesanan telat dan pesanan berikutnya yang terdampak.

Selesai jika satu pesanan bisa diproses dari paid sampai completed dan unitnya kembali tersedia.
```

### Tahap 6: rilis

```text
Kerjakan Tahap 6: Rilis sesuai docs/PRD.md.

- Buat tes Playwright untuk alur booking lengkap dan kedua peran. Jalankan ke project Supabase khusus tes, bukan data utama.
- Uji semua butir di bagian "Pengujian wajib". Laporkan hasil sebenarnya; jangan menandai lolos bila belum dijalankan.
- Periksa keamanan: RLS, akses antarakun, kunci rahasia di kode, dan perubahan peran.
- Periksa tampilan di lebar 360, 768, dan 1440 px, navigasi keyboard, kontras, serta prefers-reduced-motion.
- Kompres foto, pecah kode halaman admin, dan tambahkan judul serta deskripsi halaman.
- Tulis README: masalah, fitur, tangkapan layar, stack, cara menjalankan, diagram database, dan penjelasan pencegahan booking dobel.
- Beri saya langkah hosting di Vercel, termasuk variabel lingkungan dan alamat redirect Supabase Auth. Jangan melakukan deploy sebelum saya setuju.

Selesai jika build dan semua tes lolos, serta README cukup untuk menjalankan project dari nol.
```
