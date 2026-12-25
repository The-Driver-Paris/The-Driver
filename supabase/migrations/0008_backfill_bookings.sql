-- ════════════════════════════════════════════════════════════════════════
-- 0008_backfill_bookings.sql: fill columns that older rows left empty
-- ════════════════════════════════════════════════════════════════════════
-- Until December 2026 the form API read the price, vehicle, seats and reply
-- language under names the form never sent. The original request is still in
-- `raw`, so this copies it over. It only fills EMPTY columns, never replaces a
-- value, and running it twice changes nothing.
--
-- UNDO: not needed (nothing is overwritten). One-way bookings refused by the
-- old bug were never stored: they exist only in the chauffeur's mailbox.

update public.bookings set
  price_estimate = coalesce(price_estimate,
    case when raw->>'totalPrice' ~ '^\d{1,6}$' then (raw->>'totalPrice')::int end),
  vehicle = coalesce(vehicle, nullif(raw->>'vehicleSummary', '')),
  child_seats = case
    when child_seats = '{}'::jsonb and raw ?| array['cosyCount', 'siegeCount', 'rehausseurCount']
      then jsonb_build_object(
        'cosy', coalesce(raw->'cosyCount', '0'::jsonb),
        'siege', coalesce(raw->'siegeCount', '0'::jsonb),
        'rehausseur', coalesce(raw->'rehausseurCount', '0'::jsonb))
    else child_seats end,
  pickup_address = coalesce(nullif(pickup_address, ''), nullif(raw->>'pickupStation', '')),
  dropoff_address = coalesce(nullif(dropoff_address, ''), nullif(raw->>'dropoffStation', ''))
where price_estimate is null or vehicle is null or child_seats = '{}'::jsonb;

update public.contact_messages
  set language = nullif(left(raw->>'preferredLanguage', 5), '')
  where language is null and raw ? 'preferredLanguage';
