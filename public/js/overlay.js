import {
  $, clamp, fmtInt, fmtRate, starSvg, initialOf, timeHM, MODE_META, HIDE_OPTIONS,
} from './common.js';

const stage = $('#stage');
const params = new URLSearchParams(location.search);

const VALID_MODES = ['ranked', 'overall', 'classic'];
const VALID_LAYOUTS = ['wide', 'card', 'mini'];
const HIDE_KEYS = HIDE_OPTIONS.map((option) => option.key);
const digits = (value) => String(value ?? '').replace(/\D/g, '');

const rawId = params.get('id');
const rawZone = params.get('zone') ?? params.get('server');

const cfg = {
  id: digits(rawId),
  zone: digits(rawZone),
  mode: VALID_MODES.includes(params.get('mode')) ? params.get('mode') : 'ranked',
  layout: VALID_LAYOUTS.includes(params.get('layout')) ? params.get('layout') : 'wide',
  refresh: Math.max(20, Math.min(600, Math.round(Number(params.get('refresh')) || 60))),
  demo: params.get('demo') === '1',
  hide: new Set(
    String(params.get('hide') || '')
      .split(',')
      .map((key) => key.trim().toLowerCase())
      .filter((key) => HIDE_KEYS.includes(key)),
  ),
};

stage.dataset.layout = cfg.layout;
stage.dataset.mode = cfg.mode;
for (const key of HIDE_KEYS) stage.classList.toggle(`hide-${key}`, cfg.hide.has(key));

const ICONS = {
  star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.3l2.95 5.97 6.6.96-4.77 4.66 1.12 6.56L12 17.36l-5.9 3.09 1.12-6.56L2.45 9.23l6.6-.96L12 2.3z"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4l9.2 16H2.8L12 4z"/><path d="M12 10v4.2"/><circle cx="12" cy="17.2" r=".7" fill="currentColor" stroke="none"/></svg>',
};

let hud = null;
let refs = null;
let player = null;
let timer = null;
let controller = null;
let loading = false;
let running = false;
let stopped = false;

/* ------------------------------------------------------------------ Notice */

function showNotice({ kind = 'info', title, message, code, hint, action }) {
  const box = document.createElement('div');
  box.className = `notice notice--${kind}`;

  const icon = document.createElement('div');
  icon.className = 'notice__icon';
  if (kind === 'loading') icon.innerHTML = '<span class="notice__spinner" aria-hidden="true"></span>';
  else if (kind === 'error') icon.innerHTML = ICONS.alert;
  else icon.innerHTML = ICONS.star;

  const body = document.createElement('div');
  body.className = 'notice__body';
  const heading = document.createElement('h2');
  heading.textContent = title;
  body.append(heading);

  if (message) {
    const p = document.createElement('p');
    p.textContent = message;
    body.append(p);
  }
  if (code) {
    const pre = document.createElement('code');
    pre.className = 'notice__code';
    pre.textContent = code;
    body.append(pre);
  }
  if (hint) {
    const p = document.createElement('p');
    p.className = 'notice__hint';
    p.textContent = hint;
    body.append(p);
  }
  if (action) {
    const link = document.createElement('a');
    link.className = 'notice__link';
    link.href = action.href;
    link.textContent = action.label;
    link.target = '_blank';
    link.rel = 'noopener';
    body.append(link);
  }

  box.append(icon, body);
  stage.replaceChildren(box);
  stage.dataset.state = kind;
  hud = null;
  refs = null;
}

/* --------------------------------------------------------------------- HUD */

