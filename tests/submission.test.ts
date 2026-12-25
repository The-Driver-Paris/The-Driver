import { describe, expect, it } from 'vitest';
import { bookingProblems, bookingRow, cleanPayload, contactRow, isoDate, priceBooking } from '../src/lib/submission';

// Exactly what BookingForm.astro sends for a one-way trip.
const oneWay = {
  firstName: 'Ana', lastName: 'Núñez', email: 'ana@example.com', countryCode: '+34', phone: '600000000',
  pickup: 'CDG', dropoff: 'Paris', pickupStation: '', dropoffStation: '', date: '2027-03-10', time: '14:30',
  pax: '2', tripType: 'one-way', returnDate: '', returnTime: '', totalPrice: '65', vehicleSummary: '1× Tesla Model Y',
  flightNumber: 'AF1234', trainNumber: '', pickupAddress: '', dropoffAddress: '15 rue de Rivoli',
  cosyCount: 1, siegeCount: 0, rehausseurCount: 2, extraStop: true, extraStopDetails: 'Carrefour', notes: '', locale: 'es', botcheck: false,
};
const now = new Date('2027-03-01T10:00:00Z');
const clean = (over: Record<string, unknown> = {}) => priceBooking(cleanPayload({ ...oneWay, ...over }).data);

describe('booking row', () => {
  it('stores no empty string in a date column (one-way bookings were refused by Postgres)', () => {
    const row = bookingRow(clean());
    expect(row.return_date).toBeNull();
    expect(row.trip_date).toBe('2027-03-10');
  });
  it('fills every column the dashboard shows', () => {
    expect(bookingRow(clean())).toMatchObject({
      price_estimate: 65, vehicle: '1× Tesla Model Y', phone: '+34 600000000', locale: 'es', pax: 2,
      child_seats: { cosy: 1, siege: 0, rehausseur: 2 }, extra_stop: 'Carrefour', dropoff_address: '15 rue de Rivoli',
    });
  });
  it('keeps both legs of a round trip', () => {
    const row = bookingRow(clean({ tripType: 'round-trip', returnDate: '2027-03-15', returnTime: '09:00' }));
    expect(row).toMatchObject({ return_date: '2027-03-15', return_time: '09:00', price_estimate: 124 });
  });
  it('drops unknown fields', () => {
    expect(bookingRow(clean({ status: 'done', evil: 'x'.repeat(9000) })).raw).not.toHaveProperty('evil');
  });
});

describe('price', () => {
  it('ignores the price sent by the browser', () => {
    expect(clean({ totalPrice: '1' }).totalPrice).toBe(65);
  });
  it('never falls back to the browser price for an unknown route', () => {
    const d = clean({ pickup: 'Mars', totalPrice: '1', vehicleSummary: 'free' });
    expect(d.totalPrice).toBeUndefined();
    expect(d.vehicleSummary).toBeUndefined();
    expect(bookingProblems(d, now)).toContain('pickup');
  });
});

describe('validation', () => {
  it('accepts a normal booking, and one made today just before midnight UTC', () => {
    expect(bookingProblems(clean(), now)).toEqual([]);
    expect(bookingProblems(clean({ date: '2027-03-10' }), new Date('2027-03-11T01:00:00Z'))).toEqual([]);
  });
  it.each([
    ['date', { date: '2020-01-01' }], ['date', { date: '2027-02-31' }], ['email', { email: 'nope' }],
    ['firstName', { firstName: '  ' }], ['pax', { pax: 500 }],
    ['returnDate', { tripType: 'round-trip', returnDate: '2027-03-01' }],
  ])('refuses a bad %s', (field, over) => {
    expect(bookingProblems(clean(over), now)).toContain(field);
  });
  it('reports oversized fields', () => {
    expect(cleanPayload({ ...oneWay, firstName: 'x'.repeat(81) }).tooLong).toEqual(['firstName']);
  });
  it('reads dates strictly', () => {
    expect([isoDate(''), isoDate('10/03/2027'), isoDate('2027-03-10')]).toEqual([null, null, '2027-03-10']);
  });
});

it('contact row keeps the language the visitor asked for', () => {
  const { data } = cleanPayload({ formType: 'contact', firstName: 'Al', email: 'a@b.co', preferredLanguage: 'it', message: 'Ciao', locale: 'en' });
  expect(contactRow(data)).toMatchObject({ language: 'it', message: 'Ciao', first_name: 'Al' });
});
