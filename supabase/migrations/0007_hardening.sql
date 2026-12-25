-- ════════════════════════════════════════════════════════════════════════
-- 0007_hardening.sql: tighter public inserts, scheduled posts, private bucket list
-- ════════════════════════════════════════════════════════════════════════
-- Safe on a table full of real rows: it changes policies and adds a trigger,
-- it does not touch existing data. The site works before and after it.
--
-- UNDO: re-run 0004_rls.sql and 0005_storage.sql, then
--   drop trigger if exists bookings_flood on public.bookings;
--   drop trigger if exists contact_messages_flood on public.contact_messages;
--   drop function if exists public.limit_public_inserts();

-- 1. Visitors may add a request, but not choose its status, write staff notes,
--    back-date it, or store megabytes.
drop policy if exists "anyone can submit a booking" on public.bookings;
create policy "anyone can submit a booking" on public.bookings
  for insert to anon, authenticated
  with check (
    status = 'new' and notes = ''
    and created_at between now() - interval '5 minutes' and now() + interval '5 minutes'
    and char_length(coalesce(first_name, '')) between 1 and 80
    and char_length(coalesce(email, '')) between 3 and 254
    and pg_column_size(raw) < 16384
    and pg_column_size(child_seats) < 1024
    and char_length(concat(last_name, phone, from_loc, to_loc, vehicle, trip_type, trip_time, return_time,
      flight_number, train_number, pickup_address, dropoff_address, extra_stop, locale, source)) < 3000
  );

drop policy if exists "anyone can send a message" on public.contact_messages;
create policy "anyone can send a message" on public.contact_messages
  for insert to anon, authenticated
  with check (
    status = 'new' and notes = ''
    and created_at between now() - interval '5 minutes' and now() + interval '5 minutes'
    and char_length(coalesce(first_name, '')) between 1 and 80
    and char_length(coalesce(email, '')) between 3 and 254
    and char_length(coalesce(message, '')) between 1 and 2000
    and char_length(coalesce(language, '')) <= 5
    and pg_column_size(raw) < 16384
  );

-- 2. Flood limit for the whole site: 20 rows a minute, 300 an hour, per table.
--    Requests come from our server, so a limit per visitor IP is not possible
--    here (the API has its own). The e-mail is sent even when this refuses.
create or replace function public.limit_public_inserts()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  last_minute int;
  last_hour int;
begin
  execute format(
    'select count(*) filter (where created_at > now() - interval ''1 minute''), count(*)
       from public.%I where created_at > now() - interval ''1 hour''', tg_table_name)
    into last_minute, last_hour;
  if last_minute >= 20 or last_hour >= 300 then
    raise exception 'ERR_RATE_LIMIT';
  end if;
  return new;
end;
$$;
revoke all on function public.limit_public_inserts() from public, anon, authenticated;

create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

drop trigger if exists bookings_flood on public.bookings;
create trigger bookings_flood before insert on public.bookings
  for each row execute function public.limit_public_inserts();
drop trigger if exists contact_messages_flood on public.contact_messages;
create trigger contact_messages_flood before insert on public.contact_messages
  for each row execute function public.limit_public_inserts();

-- 3. A scheduled article becomes public by itself when its date arrives.
drop policy if exists "published posts are public" on public.blog_posts;
create policy "published posts are public" on public.blog_posts
  for select to anon, authenticated
  using (
    (status = 'published' and (published_at is null or published_at <= now()))
    or (status = 'scheduled' and published_at <= now())
  );

-- 4. A public bucket serves files by address without any policy. This one only
--    let anybody LIST every upload, draft photos included. Staff keep it.
drop policy if exists "blog images are public" on storage.objects;
drop policy if exists "blog staff list images" on storage.objects;
create policy "blog staff list images" on storage.objects
  for select to authenticated
  using (bucket_id = 'blog-images' and public.has_section('blog'));
