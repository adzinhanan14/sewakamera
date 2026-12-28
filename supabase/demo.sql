-- Mengisi ulang pesanan contoh untuk akun demo. Aman dijalankan berkali-kali:
-- hanya pesanan milik akun demo penyewa yang dihapus lalu dibuat lagi.
-- Buat dulu dua akun: penyewa@example.com dan admin@example.com.
do $$
declare
  v_user uuid := (select id from auth.users where email = 'penyewa@example.com');
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
  v_row record;
  v_booking uuid;
begin
  if v_user is null then raise exception 'Akun penyewa@example.com belum dibuat'; end if;
  update public.profiles set role = 'admin'
  where id = (select id from auth.users where email = 'admin@example.com');

  delete from public.bookings where user_id = v_user;

  for v_row in
    select * from (values
      -- mulai, selesai, status, nomor seri, denda telat, biaya kerusakan, catatan admin
      (-12, -10, 'completed', array['CONTOH-R5-01', 'CONTOH-804RC2-01'], 0, 0, ''),
      (-8, -6, 'completed', array['CONTOH-A7M4-01', 'CONTOH-2470GM-01'], 675000, 0, 'Terlambat 1 hari.'),
      (-4, -2, 'ongoing', array['CONTOH-R6M2-01'], 0, 0, ''),
      (-2, 0, 'ongoing', array['CONTOH-XT5-01', 'CONTOH-20G-01'], 0, 0, ''),
      (0, 2, 'confirmed', array['CONTOH-A7M4-02', 'CONTOH-HR672-01'], 0, 0, ''),
      (1, 3, 'paid', array['CONTOH-R6M2-01', 'CONTOH-70200L-01'], 0, 0, ''),
      (4, 7, 'confirmed', array['CONTOH-R5-02', 'CONTOH-SBOX-01', 'CONTOH-SBOX-02'], 0, 0, ''),
      (6, 8, 'paid', array['CONTOH-TE600-01', 'CONTOH-H6-01'], 0, 0, '')
    ) as t(s, e, status, serials, late_fee, damage_fee, note)
  loop
    insert into public.bookings (user_id, start_date, end_date, days, status, late_fee, damage_fee,
      admin_note, paid_at, picked_up_at, returned_at, created_at)
    values (v_user, v_today + v_row.s, v_today + v_row.e, greatest(v_row.e - v_row.s, 1),
      v_row.status::public.booking_status, v_row.late_fee, v_row.damage_fee, v_row.note,
      now() + make_interval(days => v_row.s - 1),
      case when v_row.status in ('ongoing', 'completed') then now() + make_interval(days => v_row.s) end,
      case when v_row.status = 'completed'
        then now() + make_interval(days => v_row.e + (v_row.late_fee > 0)::integer) end,
      least(now(), now() + make_interval(days => v_row.s - 1)))
    returning id into v_booking;

    insert into public.booking_items
      (booking_id, product_id, unit_id, product_name, daily_price, deposit, period, is_blocking)
    select v_booking, p.id, u.id, p.name, p.daily_price, p.deposit,
      daterange(v_today + v_row.s, v_today + v_row.e, '[]'), v_row.status <> 'completed'
    from public.units u join public.products p on p.id = u.product_id
    where u.serial_number = any (v_row.serials);

    update public.bookings b
    set subtotal = t.price * b.days, deposit_total = t.deposit
    from (select sum(daily_price) as price, sum(deposit) as deposit
          from public.booking_items where booking_id = v_booking) t
    where b.id = v_booking;
  end loop;
end $$;
