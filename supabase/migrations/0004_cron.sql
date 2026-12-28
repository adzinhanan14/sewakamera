create extension if not exists pg_cron;
select cron.schedule('expire-bookings', '*/5 * * * *',
  'select public.expire_stale_bookings()');
