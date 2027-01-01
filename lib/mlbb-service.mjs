import fs from 'node:fs';
import path from 'node:path';
import * as mlbb from './mlbb-stalk.mjs';
import { normalizeRank } from './ranks.mjs';

const AVATAR_BASE = 'https://akmpicture.youngjoygame.com/';
// Login normal ~0,6–1,9 dtk. Timeout 4,5 dtk per langkah protokol sudah longgar;
// bila server MLBB sedang membatasi (rate limit), percobaan panjang tidak menolong
// dan hanya membuat pengguna menunggu — lebih baik gagal cepat lalu pakai cache.
const LOGIN_TIMEOUT_MS = 4500;
// Satu percobaan login; retry internal protokol (CONNECT 2x, ROLE_INIT 3x) sudah ada.
const LOGIN_RETRIES = 1;
const LOGIN_RETRY_DELAY_MS = 800;
// Respons profil normal ~100–300 ms; sesekali bisa >1 dtk saat server sibuk.
const PROFILE_TIMEOUT_MS = 2800;
// gameStats sudah mencoba ulang 3x di lapisan protokol (3 × timeout + 2 × jeda).
const STATS_TIMEOUT_MS = 2500;
// Berapa kali sesi baru dicoba bila profil tidak menjawab / koneksi ditutup.
const PROFILE_ATTEMPTS = 2;
const FORCE_MIN_AGE_MS = 5000;
const STATS_WARNING = 'Statistik pertandingan gagal dimuat — winrate belum tersedia. Coba muat ulang beberapa saat lagi.';
const STATS_STALE_WARNING = 'Statistik pertandingan gagal diperbarui — menampilkan winrate terakhir yang tersimpan.';

/**
 * Gagal mengambil statistik (mis. timeout) tidak boleh menghapus winrate yang
 * sudah pernah berhasil diambil. Profil tetap diperbarui, statistik memakai
 * data tersimpan sebelumnya.
 */
export function keepPreviousStats(previous, fresh) {
  if (fresh?.hasStats) return fresh;
  if (previous?.data?.hasStats) {
    return { ...fresh, winrate: previous.data.winrate, hasStats: true };
  }
  return fresh;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class ServiceError extends Error {
  constructor(message, code = 'UPSTREAM_ERROR', status = 502) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
    this.status = status;
  }
}

function buildMode(matches, wins, mvp) {
  const m = Math.max(0, Math.floor(Number(matches) || 0));
  const w = Math.min(m, Math.max(0, Math.floor(Number(wins) || 0)));
  const l = Math.max(0, m - w);
  return {
    available: m > 0,
    matches: m,
    wins: w,
    losses: l,
    rate: m > 0 ? Math.round((w / m) * 1000) / 10 : 0,
    mvp: Math.max(0, Math.floor(Number(mvp) || 0)),
  };
}

function normalizeWinrate(stats) {
  const byType = (stats && stats.byType) || {};
  const rankedRaw = byType['2'] || null;
  const classicRaw = byType['1'] || null;
  const hasStats = !!stats && Number.isFinite(Number(stats.totalMatches));

  return {
    ranked: buildMode(rankedRaw?.matches, rankedRaw?.wins, rankedRaw?.mvp),
    overall: hasStats ? buildMode(stats.totalMatches, stats.wins, stats.mvp) : buildMode(0, 0, 0),
    classic: buildMode(classicRaw?.matches, classicRaw?.wins, classicRaw?.mvp),
  };
}

export function normalizePlayer(profile, stats, { roleId, zoneId, fetchedAtMs, fetchMs = 0 }) {
  const facePath = typeof profile.facePath === 'string' ? profile.facePath.replace(/^\/+/, '') : '';
  const rateSource = profile.rankLevel ?? profile.rank?.level ?? 0;

  return {
    id: String(profile.roleId ?? roleId),
    zone: String(profile.zoneId ?? zoneId),
    name: profile.name || 'Tanpa Nama',
    level: Math.max(0, Math.floor(Number(profile.level) || 0)),
    country: (profile.countryCode || '').toUpperCase() || null,
    avatar: facePath ? `${AVATAR_BASE}${facePath}` : null,
    rank: normalizeRank(rateSource),
    winrate: normalizeWinrate(stats),
    hasStats: !!stats,
    fetchedAt: new Date(fetchedAtMs).toISOString(),
    fetchedAtMs,
    fetchMs: Math.round(fetchMs),
    source: 'Moonton in-game guest session',
  };
}

