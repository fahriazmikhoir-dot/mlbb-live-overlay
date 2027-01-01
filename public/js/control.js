import {
  $, $$, copyText, escapeHtml, fmtInt, fmtRate, initialOf, timeHM, HIDE_OPTIONS, MODE_META,
} from './common.js';

/* ------------------------------------------------------------------ Config */

const STORAGE_KEY = 'bintangOverlay.settings.v1';
const LAYOUTS = {
  wide: { label: 'Wide', w: 860, h: 250 },
  card: { label: 'Kartu', w: 416, h: 606 },
  mini: { label: 'Mini', w: 496, h: 156 },
};
const MODES = Object.keys(MODE_META);
const REFRESH_OPTIONS = [30, 60, 120];
const BACKDROPS = ['checker', 'dark', 'bright'];
const HIDE_KEYS = HIDE_OPTIONS.map((option) => option.key);

const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
const ICON_ERR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4l9.2 16H2.8L12 4z"/><path d="M12 10v4.2"/><circle cx="12" cy="17.2" r=".7" fill="currentColor" stroke="none"/></svg>';

/* ---------------------------------------------------------------- Elements */

const el = {
  form: $('#lookupForm'),
  inputId: $('#inputId'),
  inputZone: $('#inputZone'),
  formError: $('#formError'),
  errorTitle: $('#errorTitle'),
  errorText: $('#errorText'),
  btnLookup: $('#btnLookup'),
  btnLookupLabel: $('#btnLookupLabel'),
  resultCard: $('#resultCard'),
  resAvatar: $('#resAvatar'),
  resAvatarFallback: $('#resAvatarFallback'),
  resName: $('#resName'),
  resMeta: $('#resMeta'),
  resRank: $('#resRank'),
  resRankIcon: $('#resRankIcon'),
  resRankName: $('#resRankName'),
  resRankNote: $('#resRankNote'),
  resStats: $('#resStats'),
  resFetch: $('#resFetch'),
  resUpdated: $('#resUpdated'),
  resWarn: $('#resWarn'),
  overlayUrl: $('#overlayUrl'),
  btnCopyUrl: $('#btnCopyUrl'),
  btnCopyUrlLabel: $('#btnCopyUrlLabel'),
  btnCopyIcon: $('#btnCopyIcon'),
  btnOpenOverlay: $('#btnOpenOverlay'),
  obsDims: $('#obsDims'),
  obsRefresh: $('#obsRefresh'),
  previewStage: $('#previewStage'),
  previewHolder: $('#previewHolder'),
  previewFrame: $('#previewFrame'),
  previewAddr: $('#previewAddr'),
  previewDims: $('#previewDims'),
  btnReloadPreview: $('#btnReloadPreview'),
  rankStrip: $('#rankStrip'),
  toastStack: $('#toastStack'),
  serverPill: $('#serverPill'),
  serverPillText: $('#serverPillText'),
};

/* ------------------------------------------------------------------- State */

const state = {
  active: null, // { id, zone } atau { demo: true }
  data: null,
  meta: null,
  mode: 'ranked',
  layout: 'wide',
  refresh: 60,
  hide: new Set(),
  backdrop: 'checker',
  loading: false,
};

let copyLabelTimer = null;
let previewFitQueued = false;

/* ---------------------------------------------------------------- Settings */

function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return;
    if (MODES.includes(raw.mode)) state.mode = raw.mode;
    if (raw.layout && raw.layout in LAYOUTS) state.layout = raw.layout;
    if (REFRESH_OPTIONS.includes(Number(raw.refresh))) state.refresh = Number(raw.refresh);
    if (BACKDROPS.includes(raw.backdrop)) state.backdrop = raw.backdrop;
    if (Array.isArray(raw.hide)) state.hide = new Set(raw.hide.filter((key) => HIDE_KEYS.includes(key)));
    if (raw.active && raw.active.demo === true) {
      state.active = { demo: true };
    } else if (raw.active && /^\d{4,15}$/.test(String(raw.active.id)) && /^\d{1,7}$/.test(String(raw.active.zone))) {
      state.active = { id: String(raw.active.id), zone: String(raw.active.zone) };
    }
  } catch { /* localStorage tidak tersedia — pakai bawaan */ }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      mode: state.mode,
      layout: state.layout,
      refresh: state.refresh,
      hide: [...state.hide],
      backdrop: state.backdrop,
      active: state.active,
    }));
  } catch { /* abaikan */ }
}

