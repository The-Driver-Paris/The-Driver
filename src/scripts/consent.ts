// Google Tag Manager (Google Ads conversions) loads only after "Accept".
// The choice is kept 6 months, then asked again (CNIL recommendation).
const KEY = 'cookie-consent';
const SIX_MONTHS = 182 * 24 * 60 * 60 * 1000;
const GTM_ID = 'GTM-M6DZ33KB';

type Choice = 'granted' | 'denied';
type TagWindow = Window & { dataLayer?: unknown[] };

function savedChoice(): Choice | null {
  try {
    const [choice, at] = (localStorage.getItem(KEY) ?? '').split('|');
    const fresh = Date.now() - Number(at) < SIX_MONTHS;
    return fresh && (choice === 'granted' || choice === 'denied') ? choice : null;
  } catch {
    return null;
  }
}

function save(choice: Choice): void {
  try {
    localStorage.setItem(KEY, `${choice}|${Date.now()}`);
  } catch { /* private mode: asked again on the next page */ }
}

let loaded = false;
function loadTags(): void {
  // Not on localhost: test visits must not reach the client's statistics.
  if (loaded || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  loaded = true;
  const w = window as TagWindow;
  w.dataLayer ??= [];
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.append(script);
}

/** Google's first-party cookies, removed when a visitor changes their mind. */
function clearTagCookies(): void {
  const host = location.hostname.replace(/^www\./, '');
  for (const name of document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => /^_g(cl|a|id)/.test(n))) {
    for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
  }
}

const banner = () => document.querySelector<HTMLElement>('[data-consent]');

function onPage(): void {
  const choice = savedChoice();
  if (choice === 'granted') loadTags();
  const box = banner();
  if (box) box.hidden = choice !== null;
}

document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return;
  const box = banner();
  if (!box) return;
  if (e.target.closest('[data-consent-open]')) {
    box.hidden = false;
    box.querySelector<HTMLElement>('button')?.focus();
    return;
  }
  const choice = e.target.closest<HTMLElement>('[data-consent-choice]')?.dataset.consentChoice;
  if (choice !== 'granted' && choice !== 'denied') return;
  save(choice);
  box.hidden = true;
  if (choice === 'granted') loadTags();
  else {
    clearTagCookies();
    // A tag already running can only be stopped by a fresh page.
    if (loaded) location.reload();
  }
});

document.addEventListener('astro:page-load', onPage);
