# Driver Services — Handover

Everything needed to host `thedriver.fr` independently. Written for the
developer taking this over. Budget 1–2 hours end to end, most of it waiting
on DNS.

---

## 1. What this project is

A **static** multilingual site built with [Astro](https://astro.build) 6 +
Tailwind CSS 4. No database, no CMS, no server-side rendering — `npm run build`
produces a plain folder of HTML/CSS/JS in `dist/` that any web host can serve.

Four languages, path-routed: French at `/` (default, no prefix), English at
`/en/`, Spanish at `/es/`, Italian at `/it/`.

Two things reach the outside world:

| Feature | How it works | Needs an account? |
|---|---|---|
| **Booking form** (the modal) | Site POSTs JSON to a small Cloudflare Worker, which calls the Resend API and sends two emails: a French notification to the chauffeur and an English confirmation to the customer | **Yes** — Cloudflare + Resend |
| **Contact form** (bottom of the FAQ/Contact page) | POSTs to the **same Worker** with `formType: 'contact'`, which sends one French notification to the chauffeur via Resend | No extra account — same Worker |
| **WhatsApp button** | Plain `https://wa.me/33634301292` link | No. Works with zero setup |
| **Phone / email links** | Plain `tel:` and `mailto:` links | No |

The WhatsApp button and phone links need nothing — they work the moment the
site is online.

**Google Tag Manager (`GTM-M6DZ33KB`) loads only after the visitor clicks
"Accept"** in the cookie banner. See §6 before adding any tag to it.

**Company details to fill in:** `src/config/business.ts` (legal name, address,
SIRET, VTC number, consumer mediator). Until then the footer and the legal pages
show "[to be completed]". The texts of those pages are in `src/i18n/legal/`; they
are standard wording and should be read by a professional.

---

## 2. Accounts to create

All free at this traffic level.

| Service | Why | Cost |
|---|---|---|
| **GitHub** | Holds the repo Vercel builds from | Free |
| **Vercel** | Hosts the site + serves `thedriver.fr` | Free (Hobby) |
| **Cloudflare** | Hosts the booking Worker only — not the site, not DNS | Free |
| **Resend** | Actually sends every email the site produces | Free up to 3,000/month |

You also need the login for whoever `thedriver.fr` is registered with, so you
can point its DNS at Vercel at the end.

The site does **not** have to live on Vercel — see §8. The Worker is the only
piece tied to Cloudflare.

> **Commercial use note:** Vercel's free Hobby plan is for non-commercial
> projects. A paying client's business site should be on a Pro team to stay
> within Vercel's terms.

---

## 3. Setup, in order

The order matters. Doing DNS last means the live site never goes down.

### Step 1 — Get it running locally

Requires Node 22.12 or newer.

```bash
npm install
npm run dev          # http://localhost:4321
```

The site renders fully. Both forms show "Missing form config" on submit until
the steps below are done — that is expected.

### Step 2 — Decide where DNS lives

You need access to the DNS zone for `thedriver.fr`, because two services want
records in it: **Resend** (step 3, to send email) and **Vercel** (step 7, to
serve the site).

Keeping DNS at the current registrar is fine and is the least disruptive
choice — Vercel only needs one `A` record and one `CNAME`. Do **not** move
nameservers now; the live site must keep working until step 7.

Export or screenshot the existing zone before changing anything.

### Step 3 — Verify the domain in Resend

Resend dashboard → **Domains** → **Add domain** → `thedriver.fr`.

Resend shows a set of DKIM/SPF (and optionally DMARC) records. Add every one to
the DNS zone from step 2. Wait until the status reads **Verified** — usually a
few minutes.

Then **API Keys** → create a key. Copy it, you only see it once.

> Nothing sends until this domain reads Verified. If it isn't, the booking form
> still looks like it worked (the browser gets a 200) but no email arrives.
> `npx wrangler tail` from inside `worker/` shows the rejection.

### Step 4 — Deploy the booking Worker

```bash
cd worker
npm install
npx wrangler login                      # opens a browser
npx wrangler secret put RESEND_API_KEY  # paste the key from step 3
npx wrangler deploy
```

Wrangler prints a URL like
`https://driver-services-form.<your-subdomain>.workers.dev`. **Copy it.**

The Resend key is stored server-side by Cloudflare. It is never bundled into
the public site.

### Step 5 — Fill in .env

Copy `.env.example` to `.env` and set the one value:

```
PUBLIC_WORKER_URL=https://driver-services-form.<your-subdomain>.workers.dev
```

This single URL powers **both** forms — the booking modal and the contact
form. There is no second service to sign up for.

> **The most common mistake on this project:** this value is compiled into
> the HTML at build time. It is not read at runtime. Change it and you must
> re-run `npm run build` and redeploy. Redeploying without rebuilding does
> nothing.

### Step 6 — Push to GitHub and deploy on Vercel

Push the repo to GitHub, then in the Vercel dashboard: **Add New → Project →
Import**.

`vercel.json` already pins the build command (`npm run build`), the output
directory (`dist`), the trailing-slash rule and the cache/security headers, so
leave the build fields at their detected defaults.

The one thing you **must** set by hand: **Settings → Environment Variables** →
add `PUBLIC_WORKER_URL`, ticked for **Production, Preview and Development**.
Vercel does not read your local `.env`.

> Set the variable **before** the first deploy, or deploy once and then
> redeploy. It is baked in at build time — adding it without rebuilding
> leaves both forms showing "Missing form config".

Set **Node.js Version** to 22.x or later under Settings → General if the
detected default is older (`package.json` → `engines` requires ≥ 22.12).

Deploy. You get a `*.vercel.app` URL — test the whole site there before touching
DNS.

### Step 7 — Point the domain

In the Vercel project: **Settings → Domains** → add both `thedriver.fr` and
`www.thedriver.fr`. Set the apex `thedriver.fr` as primary so `www` redirects to
it rather than serving duplicate content.

Vercel then displays the exact DNS records to create — an `A` record for the
apex and a `CNAME` for `www`. **Copy the values from that panel**; they are
project-specific and change over time, so don't paste IPs from an old guide.

Add those records at the DNS provider from step 2, leaving the Resend records
untouched. Propagation is typically minutes. Vercel issues the HTTPS certificate
automatically once the records resolve.

### Step 8 — Test before calling it done

1. Submit a **real booking** through the modal. Two emails must arrive: one to
   `thedriver.france@gmail.com`, one to the address you entered.
2. Submit the **contact form** at the bottom of the FAQ/Contact page.
3. Click the WhatsApp button on a phone.
4. Check all four languages load: `/`, `/en/`, `/es/`, `/it/`.
5. Confirm `https://thedriver.fr/tarifs` (no slash) 308-redirects to
   `/tarifs/`, and that `www.thedriver.fr` redirects to the apex.
6. Open `https://thedriver.fr/sitemap-index.xml` — it must list 20 URLs, all
   with trailing slashes, and must **not** contain `/thank-you/`.
7. Submit the sitemap in Google Search Console after verifying the domain.

Only once booking emails are confirmed arriving should the previous provider's
Resend domain, Worker and hosting project be shut down.

---

## 3A. September 2026 — Cloudflare account lost, migrated off it

What this section describes superseded the assumption above ("Cloudflare —
hosts the booking Worker only, not DNS") for both DNS *and* the form backend.
Kept here rather than rewritten in place so the history is traceable.

**What happened:** at some point DNS for `thedriver.fr` was moved onto
Cloudflare nameservers (`dax.ns.cloudflare.com` / `pearl.ns.cloudflare.com`)
rather than staying at the registrar as §2 recommends — outside this repo's
history, so the how is unknown. In September 2026 access to that Cloudflare
account was lost entirely (no login, no recovery path). The zone went dark —
Cloudflare's own nameservers started returning `REFUSED` for every query —
which took `thedriver.fr` and `www.thedriver.fr` fully offline while
`the-driver-ten.vercel.app` kept serving normally.

**Fix applied:**

1. **DNS moved back to the registrar (IONOS)**, which is where the domain is
   actually registered — Cloudflare was only ever the nameserver delegation,
   never the domain's home, so this needed no Cloudflare access. IONOS's own
   nameservers now serve the zone, with an `A` record for the apex and a
   `CNAME` for `www` pointing at Vercel (exact values from the Vercel
   project's **Settings → Domains** panel — see Step 7), plus Resend's
   SPF/DKIM/DMARC records copied fresh from the Resend dashboard (the old
   copies died with the Cloudflare zone).
2. **The booking/contact form backend was ported off the lost Cloudflare
   account.** It used to be `worker/` (a Cloudflare Worker, deployed
   separately via Wrangler, reached at a `*.workers.dev` URL stored in
   `PUBLIC_WORKER_URL`). It is now `src/pages/api/submit-form.ts` — a Vercel
   serverless function that ships with the rest of this project, reached
   same-origin at `/api/submit-form/`. Same Resend templates (copied
   verbatim into `src/lib/email/`), same payload shape, same
   `formType: 'booking' | 'contact'` dispatch. Differences worth knowing:
   - No CORS/origin-allowlist logic — same-origin requests don't need it.
   - Rate limiting is a best-effort in-memory per-instance counter instead
     of Cloudflare's `ratelimit` binding — see the comment at the top of
     `submit-form.ts` for the tradeoff and the upgrade path (Upstash
     Ratelimit) if abuse ever appears.
   - Needs `RESEND_API_KEY` set as a **Vercel** project Environment Variable
     (Production + Preview + Development) — it's a new secret this project
     didn't previously hold, since the Worker held it as a `wrangler secret`
     instead. `PUBLIC_SUPABASE_URL` / `PUBLIC_SUPABASE_ANON_KEY` were already
     set for the admin dashboard and are reused as-is.
   - `worker/` is left in the repo for reference only. It is not deployed by
     anything and the site no longer calls it — see the note at the top of
     `worker/README.md`.

The account table in §2 and the "If you don't want Vercel" note in §8 both
describe the *original* design intent (Cloudflare hosting only the Worker,
kept separate from DNS on purpose) — accurate as design intent, superseded in
practice by what's above.

---

## 3B. Known limitation (not urgent) — admin "Forgot password?" email

`/admin/login/` calls the real Supabase Auth API
(`sb.auth.resetPasswordForEmail`), so the button itself works. Whether the
*email* actually reaches someone depends on two things that haven't been
checked/hardened yet:

1. **The address on the admin account.** The reset email goes to whatever
   address is on file for that user in Supabase → Authentication → Users. If
   that account was created with a placeholder/fake address rather than a
   real inbox, the email sends successfully but nobody ever receives it.
2. **Supabase's default mailer is not production-grade.** Unless a custom
   SMTP provider is configured (Authentication → Settings → SMTP), password
   reset and other auth emails go out through Supabase's own built-in mailer,
   which is heavily rate-limited (a handful of sends/hour) and meant for
   testing, not real use — it can silently fail to arrive or land in spam.

**Fix, when it's actually needed:** point Supabase Auth's SMTP settings at
Resend — the domain is already verified there for the booking/contact forms
(§3A), so it's the natural provider to reuse rather than adding a new one.
Confirm the admin user's email is a real, monitored inbox at the same time.

Not urgent as of September 2026 — the current admin password is known and not
at risk of being lost. Worth doing before ever relying on this recovery path
for real, and before handing admin access to anyone else.

---

The link in that e-mail opens `/admin/login/`, which asks for a new password.
In Supabase → Authentication → URL Configuration, `https://thedriver.fr/admin/login/`
must be listed under Redirect URLs, otherwise the link opens the home page.

---

## 3C. Database migrations

Files in `supabase/migrations/` are run by hand, in order, in Supabase → SQL
Editor. `0007_hardening.sql` and `0008_backfill_bookings.sql` (December 2026)
can be run twice without harm; the undo steps are at the top of `0007`.

## 4. Where to edit things

| What | File |
|---|---|
| **ALL PRICES** | `src/config/prices.js` — the only file to edit to change a tariff. Route matrix (`PRICES[from][to]`), `HOURLY_RATE`, `ROUND_TRIP_DISCOUNT_PERCENT`. One number changed here updates the calculator, the price grid, the "From €X" cards, the booking form and the site copy in all four languages. |
| **Pickup/drop-off points, vehicle capacities** | `src/data/routes.js` — no prices here; it re-exports them from `src/config/prices.js`. |
| **Vehicles** | `src/data/vehicles.js` |
| **All visible text, every language** | `src/i18n/fr.json`, `en.json`, `es.json`, `it.json`. No text is hardcoded in components — add a key here and reference it as `t(locale).section.key`. |
| **Reviews** | `src/data/reviews.js` |
| **Chauffeur's receiving address** | `src/pages/api/submit-form.ts` → `CLIENT_TO` |
| **Email sender address** | `src/pages/api/submit-form.ts` → `FROM_ADDRESS` (its domain must be verified in Resend) |
| **Booking email design** | `src/lib/email/clientEmail.js` (French, to chauffeur), `src/lib/email/customerEmail.js` (English, to customer) |
| **Contact email design** | `src/lib/email/contactEmail.js` (French, to chauffeur) |
| **Phone / WhatsApp number** | Search the repo for `33634301292` |
| **Contact email shown on the site** | Search for `thedriver.france@gmail.com` |
| **Global styles** | `src/styles/global.css` |
| **Head tags, schema.org** | `src/layouts/BaseLayout.astro` |

Changing anything under `src/`, e-mail templates included, needs a new
deployment. The text of the three landing pages (Disneyland, airport transfer,
chauffeur hire) is the exception: edit it in the dashboard under Content, it
appears on the site within about 5 minutes, 15 at most.

---

## 5. Images

Photos live in `public/images/fleet/` and `public/images/routes/`. Components
scan these folders at build time and match filenames to card slots by keyword
(rules documented in `README.md`, implemented in `src/utils/images.js`). A
missing file falls back to a silhouette placeholder and logs an `[images]`
warning during the build.

After adding a new photo, generate its `.webp` / `.avif` variants:

```bash
npm run optimize-images
```

Author-side command, deliberately not wired into the build. The generated files
are committed alongside the originals.

Favicons regenerate from `public/favicon.svg` via `npm run generate-favicons`.

---

## 6. Adding analytics

Google Tag Manager is loaded by `src/scripts/consent.ts`, after "Accept" only.
The choice is kept 6 months; the "Cookies" link in the footer reopens the banner.
Add new cookie-based tools as tags inside Tag Manager, so they wait for consent
too, and name them in the banner and the privacy policy (`src/i18n/`). Cookieless
tools (Plausible, Matomo in cookieless mode) can go in
`src/layouts/BaseLayout.astro`.

---

## 7. Troubleshooting

| Symptom | Cause |
|---|---|
| "Missing form config" on either form | The page's inline settings are missing: look for a build error in Vercel |
| Booking form says success, no email arrives | `thedriver.fr` not Verified in Resend, or `RESEND_API_KEY` is missing or wrong in Vercel. The real error is in Vercel → Logs, filter on `/api/submit-form`. Lines starting with `Dashboard copy refused` mean the e-mail left but the booking isn't in the dashboard. |
| Chauffeur gets the email, customer doesn't | Customer address typo, or it landed in spam — the Resend dashboard logs every send |
| A page 404s after deploy | Host isn't serving directory-style URLs. On nginx: `try_files $uri $uri/ $uri/index.html =404;` |
| Build fails on Node version | Needs Node ≥ 22.12. On Vercel: Settings → General → Node.js Version |
| Search Console reports duplicate pages | Trailing-slash rule broken. `trailingSlash` must be `'always'` in `astro.config.mjs` and `true` in `vercel.json`, and every path in `src/i18n/routes.js` must end in `/` |
| Both `www.` and apex serve the site | Only one should. Vercel → Settings → Domains → set the apex as primary so `www` redirects |

---

## 8. If you don't want Vercel

The site is static, so it runs anywhere — Netlify, Cloudflare Pages, a VPS with
nginx, shared hosting. Build with `npm run build` and serve `dist/`. Set both
`PUBLIC_*` variables in that host's build settings, since they are needed at
build time.

Whatever host you pick must **serve every URL with a trailing slash** and
redirect the slashless form to it (`/tarifs` → `/tarifs/`). The canonical tags,
hreflang tags and sitemap are all generated in that shape; a host that does the
opposite makes every page canonicalise to a URL that redirects. On nginx that is
`rewrite ^([^.]*[^/])$ $1/ permanent;` plus
`try_files $uri $uri/ $uri/index.html =404;`.

The **Worker is the only piece tied to Cloudflare.** Two options:

- **Keep it on Cloudflare** even if the site lives elsewhere. It's an
  independent URL and costs nothing. Simplest by far.
- **Port it.** `worker/worker.js` is ~150 lines of standard fetch code calling
  the Resend HTTP API. It converts to an Express route, a Vercel function or a
  Netlify function with minor changes. The two email templates are plain JS and
  carry over untouched. Whatever you build must accept a POST of JSON and
  return permissive CORS headers; the expected payload shape is documented in
  `worker/README.md`.

---

## 9. What is NOT included, on purpose

- `node_modules/` — restore with `npm install`
- `dist/` — regenerate with `npm run build`
- `.env` and `worker/.dev.vars` — these hold secrets. `.env.example` documents
  every value you need.
- API keys of any kind. There are no credentials anywhere in this source code;
  everything sensitive is supplied through the environment.