/* ------------------------------------------------------------------ Toast */

function toast(message, kind = 'ok') {
  const item = document.createElement('div');
  item.className = `toast toast--${kind}`;
  item.innerHTML = kind === 'ok' ? ICON_OK : ICON_ERR;
  const text = document.createElement('span');
  text.textContent = message;
  item.append(text);
  el.toastStack.append(item);
  setTimeout(() => {
    item.classList.add('is-leaving');
    setTimeout(() => item.remove(), 240);
  }, 2600);
}

/* -------------------------------------------------------------- Form utils */

const digitsOnly = (value) => String(value ?? '').replace(/\D+/g, '');

/** Pisahkan "123456789 (1234)" / "123456789,1234" / "123456789 1234". */
function parseCombined(text) {
  const value = String(text ?? '').trim();
  if (!value) return null;
  const withSep = value.match(/^(\d{4,15})\s*[([,;/|:\-]\s*(\d{1,7})\s*[)\]]?$/);
  if (withSep) return { id: withSep[1], zone: withSep[2] };
  const withSpace = value.match(/^(\d{4,15})\s+(\d{1,7})$/);
  if (withSpace) return { id: withSpace[1], zone: withSpace[2] };
  return null;
}

function clearFormError() {
  el.formError.hidden = true;
}

function showFormError(title, message) {
  el.errorTitle.textContent = title;
  el.errorText.textContent = message;
  el.formError.hidden = false;
}

function resetFieldErrors() {
  el.inputId.removeAttribute('aria-invalid');
  el.inputZone.removeAttribute('aria-invalid');
}

function readForm() {
  const id = digitsOnly(el.inputId.value);
  const zone = digitsOnly(el.inputZone.value);
  const idOk = /^\d{4,15}$/.test(id);
  const zoneOk = /^\d{1,7}$/.test(zone);
  el.inputId.setAttribute('aria-invalid', String(!idOk));
  el.inputZone.setAttribute('aria-invalid', String(!zoneOk));
  if (!idOk) {
    return { focus: el.inputId, error: 'Role ID harus berupa angka 4–15 digit. Contoh: 123456789.' };
  }
  if (!zoneOk) {
    return { focus: el.inputZone, error: 'Server ID (zone) harus berupa angka 1–7 digit — lihat angka dalam tanda kurung di profil MLBB, misalnya (1234).' };
  }
  return { id, zone };
}

function applyIdInput() {
  const raw = el.inputId.value;
  const parsed = parseCombined(raw);
  if (parsed) {
    el.inputId.value = parsed.id;
    el.inputZone.value = parsed.zone;
    resetFieldErrors();
    clearFormError();
    return;
  }
  const clean = digitsOnly(raw);
  if (clean !== raw) el.inputId.value = clean;
  clearFormError();
}

function applyZoneInput() {
  const clean = digitsOnly(el.inputZone.value);
  if (clean !== el.inputZone.value) el.inputZone.value = clean;
  clearFormError();
}

/* ------------------------------------------------------------------ Lookup */

function errorTitleFor(error) {
  switch (error?.code) {
    case 'ACCOUNT_NOT_FOUND': return 'Akun tidak ditemukan';
    case 'INVALID_INPUT': return 'Data kurang tepat';
    case 'UPSTREAM_UNAVAILABLE': return 'Server MLBB sedang sibuk';
    case 'UPSTREAM_ERROR': return 'Gagal mengambil data';
    default: return 'Gagal mengambil data';
  }
}

