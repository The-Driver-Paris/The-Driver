// Dashboard texts and messages, shared by the shell and every admin page.
//
// Pages must IMPORT these. They used to be read from `window`, where the shell
// put them; but the browser runs the page's script before the shell's, so every
// page got `undefined` and the bookings and messages lists crashed.
import { ADMIN_STRINGS, type AdminLang } from './adminI18n';

export const LANG_KEY = 'thedriver-admin-lang';

function storedLang(): AdminLang {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored && stored in ADMIN_STRINGS) return stored as AdminLang;
  } catch { /* storage blocked: English */ }
  return 'en';
}

export const adminLang: AdminLang = storedLang();

/** Dashboard text in the user's language. */
export function adminT(key: string): string {
  return ADMIN_STRINGS[adminLang][key] ?? ADMIN_STRINGS.en[key] ?? key;
}

/** Short message at the bottom of the screen. */
export function adminToast(message: string, kind: 'ok' | 'err' | '' = ''): void {
  const host = document.querySelector<HTMLElement>('[data-toasts]');
  if (!host) return;
  const el = document.createElement('div');
  el.className = `a-toast ${kind}`;
  el.textContent = message;
  host.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .2s';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 200);
  }, 4000);
}
