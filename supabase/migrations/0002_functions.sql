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