async function fetchJson(url, timeoutMs = 45_000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let res;
    try {
      res = await fetch(url, { signal: controller.signal, cache: 'no-store', headers: { Accept: 'application/json' } });
    } catch (error) {
      if (error?.name === 'AbortError') {
        throw new Error('Waktu permintaan habis. Server MLBB mungkin sedang lambat — coba lagi sebentar lagi.');
      }
      throw new Error('Tidak bisa terhubung ke server lokal. Pastikan jendela start.bat masih terbuka.');
    }
    let payload = null;
    try { payload = await res.json(); } catch { payload = null; }
    if (!res.ok || !payload || payload.ok === false) {
      const error = new Error(payload?.error?.message || `Server lokal membalas dengan kode ${res.status}.`);
      error.code = payload?.error?.code || `HTTP_${res.status}`;
      error.status = res.status;
      throw error;
    }
    return payload;
  } finally {
    clearTimeout(timer);
  }
}

function setLookupLoading(loading) {
  state.loading = loading;
  el.btnLookup.classList.toggle('is-loading', loading);
  el.btnLookup.disabled = loading;
  el.btnLookup.setAttribute('aria-busy', String(loading));
  el.btnLookupLabel.textContent = loading ? 'Mengambil data dari MLBB…' : 'Tampilkan Overlay';
}

async function lookupPlayer() {
  if (!state.active || state.loading) return;
  const active = { ...state.active };

  setLookupLoading(true);
  clearFormError();
  try {
    const query = new URLSearchParams({ id: active.id, zone: active.zone });
    const payload = await fetchJson(`/api/player?${query.toString()}`);
    state.data = payload.data;
    state.meta = payload.meta || {};
    renderResult();
  } catch (error) {
    state.data = null;
    state.meta = null;
    renderResult();
    showFormError(errorTitleFor(error), error.message || 'Terjadi kendala saat mengambil data.');
  } finally {
    setLookupLoading(false);
  }
}

async function lookupDemo() {
  if (state.loading) return;
  state.active = { demo: true };
  saveSettings();
  updateOverlay();

  setLookupLoading(true);
  clearFormError();
  try {
    const payload = await fetchJson('/api/player?demo=1');
    state.data = payload.data;
    state.meta = payload.meta || {};
    renderResult();
  } catch (error) {
    state.data = null;
    state.meta = null;
    renderResult();
    showFormError(errorTitleFor(error), error.message || 'Terjadi kendala saat mengambil data.');
  } finally {
    setLookupLoading(false);
  }
}

/* -------------------------------------------------------------- Result card */

function rankNote(rank) {
  if (rank.key === 'unranked') return 'Belum ada data rank musim ini';
  if (rank.isMythicTier) {
    return rank.nextName
      ? `${fmtInt(rank.stars)} bintang · ${fmtInt(rank.starsToNext)}★ lagi ke ${rank.nextName}`
      : `${fmtInt(rank.stars)} bintang · puncak ranked`;
  }
  return `${rank.stars} / ${rank.starsCap} bintang divisi · ${rank.starsNote}`;
}

