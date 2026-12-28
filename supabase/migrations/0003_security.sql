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