const NOT_FOUND_MESSAGE = 'Akun tidak ditemukan atau Server ID tidak cocok. Periksa lagi Role ID dan Server ID dari profil MLBB kamu (contoh format: 123456789 (1234)), lalu coba lagi.';

/**
 * Service dengan antrean serial, sesi tamu sekali pakai, dan cache memori + disk.
 *
 * Catatan protokol: server game MLBB menutup koneksi sesi tamu setelah ±5–6 detik
 * tanpa aktivitas, dan sesi tamu tidak bisa dipakai untuk query pemain lain.
 * Karena itu setiap lookup yang tidak kena cache membuka sesi baru:
 * login → profil → statistik → tutup (± 1–1,5 detik).
 *
 * Kata sandi / OTP akun tidak pernah diminta — hanya data publik dalam game.
 */
export class MlbbService {
  constructor({ cacheFile, ttlMs = 60000, logger = console.log } = {}) {
    this.cacheFile = cacheFile;
    this.ttlMs = Math.max(15000, Number(ttlMs) || 60000);
    this.logger = typeof logger === 'function' ? logger : () => {};
    this.cache = new Map();
    this.inFlight = new Map();
    this.queue = Promise.resolve();
    this.lastLoginAt = 0;
    this._saveTimer = null;
    this._loadCache();
  }

  log(...args) {
    try { this.logger(...args); } catch { /* ignore */ }
  }

  _loadCache() {
    if (!this.cacheFile) return;
    try {
      const raw = JSON.parse(fs.readFileSync(this.cacheFile, 'utf8'));
      const entries = raw && typeof raw === 'object' ? raw.entries || {} : {};
      for (const [key, entry] of Object.entries(entries)) {
        if (entry && entry.data && entry.data.rank && Number.isFinite(Number(entry.fetchedAt))) {
          this.cache.set(key, {
            data: entry.data,
            fetchedAt: Number(entry.fetchedAt),
            fetchMs: Number(entry.fetchMs) || 0,
            ...(entry.warning ? { warning: String(entry.warning) } : {}),
          });
        }
      }
    } catch { /* cache belum ada / rusak — mulai kosong */ }
  }

  _persistSoon() {
    if (!this.cacheFile || this._saveTimer) return;
    this._saveTimer = setTimeout(() => {
      this._saveTimer = null;
      this._persistNow();
    }, 250);
    if (typeof this._saveTimer.unref === 'function') this._saveTimer.unref();
  }

  _persistNow() {
    if (!this.cacheFile) return;
    try {
      const pairs = [...this.cache.entries()]
        .sort((a, b) => b[1].fetchedAt - a[1].fetchedAt)
        .slice(0, 150);
      const entries = Object.fromEntries(pairs.map(([k, v]) => [k, {
        data: v.data,
        fetchedAt: v.fetchedAt,
        fetchMs: v.fetchMs || 0,
        ...(v.warning ? { warning: v.warning } : {}),
      }]));
      fs.mkdirSync(path.dirname(this.cacheFile), { recursive: true });
      fs.writeFileSync(this.cacheFile, JSON.stringify({ version: 1, savedAt: Date.now(), entries }));
    } catch (error) {
      this.log('[cache] gagal menyimpan:', error.message);
    }
  }

  enqueue(task) {
    const run = this.queue.then(task, task);
    this.queue = run.then(() => undefined, () => undefined);
    return run;
  }

  async _login() {
    // Beri jeda kecil bila login sebelumnya baru saja terjadi, supaya tidak
    // menabrak rate limit server login saat beberapa permintaan beruntun.
    const since = Date.now() - this.lastLoginAt;
    if (since >= 0 && since < 350) await sleep(350 - since);
    this.lastLoginAt = Date.now();
    const session = await mlbb.guestLogin({
      timeout: LOGIN_TIMEOUT_MS,
      loginRetries: LOGIN_RETRIES,
      loginRetryDelay: LOGIN_RETRY_DELAY_MS,
    });
    return session;
  }

