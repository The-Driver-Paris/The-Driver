// Applies every migration to a real Postgres (PGlite, in this process) and
// attacks it as a visitor, a staff member and the owner. Nothing leaves the PC.
import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bookingRow, cleanPayload, contactRow, priceBooking } from '../src/lib/submission';

const OWNER = '00000000-0000-0000-0000-000000000001';
const WRITER = '00000000-0000-0000-0000-000000000002';
const STRANGER = '00000000-0000-0000-0000-000000000003';
const dir = 'supabase/migrations/';
let db: PGlite;

/** Run one statement as a role, like PostgREST does. */
async function as<T = Record<string, unknown>>(role: 'anon' | 'authenticated', sub: string | null, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [sub ?? '']);
    await tx.exec(`set local role ${role}`);
    return tx.query<T>(sql, params);
  });
}
async function insert(table: string, row: object) {
  const cols = Object.keys(row);
  const values = Object.values(row).map((v) => (v && typeof v === 'object' ? JSON.stringify(v) : v));
  return as('anon', null, `insert into public.${table} (${cols.join(',')}) values (${cols.map((_, i) => `$${i + 1}`).join(',')})`, values);
}
const booking = (over: Record<string, unknown> = {}) => bookingRow(priceBooking(cleanPayload({
  firstName: 'Ana', email: 'ana@example.com', pickup: 'CDG', dropoff: 'Paris', date: '2027-03-10', time: '14:30',
  pax: '2', tripType: 'one-way', returnDate: '', returnTime: '', countryCode: '+33', phone: '600000000', ...over,
}).data));

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema storage;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;
    insert into auth.users values ('${OWNER}', 'owner@example.com'), ('${WRITER}', 'writer@example.com'), ('${STRANGER}', 'x@example.com');
  `);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.sql')).sort()) {
    await db.exec(readFileSync(dir + f, 'utf8').replace(/create extension[^;]*;[^\n]*/i, ''));
  }
  await db.exec(`
    grant usage on schema public, auth, storage to anon, authenticated;
    grant select, insert, update, delete on all tables in schema public to anon, authenticated;
    grant select, insert, update, delete on storage.objects to anon, authenticated;
    insert into public.admin_profiles (user_id, email, is_owner, sections) values
      ('${OWNER}', 'owner@example.com', true, '{}'), ('${WRITER}', 'writer@example.com', false, '{blog}');
    insert into storage.objects (bucket_id, name) values ('blog-images', 'draft.webp');
  `);
}, 60_000);

beforeEach(async () => { await db.exec('truncate public.bookings, public.contact_messages'); });

describe('booking and message capture', () => {
  it('the old one-way payload really was refused (proof of the bug)', async () => {
    await expect(insert('bookings', { ...booking(), return_date: '' })).rejects.toThrow(/invalid input syntax for type date/);
  });
  it('one-way, round trip and contact are stored', async () => {
    await insert('bookings', booking());
    await insert('bookings', booking({ tripType: 'round-trip', returnDate: '2027-03-12', returnTime: '10:00' }));
    await insert('contact_messages', contactRow(cleanPayload({ formType: 'contact', firstName: 'Al', email: 'a@b.co', message: 'Hi', preferredLanguage: 'en' }).data));
    const { rows } = await db.query<{ price_estimate: number; return_date: Date | null }>('select price_estimate, return_date from bookings order by price_estimate');
    expect(rows.map((r) => r.price_estimate)).toEqual([65, 124]);
    expect(rows[0].return_date).toBeNull();
  });
  it.each([
    ['a chosen status', { status: 'done' }], ['staff notes', { notes: 'x' }], ['a back-dated row', { created_at: '2020-01-01' }],
    ['no name', { first_name: '' }], ['megabytes', { pickup_address: 'x'.repeat(5000) }],
  ])('a visitor cannot insert %s', async (_n, over) => {
    await expect(insert('bookings', { ...booking(), ...over })).rejects.toThrow(/row-level security/);
  });
  it('stops a flood, and accepts again after a minute', async () => {
    for (let i = 0; i < 20; i++) await insert('bookings', booking());
    await expect(insert('bookings', booking())).rejects.toThrow(/ERR_RATE_LIMIT/);
    await db.exec(`update public.bookings set created_at = created_at - interval '2 minutes'`);
    await insert('bookings', booking());
  });
});

describe('who can read and write what', () => {
  beforeEach(async () => { await insert('bookings', booking()); });
  it.each(['bookings', 'contact_messages', 'admin_profiles'])('a visitor and a stranger read nothing from %s', async (t) => {
    expect((await as('anon', null, `select * from public.${t}`)).rows).toHaveLength(0);
    expect((await as('authenticated', STRANGER, `select * from public.${t}`)).rows).toHaveLength(0);
  });
  it('blog staff see no booking and cannot change one', async () => {
    expect((await as('authenticated', WRITER, 'select * from public.bookings')).rows).toHaveLength(0);
    expect((await as('authenticated', WRITER, `update public.bookings set notes = 'x' returning id`)).rows).toHaveLength(0);
  });
  it('the owner reads and updates, nobody deletes', async () => {
    expect((await as('authenticated', OWNER, `update public.bookings set status = 'done' returning id`)).rows).toHaveLength(1);
    expect((await as('authenticated', OWNER, 'delete from public.bookings returning id')).rows).toHaveLength(0);
  });
  it('staff cannot make themselves owner', async () => {
    expect((await as('authenticated', WRITER, 'update public.admin_profiles set is_owner = true returning user_id')).rows).toHaveLength(0);
  });
  it('visitors cannot write page text or articles', async () => {
    await expect(as('anon', null, `insert into public.page_overrides (page_key, field_key, locale, value) values ('disneyland','hero.title','en','x')`)).rejects.toThrow(/row-level security/);
    expect((await as('anon', null, `update public.blog_posts set title = 'x' returning id`)).rows).toHaveLength(0);
  });
  it('only blog staff can list the uploaded pictures', async () => {
    expect((await as('anon', null, 'select * from storage.objects')).rows).toHaveLength(0);
    expect((await as('authenticated', STRANGER, 'select * from storage.objects')).rows).toHaveLength(0);
    expect((await as('authenticated', WRITER, 'select * from storage.objects')).rows).toHaveLength(1);
  });
});

it('scheduled articles appear by themselves on their date; drafts never do', async () => {
  await db.exec(`insert into public.blog_posts (slug, status, published_at) values
    ('due', 'scheduled', now() - interval '1 hour'), ('later', 'scheduled', now() + interval '1 day'),
    ('undated', 'scheduled', null), ('draft', 'draft', now() - interval '1 day')`);
  const { rows } = await as<{ slug: string }>('anon', null, `select slug from public.blog_posts where slug in ('due','later','undated','draft')`);
  expect(rows.map((r) => r.slug)).toEqual(['due']);
});

it('the backfill fills empty columns only, and can run twice', async () => {
  const sql = readFileSync(`${dir}0008_backfill_bookings.sql`, 'utf8');
  await db.exec(`insert into public.bookings (first_name, email, price_estimate, vehicle, raw) values
    ('old', 'o@e.co', null, null, '{"totalPrice":124,"vehicleSummary":"1× Vito","cosyCount":1}'),
    ('kept', 'k@e.co', 99, 'Tesla', '{"totalPrice":"1","vehicleSummary":"no"}'),
    ('odd', 'd@e.co', null, null, '{"totalPrice":"abc"}')`);
  await db.exec(sql);
  await db.exec(sql);
  const { rows } = await db.query<Record<string, unknown>>('select first_name, price_estimate, vehicle, child_seats from public.bookings order by first_name');
  expect(rows).toEqual([
    { first_name: 'kept', price_estimate: 99, vehicle: 'Tesla', child_seats: {} },
    { first_name: 'odd', price_estimate: null, vehicle: null, child_seats: {} },
    { first_name: 'old', price_estimate: 124, vehicle: '1× Vito', child_seats: { cosy: 1, siege: 0, rehausseur: 0 } },
  ]);
});