function renderResult() {
  const data = state.data;
  if (!data) {
    el.resultCard.hidden = true;
    return;
  }

  const rank = data.rank;
  const mode = MODE_META[state.mode];
  const wr = data.winrate?.[state.mode] || { available: false, matches: 0, wins: 0, losses: 0, rate: 0, mvp: 0 };

  el.resultCard.hidden = false;
  el.resultCard.style.setProperty('--rank-accent', rank.accent);
  el.resultCard.style.setProperty('--rank-accent2', rank.accent2);
  el.resultCard.style.setProperty('--rank-rgb', rank.accentRgb);

  el.resAvatarFallback.textContent = initialOf(data.name);
  if (data.avatar) {
    if (el.resAvatar.dataset.src !== data.avatar) {
      el.resAvatar.dataset.src = data.avatar;
      el.resAvatar.style.visibility = 'visible';
      el.resAvatar.src = data.avatar;
    }
    el.resAvatar.hidden = false;
  } else {
    el.resAvatar.hidden = true;
  }

  el.resName.textContent = data.name || 'Tanpa Nama';
  el.resMeta.textContent = `Lv. ${fmtInt(data.level)} · ID ${data.id} (${data.zone})`;

  el.resRankIcon.src = rank.icon;
  el.resRankIcon.alt = `Emblem ${rank.fullName}`;
  el.resRankName.textContent = rank.fullName;
  el.resRankNote.textContent = rankNote(rank);

  const tiles = [
    { label: `Winrate ${mode.label}`, value: wr.available ? `${fmtRate(wr.rate)}%` : '—', hl: true },
    { label: 'Menang', value: wr.available ? fmtInt(wr.wins) : '—' },
    { label: 'Kalah', value: wr.available ? fmtInt(wr.losses) : '—' },
    { label: 'MVP', value: wr.available ? fmtInt(wr.mvp) : '—' },
    { label: 'Match', value: wr.available ? fmtInt(wr.matches) : '—' },
  ];
  el.resStats.innerHTML = tiles
    .map((tile) => `<div class="rstat${tile.hl ? ' rstat--hl' : ''}"><span>${escapeHtml(tile.label)}</span><strong>${escapeHtml(tile.value)}</strong></div>`)
    .join('');

  const meta = state.meta || {};
  const source = data.source === 'demo' ? 'Data contoh (demo)' : 'Sumber: sesi tamu MLBB';
  const speed = meta.cached ? 'cache lokal' : `diambil ${fmtInt(meta.fetchMs)} ms`;
  el.resFetch.textContent = `${source} · ${speed}`;
  el.resUpdated.textContent = `Diperbarui ${timeHM(data.fetchedAt)}`;

  const warnings = [];
  if (meta.stale) warnings.push('Data terbaru gagal diambil — menampilkan data terakhir yang tersimpan.');
  if (meta.warning) warnings.push(meta.warning);
  if (!wr.available) warnings.push(`Belum ada data match untuk mode ${mode.label}. Coba pilih mode lain.`);
  el.resWarn.hidden = warnings.length === 0;
  el.resWarn.textContent = warnings.join(' ');
}

/* ------------------------------------------------------------- Overlay URL */

function buildOverlayUrl() {
  if (!state.active) return '';
  const query = new URLSearchParams();
  if (state.active.demo) {
    query.set('demo', '1');
  } else {
    query.set('id', state.active.id);
    query.set('zone', state.active.zone);
  }
  query.set('mode', state.mode);
  query.set('layout', state.layout);
  query.set('refresh', String(state.refresh));
  const hidden = HIDE_KEYS.filter((key) => state.hide.has(key));
  if (hidden.length) query.set('hide', hidden.join(','));
  return `${location.origin}/overlay?${query.toString()}`;
}

function fitPreview() {
  const dims = LAYOUTS[state.layout];
  const style = getComputedStyle(el.previewStage);
  const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
  const available = Math.max(140, el.previewStage.clientWidth - padX);
  const scale = Math.min(1, available / dims.w);
  const frame = el.previewFrame;
  frame.style.width = `${dims.w}px`;
  frame.style.height = `${dims.h}px`;
  frame.style.transform = `scale(${scale})`;
  el.previewHolder.style.width = `${Math.round(dims.w * scale)}px`;
  el.previewHolder.style.height = `${Math.round(dims.h * scale)}px`;
}

function queueFitPreview() {
  if (previewFitQueued) return;
  previewFitQueued = true;
  requestAnimationFrame(() => {
    previewFitQueued = false;
    fitPreview();
  });
}

function updateOverlay() {
  const url = buildOverlayUrl();
  const hasUrl = Boolean(url);
  const dims = LAYOUTS[state.layout];

  el.overlayUrl.value = url;
  el.overlayUrl.title = url;
  el.btnCopyUrl.disabled = !hasUrl;
  el.btnCopyIcon.disabled = !hasUrl;
  el.btnOpenOverlay.href = url || '/overlay';
  el.btnOpenOverlay.setAttribute('aria-disabled', String(!hasUrl));

  el.obsDims.textContent = `${dims.w} × ${dims.h} px`;
  el.previewDims.textContent = `${dims.w} × ${dims.h} px`;
  el.obsRefresh.textContent = `${state.refresh} detik`;

  const frameSrc = url || `${location.origin}/overlay`;
  el.previewAddr.textContent = url ? `/overlay?${new URL(url).searchParams.toString()}` : '/overlay';
  el.previewAddr.title = frameSrc;
  if (el.previewFrame.dataset.src !== frameSrc) {
    el.previewFrame.dataset.src = frameSrc;
    el.previewFrame.src = frameSrc;
  }

  fitPreview();
}

