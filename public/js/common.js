/* Helper kecil yang dipakai bersama oleh overlay, panel kontrol, dan galeri. */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const intFormatter = new Intl.NumberFormat('id-ID');
const decFormatter = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const fmtInt = (n) => intFormatter.format(Math.max(0, Math.round(Number(n) || 0)));
export const fmtRate = (n) => decFormatter.format(clamp(Number(n) || 0, 0, 100));

export const MODE_META = {
  ranked: { key: 'ranked', label: 'Ranked', short: 'RANKED', long: 'Winrate Ranked' },
  overall: { key: 'overall', label: 'Semua Mode', short: 'SEMUA MODE', long: 'Winrate Semua Mode' },
  classic: { key: 'classic', label: 'Classic', short: 'CLASSIC', long: 'Winrate Classic' },
};

export const HIDE_OPTIONS = [
  { key: 'avatar', label: 'Avatar' },
  { key: 'level', label: 'Level' },
  { key: 'progress', label: 'Bar progres' },
  { key: 'updated', label: 'Jam update' },
  { key: 'live', label: 'Badge LIVE' },
];

export function timeHM(input) {
  const d = input ? new Date(input) : new Date();
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export function initialOf(name) {
  const text = String(name || '').trim();
  if (!text) return '?';
  const first = Array.from(text)[0];
  return first.toUpperCase();
}

const STAR_PATH = 'M12 2.3l2.95 5.97 6.6.96-4.77 4.66 1.12 6.56L12 17.36l-5.9 3.09 1.12-6.56L2.45 9.23l6.6-.96L12 2.3z';

export function starSvg(extraClass = '') {
  return `<svg class="star${extraClass ? ` ${extraClass}` : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`;
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Salin teks ke clipboard. navigator.clipboard dipakai lebih dulu (butuh
 * localhost/https), lalu fallback ke execCommand untuk browser lama.
 */
export async function copyText(text) {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* lanjut ke fallback */ }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    document.body.appendChild(area);
    area.focus();
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