function createHud() {
  const wrap = document.createElement('article');
  wrap.className = 'hud';
  wrap.innerHTML = `
    <div class="hud__decor" aria-hidden="true"><i class="decor-glow"></i><i class="decor-hatch"></i><i class="decor-scan"></i></div>
    <i class="hud__bracket hud__bracket--tl" aria-hidden="true"></i>
    <i class="hud__bracket hud__bracket--br" aria-hidden="true"></i>
    <div class="hud__meta">
      <span class="live" data-ref="live"><i></i><span data-ref="liveText">LIVE</span></span>
      <span class="upd" data-ref="upd">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg>
        <span data-ref="updText">Diperbarui —</span>
      </span>
    </div>
    <div class="hud__emblem">
      <span class="emblem-burst" aria-hidden="true"></span>
      <span class="emblem-halo" aria-hidden="true"></span>
      <img class="emblem" data-ref="emblem" alt="" draggable="false" decoding="async">
    </div>
    <div class="hud__identity">
      <div class="id-row">
        <span class="avatar">
          <span class="avatar__fallback" data-ref="avatarFallback">?</span>
          <img data-ref="avatarImg" alt="" referrerpolicy="no-referrer" decoding="async">
        </span>
        <div class="id-text">
          <h1 class="name" data-ref="name">—</h1>
          <div class="id-sub"><span class="lvl" data-ref="level">LV —</span></div>
        </div>
      </div>
      <div class="rank-row">
        <span class="rank-name" data-ref="rankName">—</span>
        <span class="rank-div" data-ref="rankDiv" hidden></span>
      </div>
      <div class="stars-line" data-ref="starsLine"></div>
      <div class="progress" data-ref="progress">
        <div class="progress__track"><div class="progress__fill" data-ref="progFill"></div></div>
        <div class="progress__labels">
          <span data-ref="progNote">—</span>
          <span class="progress__count" data-ref="progCount">—</span>
        </div>
      </div>
    </div>
    <div class="hud__wr">
      <div class="wr-head" data-ref="wrHead">WINRATE RANKED</div>
      <div class="ring" data-ref="ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style="stop-color: var(--accent)"/>
              <stop offset="1" style="stop-color: var(--accent-2)"/>
            </linearGradient>
          </defs>
          <circle class="ring__bg" cx="60" cy="60" r="52"/>
          <circle class="ring__val" data-ref="ringVal" cx="60" cy="60" r="52" pathLength="100"/>
        </svg>
        <div class="ring__center">
          <span class="ring__value"><span class="ring__num" data-ref="wrValue">—</span><span class="ring__pct" data-ref="wrPct">%</span></span>
        </div>
      </div>
      <div class="wr-foot" data-ref="wrFoot">—</div>
    </div>`;

  const get = (name) => wrap.querySelector(`[data-ref="${name}"]`);
  refs = {
    emblem: get('emblem'),
    avatarImg: get('avatarImg'),
    avatarFallback: get('avatarFallback'),
    name: get('name'),
    level: get('level'),
    rankName: get('rankName'),
    rankDiv: get('rankDiv'),
    starsLine: get('starsLine'),
    progress: get('progress'),
    progFill: get('progFill'),
    progNote: get('progNote'),
    progCount: get('progCount'),
    wrHead: get('wrHead'),
    ring: get('ring'),
    ringVal: get('ringVal'),
    wrValue: get('wrValue'),
    wrPct: get('wrPct'),
    wrFoot: get('wrFoot'),
    live: get('live'),
    liveText: get('liveText'),
    upd: get('upd'),
    updText: get('updText'),
  };

  refs.avatarImg.addEventListener('load', () => { refs.avatarImg.style.visibility = 'visible'; });
  refs.avatarImg.addEventListener('error', () => { refs.avatarImg.style.visibility = 'hidden'; });

  stage.replaceChildren(wrap);
  stage.dataset.state = 'ready';
  hud = wrap;
}

function fillStars(rank) {
  if (rank.isMythicTier) {
    refs.starsLine.innerHTML = `<span class="stars-big">${starSvg('star--big')}<span class="stars-big__num">${fmtInt(rank.stars)}</span><small>bintang</small></span>`;
    return;
  }
  if (rank.key === 'unranked') {
    refs.starsLine.innerHTML = '<span class="stars-none">Belum ada data rank musim ini</span>';
    return;
  }
  const cap = Math.max(1, Number(rank.starsCap) || 0);
  const filled = clamp(Math.round(Number(rank.stars) || 0), 0, cap);
  let icons = '';
  for (let i = 0; i < cap; i += 1) {
    icons += `<span class="star-slot${i < filled ? ' is-on' : ''}">${starSvg()}</span>`;
  }
  refs.starsLine.innerHTML = `<span class="stars-icons" role="img" aria-label="${filled} dari ${cap} bintang">${icons}</span><small class="stars-caption">${filled} / ${cap} bintang</small>`;
}

function modeStats(data, mode) {
  const wr = data?.winrate?.[mode];
  if (wr && typeof wr === 'object') return wr;
  return { available: false, matches: 0, wins: 0, losses: 0, rate: 0, mvp: 0 };
}