function syncControls() {
  for (const group of $$('.segmented[data-control]')) {
    const control = group.dataset.control;
    const current = control === 'mode' ? state.mode
      : control === 'layout' ? state.layout
        : control === 'refresh' ? String(state.refresh)
          : state.backdrop;
    for (const button of $$('.seg', group)) {
      const active = button.dataset.value === current;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    }
  }
  for (const input of $$('.toggles input[data-hide]')) {
    input.checked = !state.hide.has(input.dataset.hide);
  }
  el.previewStage.dataset.backdrop = state.backdrop;
}

function handleSegmented(button) {
  const group = button.closest('.segmented');
  const control = group?.dataset.control;
  const value = button.dataset.value;
  if (!control || value == null) return;

  if (control === 'mode') {
    if (!MODES.includes(value) || state.mode === value) return;
    state.mode = value;
    saveSettings();
    syncControls();
    renderResult();
    updateOverlay();
    return;
  }
  if (control === 'layout') {
    if (!(value in LAYOUTS) || state.layout === value) return;
    state.layout = value;
  } else if (control === 'refresh') {
    const next = Number(value);
    if (!REFRESH_OPTIONS.includes(next) || state.refresh === next) return;
    state.refresh = next;
  } else if (control === 'backdrop') {
    if (!BACKDROPS.includes(value) || state.backdrop === value) return;
    state.backdrop = value;
    saveSettings();
    syncControls();
    return;
  } else {
    return;
  }

  saveSettings();
  syncControls();
  updateOverlay();
}

/* ------------------------------------------------------------------- Copy */

async function handleCopy() {
  const url = el.overlayUrl.value;
  if (!url) return;
  const ok = await copyText(url);
  if (!ok) {
    el.overlayUrl.focus();
    el.overlayUrl.select();
    toast('Gagal menyalin otomatis — URL sudah diseleksi, tekan Ctrl+C.', 'err');
    return;
  }
  toast('URL overlay tersalin! Tempel di Browser Source OBS.', 'ok');
  el.btnCopyUrlLabel.textContent = 'Tersalin!';
  clearTimeout(copyLabelTimer);
  copyLabelTimer = setTimeout(() => {
    el.btnCopyUrlLabel.textContent = 'Salin URL Overlay';
  }, 1800);
}

/* -------------------------------------------------------------- Rank strip */

async function loadRanks() {
  try {
    const payload = await fetchJson('/api/ranks', 10_000);
    const ranks = payload.data || [];
    if (!Array.isArray(ranks) || !ranks.length) throw new Error('Data rank kosong.');
    el.rankStrip.innerHTML = ranks.map((rank) => `
      <a class="rank-mini" href="/ranks#rank-${escapeHtml(rank.key)}" style="--accent: ${rank.accent}; --accent-2: ${rank.accent2}; --accent-rgb: ${rank.accentRgb};" title="${escapeHtml(rank.name)} — ${escapeHtml(rank.rangeLabel)}">
        <span class="rank-mini__num">${String(rank.tierNumber).padStart(2, '0')}</span>
        <span class="rank-mini__art"><img src="${escapeHtml(rank.icon)}" alt="Emblem rank ${escapeHtml(rank.name)}" width="256" height="256" loading="lazy" draggable="false"></span>
        <strong>${escapeHtml(rank.name)}</strong>
        <small>${escapeHtml(rank.chip)}</small>
      </a>`).join('');
  } catch {
    el.rankStrip.innerHTML = '<div class="rank-strip__error">Daftar rank gagal dimuat dari server lokal. Muat ulang halaman untuk mencoba lagi.</div>';
  }
}

/* ----------------------------------------------------------------- Health */

