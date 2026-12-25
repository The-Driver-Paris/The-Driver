// Pure helpers for src/pages/api/submit-form.ts: clean a form payload, price it
// from our own table, and map it to a database row. No I/O here, so every rule
// is covered by tests/submission.test.ts.
//
// The names on the left of each row are database columns, the names on the right
// are exactly what BookingForm.astro / ContactForm.astro send. They once drifted
// apart: one-way bookings carry `returnDate: ''`, Postgres refuses '' as a date,
// and every one-way booking was missing from the dashboard.
import { quote } from '../utils/pricing.js';
import { PICKUP_POINTS, DROP_POINTS } from '../data/routes.js';
import type { BookingRow, ContactMessageRow } from './database.types';

export type Payload = Record<string, unknown>;

const MAX_PAX = 24;

/** Longest accepted value per field; the forms use it as `maxlength`. Anything not listed is dropped. */
export const FIELD_LIMITS = {
  formType: 20, firstName: 80, lastName: 80, email: 254, countryCode: 8, phone: 40,
  pickup: 40, dropoff: 40, pickupStation: 80, dropoffStation: 80,
  date: 10, time: 8, returnDate: 10, returnTime: 8, tripType: 12,
  flightNumber: 80, trainNumber: 80, pickupAddress: 300, dropoffAddress: 300,
  extraStopDetails: 300, notes: 2000, locale: 5, preferredLanguage: 5,
  message: 2000, page: 60,
} as const;

const text = (v: unknown): string => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');
const orNull = (v: unknown): string | null => text(v) || null;
const count = (v: unknown, max: number): number => {
  const n = Math.trunc(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0;
};

/** A real calendar day written YYYY-MM-DD, or null (''  and 2026-02-31 included). */
export function isoDate(v: unknown): string | null {
  const s = text(v);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null;
}

export function isValidEmail(value: unknown): boolean {
  const s = text(value);
  return s.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(s);
}

export function isRoundTrip(data: Payload): boolean {
  return data.tripType === 'round-trip' || data.tripType === 'roundTrip';
}

/** Keep known fields only, trimmed. Returns the names of fields that are too long. */
export function cleanPayload(input: Payload): { data: Payload; tooLong: string[] } {
  const data: Payload = {};
  const tooLong: string[] = [];
  for (const [key, max] of Object.entries(FIELD_LIMITS)) {
    if (input[key] === undefined || input[key] === null) continue;
    const value = text(input[key]);
    if (value.length > max) tooLong.push(key);
    data[key] = value;
  }
  if (data.formType !== 'contact') {
    data.pax = Math.max(1, count(input.pax ?? input.passengers ?? 1, 1000));
    data.cosyCount = count(input.cosyCount, 4);
    data.siegeCount = count(input.siegeCount, 4);
    data.rehausseurCount = count(input.rehausseurCount, 4);
    data.extraStop = input.extraStop === true;
  }
  return { data, tooLong };
}

/** Names of missing or impossible booking fields; empty means the booking is usable. */
export function bookingProblems(data: Payload, now = new Date()): string[] {
  const bad = ['firstName', 'email', 'pickup', 'dropoff', 'date', 'time'].filter((k) => !text(data[k]));
  if (text(data.email) && !isValidEmail(data.email)) bad.push('email');
  if (text(data.pickup) && !PICKUP_POINTS.includes(text(data.pickup))) bad.push('pickup');
  if (text(data.dropoff) && !DROP_POINTS.includes(text(data.dropoff))) bad.push('dropoff');
  if (count(data.pax, 1000) > MAX_PAX) bad.push('pax');
  // One day of tolerance: the visitor's "today" can be yesterday in UTC.
  const yesterday = new Date(now.getTime() - 24 * 3600_000).toISOString().slice(0, 10);
  if (text(data.date)) {
    const day = isoDate(data.date);
    if (!day || day < yesterday) bad.push('date');
  }
  if (isRoundTrip(data) && text(data.returnDate)) {
    const back = isoDate(data.returnDate);
    const out = isoDate(data.date);
    if (!back || (out !== null && back < out)) bad.push('returnDate');
  }
  return [...new Set(bad)];
}

/** The price always comes from src/config/prices.js, never from the browser. */
export function priceBooking(data: Payload): Payload {
  const q = quote({
    from: text(data.pickup),
    to: text(data.dropoff),
    pax: count(data.pax, 1000) || 1,
    tripType: text(data.tripType) || 'one-way',
  });
  const { totalPrice: _p, vehicleSummary: _v, ...rest } = data;
  return q ? { ...rest, totalPrice: q.totalPrice, vehicleSummary: q.vehicleSummary } : rest;
}

const join = (...parts: unknown[]): string | null => parts.map(text).filter(Boolean).join(' · ') || null;

export function bookingRow(data: Payload): Partial<BookingRow> {
  const round = isRoundTrip(data);
  return {
    from_loc: orNull(data.pickup),
    to_loc: orNull(data.dropoff),
    trip_type: orNull(data.tripType),
    pax: count(data.pax, MAX_PAX) || null,
    vehicle: orNull(data.vehicleSummary),
    trip_date: isoDate(data.date),
    trip_time: orNull(data.time),
    return_date: round ? isoDate(data.returnDate) : null,
    return_time: round ? orNull(data.returnTime) : null,
    flight_number: orNull(data.flightNumber),
    train_number: orNull(data.trainNumber),
    pickup_address: join(data.pickupStation, data.pickupAddress),
    dropoff_address: join(data.dropoffStation, data.dropoffAddress),
    child_seats: {
      cosy: count(data.cosyCount, 4),
      siege: count(data.siegeCount, 4),
      rehausseur: count(data.rehausseurCount, 4),
    },
    extra_stop: data.extraStop === true ? text(data.extraStopDetails) || 'yes' : null,
    first_name: orNull(data.firstName),
    last_name: orNull(data.lastName),
    phone: [text(data.countryCode), text(data.phone)].filter(Boolean).join(' ') || null,
    email: orNull(data.email),
    price_estimate: typeof data.totalPrice === 'number' ? data.totalPrice : null,
    locale: orNull(data.locale),
    source: 'booking-modal',
    raw: data,
  };
}

export function contactRow(data: Payload): Partial<ContactMessageRow> {
  return {
    first_name: orNull(data.firstName),
    email: orNull(data.email),
    language: orNull(data.preferredLanguage) ?? orNull(data.locale),
    message: orNull(data.message),
    raw: data,
  };
}