function fillHud(data, meta) {
  const rank = data.rank;
  const modeInfo = MODE_META[cfg.mode];

  stage.style.setProperty('--accent', rank.accent);
  stage.style.setProperty('--accent-2', rank.accent2);
  stage.style.setProperty('--accent-rgb', rank.accentRgb);
  stage.dataset.rank = rank.key;

  refs.liveText.textContent = cfg.demo ? 'DEMO' : 'LIVE';
  refs.emblem.src = rank.icon;
  refs.emblem.alt = `Emblem rank ${rank.fullName}`;

  refs.name.textContent = data.name || 'Tanpa Nama';
  refs.name.title = data.name || '';
  refs.level.textContent = `LV ${fmtInt(data.level)}`;
  refs.avatarFallback.textContent = initialOf(data.name);

  if (data.avatar) {
    if (refs.avatarImg.dataset.src !== data.avatar) {
      refs.avatarImg.dataset.src = data.avatar;
      refs.avatarImg.style.visibility = 'visible';
      refs.avatarImg.src = data.avatar;
    }
    refs.avatarImg.hidden = false;
  } else {
    refs.avatarImg.hidden = true;
  }

  refs.rankName.textContent = rank.name;
  refs.rankName.title = rank.fullName;
  refs.rankDiv.hidden = !rank.division;
  refs.rankDiv.textContent = rank.division || '';

  fillStars(rank);

  const showProgress = rank.key !== 'unranked';
  refs.progress.hidden = !showProgress;
  if (showProgress) {
    refs.progNote.textContent = rank.starsNote;
    refs.progNote.title = rank.starsNote;
    if (rank.isMythicTier) {
      // Bar mengukur progres di dalam tier saat ini (mis. 62★ di Glory = 12/50).
      if (rank.starsCap == null) {
        refs.progCount.textContent = `${fmtInt(rank.stars)} ★`;
      } else {
        const floor = Number(rank.starsFloor) || 0;
        refs.progCount.textContent = `${fmtInt(Math.max(0, rank.stars - floor))} / ${fmtInt(rank.starsCap - floor)} ★`;
      }
    } else {
      refs.progCount.textContent = `${fmtInt(rank.stars)} / ${fmtInt(rank.starsCap)} ★`;
    }
  }

  const wr = modeStats(data, cfg.mode);
  refs.wrHead.textContent = `WINRATE ${modeInfo.short}`;
  refs.ring.classList.remove('is-empty');
  if (wr.available) {
    refs.wrValue.textContent = fmtRate(wr.rate);
    refs.wrPct.hidden = false;
    refs.wrFoot.innerHTML = `<b>${fmtInt(wr.wins)}W</b><span>·</span><b>${fmtInt(wr.losses)}L</b>`;
    refs.wrFoot.title = `${fmtInt(wr.matches)} match ${modeInfo.label} · ${fmtInt(wr.wins)} menang, ${fmtInt(wr.losses)} kalah`;
    refs.wrFoot.setAttribute('aria-label', refs.wrFoot.title);
  } else {
    refs.wrValue.textContent = '—';
    refs.wrPct.hidden = true;
    refs.ring.classList.add('is-empty');
    refs.wrFoot.textContent = 'Belum ada match';
    refs.wrFoot.removeAttribute('title');
    refs.wrFoot.removeAttribute('aria-label');
  }

  // Data lama dari cache (meta.stale) ditandai dengan jelas di overlay.
  const stale = !!meta?.stale && !!meta?.warning;
  refs.upd.classList.toggle('is-warn', stale);
  refs.updText.textContent = stale ? 'Gagal memperbarui' : `Diperbarui ${timeHM(data.fetchedAt)}`;
  refs.upd.title = meta?.warning || 'Waktu data diambil dari server MLBB';
}

function applyGauges(data) {
  if (!refs) return;
  const progress = clamp(Number(data.rank?.progress) || 0, 0, 100);
  refs.progFill.style.width = `${progress}%`;
  const wr = modeStats(data, cfg.mode);
  const rate = wr.available ? clamp(Number(wr.rate) || 0, 0, 100) : 0;
  refs.ringVal.style.strokeDashoffset = String(100 - rate);
}

function markStale(message) {
  if (!refs) return;
  refs.upd.classList.add('is-warn');
  refs.updText.textContent = 'Gagal memperbarui';
  refs.upd.title = message || 'Gagal memperbarui data — menampilkan data terakhir.';
}