async function checkHealth() {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) throw new Error('unhealthy');
    el.serverPill.classList.remove('is-off');
    el.serverPillText.textContent = 'Server lokal aktif';
  } catch {
    el.serverPill.classList.add('is-off');
    el.serverPillText.textContent = 'Server tidak merespons';
  }
}

/* ---------------------------------------------------------------- Binding */

function bindEvents() {
  el.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.loading) return;

    const result = readForm();
    if (result.error) {
      showFormError('Periksa lagi data akun', result.error);
      result.focus?.focus();
      return;
    }

    const changed = !state.active || state.active.id !== result.id || state.active.zone !== result.zone;
    state.active = { id: result.id, zone: result.zone };
    if (changed) {
      state.data = null;
      state.meta = null;
      renderResult();
    }
    clearFormError();
    saveSettings();
    updateOverlay();
    lookupPlayer();
  });

  el.inputId.addEventListener('input', () => applyIdInput());
  el.inputId.addEventListener('paste', (event) => {
    const text = (event.clipboardData || window.clipboardData)?.getData('text') || '';
    const parsed = parseCombined(text);
    if (!parsed) return; // biarkan paste biasa diproses oleh handler input
    event.preventDefault();
    el.inputId.value = parsed.id;
    el.inputZone.value = parsed.zone;
    resetFieldErrors();
    clearFormError();
    if (!state.loading) el.form.requestSubmit();
  });
  el.inputZone.addEventListener('input', applyZoneInput);

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const seg = target.closest('.seg');
    if (seg) {
      handleSegmented(seg);
      return;
    }

    const sample = target.closest('.sample-chip');
    if (sample) {
      if (state.loading) {
        toast('Tunggu data sebelumnya selesai dimuat…', 'err');
        return;
      }
      const sampleValue = String(sample.dataset.sample || '');
      if (sampleValue === 'demo') {
        el.inputId.value = '';
        el.inputZone.value = '';
        resetFieldErrors();
        clearFormError();
        lookupDemo();
        return;
      }
      const [id, zone] = sampleValue.split(':');
      if (!id || !zone) return;
      el.inputId.value = id;
      el.inputZone.value = zone;
      resetFieldErrors();
      clearFormError();
      el.form.requestSubmit();
    }
  });

  for (const input of $$('.toggles input[data-hide]')) {
    input.addEventListener('change', () => {
      const key = input.dataset.hide;
      if (!HIDE_KEYS.includes(key)) return;
      if (input.checked) state.hide.delete(key);
      else state.hide.add(key);
      saveSettings();
      updateOverlay();
    });
  }

  el.btnCopyUrl.addEventListener('click', handleCopy);
  el.btnCopyIcon.addEventListener('click', handleCopy);
  el.btnOpenOverlay.addEventListener('click', (event) => {
    if (!buildOverlayUrl()) event.preventDefault();
  });

  el.btnReloadPreview.addEventListener('click', () => {
    el.btnReloadPreview.classList.add('is-spinning');
    setTimeout(() => el.btnReloadPreview.classList.remove('is-spinning'), 700);
    try {
      el.previewFrame.contentWindow.location.reload();
    } catch {
      const src = el.previewFrame.dataset.src || `${location.origin}/overlay`;
      el.previewFrame.src = src;
    }
  });

  el.resAvatar.addEventListener('error', () => { el.resAvatar.style.visibility = 'hidden'; });
  el.resAvatar.addEventListener('load', () => { el.resAvatar.style.visibility = 'visible'; });

  el.overlayUrl.addEventListener('focus', () => el.overlayUrl.select());

  if ('ResizeObserver' in window) {
    new ResizeObserver(queueFitPreview).observe(el.previewStage);
  } else {
    window.addEventListener('resize', queueFitPreview);
  }
}

/* -------------------------------------------------------------------- Init */

function init() {
  loadSettings();
  if (state.active && !state.active.demo) {
    el.inputId.value = state.active.id;
    el.inputZone.value = state.active.zone;
  }
  syncControls();
  bindEvents();
  updateOverlay();

  loadRanks();
  checkHealth();
  setInterval(checkHealth, 30_000);

  if (state.active) {
    if (state.active.demo) lookupDemo();
    else lookupPlayer();
  }
}

init();