  /**
   * Buka sesi baru → ambil profil → statistik → tutup sesi.
   * Melempar ServiceError bila gagal.
   */
  async _fetchFresh(roleId, zoneId, key) {
    const started = Date.now();
    let attempt = 0;

    for (;;) {
      const loginStarted = Date.now();
      let session;
      try {
        session = await this._login();
      } catch (error) {
        this.log(`[mlbb] login gagal (${key}): ${error.message}`);
        throw new ServiceError(
          'Server login MLBB sedang tidak bisa dihubungi. Periksa koneksi internet, lalu coba lagi beberapa saat lagi.',
          'UPSTREAM_UNAVAILABLE',
          503,
        );
      }
      const loginMs = Date.now() - loginStarted;
      this.log(`[mlbb] sesi tamu terhubung (${session.auth?.host || '?'}:${session.auth?.port || '?'}) ${loginMs}ms`);

      try {
        session.timeout = PROFILE_TIMEOUT_MS;
        let profile;
        try {
          profile = await mlbb.gameProfile(session, roleId, zoneId);
        } catch (error) {
          // Server MLBB kadang tidak menjawab / menutup sesi walau login sukses,
          // jadi selalu coba sekali lagi dengan sesi baru sebelum menyimpulkan
          // akun tidak ditemukan. ID/zone yang salah akan gagal di kedua sesi.
          const worthRetry = attempt < PROFILE_ATTEMPTS - 1;
          this.log(`[mlbb] profil ${key} gagal (${error.message}, login ${loginMs}ms)${worthRetry ? ' → coba sesi baru' : ''}`);
          if (worthRetry) { attempt += 1; continue; }
          throw new ServiceError(NOT_FOUND_MESSAGE, 'ACCOUNT_NOT_FOUND', 404);
        }

        let stats = null;
        session.timeout = STATS_TIMEOUT_MS;
        try {
          stats = await mlbb.gameStats(session, roleId, zoneId);
        } catch (error) {
          this.log(`[mlbb] statistik ${key} gagal: ${error.message}`);
        }

        const finished = Date.now();
        const data = normalizePlayer(profile, stats, {
          roleId, zoneId, fetchedAtMs: finished, fetchMs: finished - started,
        });
        return { data, statsOk: !!stats, fetchMs: finished - started };
      } finally {
        try { mlbb.closeSession(session); } catch { /* ignore */ }
      }
    }
  }

  _wrap(entry, meta) {
    const warning = meta.warning || entry.warning || undefined;
    return {
      data: entry.data,
      meta: {
        cached: !!meta.cached,
        stale: !!meta.stale,
        ageMs: Math.max(0, Number(meta.ageMs) || 0),
        fetchMs: Number(entry.fetchMs) || 0,
        ...(warning ? { warning } : {}),
      },
    };
  }

  async lookup(roleId, zoneId, { force = false } = {}) {
    const key = `${roleId}-${zoneId}`;
    const entry = this.cache.get(key);
    const now = Date.now();
    const ageMs = entry ? now - entry.fetchedAt : Infinity;

    if (entry && !force && ageMs < this.ttlMs) {
      return this._wrap(entry, { cached: true, stale: false, ageMs });
    }
    if (entry && force && ageMs < FORCE_MIN_AGE_MS) {
      return this._wrap(entry, { cached: true, stale: false, ageMs });
    }
    if (this.inFlight.has(key)) return this.inFlight.get(key);

    const task = this.enqueue(async () => {
      const result = await this._fetchFresh(roleId, zoneId, key);
      const previous = this.cache.get(key);
      const fresh = keepPreviousStats(previous, result.data);
      const reusedStats = !result.statsOk && fresh.hasStats;
      const warning = result.statsOk ? null : (reusedStats ? STATS_STALE_WARNING : STATS_WARNING);
      const stored = {
        data: fresh,
        fetchedAt: fresh.fetchedAtMs,
        fetchMs: result.fetchMs,
        ...(warning ? { warning } : {}),
      };
      this.cache.set(key, stored);
      this._persistSoon();
      return this._wrap(stored, { cached: false, stale: false, ageMs: 0 });
    }).catch((error) => {
      const stale = this.cache.get(key);
      if (stale) {
        return this._wrap(stale, {
          cached: true,
          stale: true,
          ageMs: Date.now() - stale.fetchedAt,
          warning: error instanceof ServiceError ? error.message : 'Server MLBB sedang sibuk — menampilkan data terakhir.',
        });
      }
      if (error instanceof ServiceError) throw error;
      this.log(`[mlbb] lookup error (${key}): ${error.message}`);
      throw new ServiceError('Terjadi kendala saat mengambil data dari server MLBB. Coba lagi.', 'UPSTREAM_ERROR', 502);
    }).finally(() => {
      this.inFlight.delete(key);
    });

    this.inFlight.set(key, task);
    return task;
  }

  stats() {
    return {
      cachedPlayers: this.cache.size,
      inFlight: this.inFlight.size,
      ttlMs: this.ttlMs,
    };
  }

  close() {
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }
    this._persistNow();
  }
}