function renderPlayer(data, meta, fresh) {
  if (!hud) {
    createHud();
    fillHud(data, meta);
    applyGauges(data); // nilai awal (0%) lalu dianimasikan di frame berikutnya
    requestAnimationFrame(() => requestAnimationFrame(() => applyGauges(data)));
    return;
  }
  fillHud(data, meta);
  applyGauges(data);
}

/* ------------------------------------------------------------------ Fetch */

function endpoint() {
  if (cfg.demo) return '/api/player?demo=1';
  const query = new URLSearchParams({ id: cfg.id, zone: cfg.zone });
  return `/api/player?${query.toString()}`;
}

function schedule(ms) {
  clearTimeout(timer);
  timer = null;
  if (stopped || !running || document.hidden) return;
  timer = setTimeout(() => { timer = null; load(); }, ms);
}

function retryDelayFor(code) {
  if (code === 'INVALID_INPUT') return 0;
  if (code === 'ACCOUNT_NOT_FOUND') return 60_000;
  return Math.max(20_000, Math.min(cfg.refresh, 30) * 1000);
}

async function load() {
  if (stopped || loading || !running) return;
  loading = true;
  clearTimeout(timer);
  timer = null;

  if (!player) {
    showNotice({
      kind: 'loading',
      title: 'Memuat data pemain…',
      message: `Menghubungi server MLBB untuk Role ID ${cfg.id} (${cfg.zone}).`,
      hint: 'Biasanya selesai dalam 1–3 detik.',
    });
  }

  controller = new AbortController();
  const abortTimer = setTimeout(() => controller.abort(), 45_000);

  try {
    const res = await fetch(endpoint(), {
      signal: controller.signal,
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    let payload = null;
    try { payload = await res.json(); } catch { payload = null; }

    if (!res.ok || !payload || payload.ok === false || !payload.data) {
      const error = new Error(payload?.error?.message || `Server lokal membalas dengan kode ${res.status}.`);
      error.code = payload?.error?.code || `HTTP_${res.status}`;
      throw error;
    }

    const fresh = !player;
    player = payload.data;
    renderPlayer(player, payload.meta || {}, fresh);
    schedule(cfg.refresh * 1000);
  } catch (error) {
    const aborted = error?.name === 'AbortError';
    const code = aborted ? 'TIMEOUT' : (error?.code || 'NETWORK_ERROR');
    const message = aborted
      ? 'Waktu permintaan habis. Server MLBB mungkin sedang lambat.'
      : (error?.message || 'Tidak dapat terhubung ke server lokal. Pastikan jendela start.bat masih terbuka.');

    if (player) {
      markStale(message);
      schedule(20_000);
    } else {
      const delay = retryDelayFor(code);
      running = delay > 0;
      showNotice({
        kind: 'error',
        title: 'Gagal memuat data pemain',
        message,
        hint: delay > 0
          ? 'Mencoba lagi otomatis dalam beberapa saat.'
          : 'Periksa kembali URL overlay atau atur ulang dari panel kontrol.',
        action: { href: '/', label: 'Buka panel kontrol →' },
      });
      if (delay > 0) schedule(delay);
    }
  } finally {
    clearTimeout(abortTimer);
    loading = false;
    controller = null;
  }
}

/* -------------------------------------------------------------------- Init */

function init() {
  if (!cfg.demo) {
    const missingId = !rawId || !String(rawId).trim();
    const missingZone = !rawZone || !String(rawZone).trim();

    if (missingId && missingZone) {
      showNotice({
        kind: 'setup',
        title: 'Overlay MLBB siap dipasang',
        message: 'Tambahkan Role ID dan Server ID MLBB di URL overlay, atau atur lewat panel kontrol.',
        code: '?id=123456789&zone=1234',
        action: { href: '/', label: 'Buka panel kontrol →' },
      });
      return;
    }
    if (!/^\d{4,15}$/.test(cfg.id) || !/^\d{1,7}$/.test(cfg.zone)) {
      showNotice({
        kind: 'error',
        title: 'URL overlay belum lengkap',
        message: 'Role ID harus 4–15 angka dan Server ID (zone) 1–7 angka.',
        code: '?id=123456789&zone=1234',
        action: { href: '/', label: 'Buka panel kontrol →' },
      });
      return;
    }
  }

  running = true;
  load();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearTimeout(timer);
    timer = null;
  } else if (running && !loading && !timer) {
    load();
  }
});

window.addEventListener('pagehide', () => {
  stopped = true;
  clearTimeout(timer);
  if (controller) controller.abort();
});

init();
