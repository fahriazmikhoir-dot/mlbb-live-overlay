import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { MlbbService, ServiceError, normalizePlayer } from './lib/mlbb-service.mjs';
import { listRanks } from './lib/ranks.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const HOST = process.env.HOST || '127.0.0.1';
const BASE_PORT = Math.max(1024, Math.min(65000, Number(process.env.PORT) || 8090));
const CACHE_TTL_MS = Number(process.env.MLBB_CACHE_TTL || 60000);
const OPEN_BROWSER = process.argv.includes('--open');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const CSP = [
  "default-src 'self'",
  "img-src 'self' data: https://akmpicture.youngjoygame.com",
  "connect-src 'self'",
  "font-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "frame-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

fs.mkdirSync(DATA_DIR, { recursive: true });

const service = new MlbbService({
  cacheFile: path.join(DATA_DIR, 'cache.json'),
  ttlMs: CACHE_TTL_MS,
  logger: (msg) => console.log(msg),
});

const log = (...args) => console.log(...args);

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = Buffer.from(JSON.stringify(payload));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(body);
}

function fail(res, status, code, message) {
  sendJson(res, status, { ok: false, error: { code, message } });
}

function demoPlayer() {
  const fetchedAtMs = Date.now();
  const data = normalizePlayer(
    {
      roleId: 123456789, zoneId: 1234, name: 'ContohPlayer', level: 87,
      countryCode: 'ID', facePath: null, rankLevel: 198,
    },
    {
      totalMatches: 2180, wins: 1289, mvp: 301,
      byType: {
        '1': { matches: 1310, wins: 771, mvp: 166 },
        '2': { matches: 703, wins: 412, mvp: 118 },
      },
    },
    { roleId: 123456789, zoneId: 1234, fetchedAtMs, fetchMs: 0 },
  );
  data.source = 'demo';
  return data;
}

/** Terima "123456789 (1234)", "123456789,1234" atau angka terpisah. */
function parseIds(idRaw, zoneRaw) {
  let id = String(idRaw ?? '').trim();
  let zone = String(zoneRaw ?? '').trim();

  if (!zone) {
    const combined = id.match(/^(\d{4,15})\s*(?:[([,/|:\-\s]\s*(\d{1,7})\s*[)\]]?)$/);
    if (combined) {
      id = combined[1];
      zone = combined[2];
    }
  }

  id = id.replace(/\D/g, '');
  zone = zone.replace(/\D/g, '');
  if (!/^\d{4,15}$/.test(id)) {
    return { error: 'ID MLBB harus berupa angka 4–15 digit. Contoh: 123456789.' };
  }
  if (!/^\d{1,7}$/.test(zone)) {
    return { error: 'Server ID (zone) harus berupa angka 1–7 digit. Lihat di profil MLBB: 123456789 (1234).' };
  }
  return { id, zone };
}

async function handleApi(req, res, url) {
  const { pathname, searchParams } = url;
  const started = Date.now();

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return fail(res, 405, 'METHOD_NOT_ALLOWED', 'Hanya metode GET yang didukung.');
  }

  if (pathname === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      name: 'BintangOverlay MLBB',
      version: '1.0.0',
      time: new Date().toISOString(),
      service: service.stats(),
    });
  }

  if (pathname === '/api/ranks') {
    return sendJson(res, 200, { ok: true, data: listRanks() });
  }

  if (pathname === '/api/demo') {
    return sendJson(res, 200, { ok: true, data: demoPlayer(), meta: { demo: true, cached: true, stale: false, fetchMs: 0 } });
  }

  if (pathname === '/api/player') {
    // Mode contoh: /api/player?demo=1
    if (searchParams.get('demo') === '1') {
      return sendJson(res, 200, { ok: true, data: demoPlayer(), meta: { demo: true, cached: true, stale: false, fetchMs: 0 } });
    }

    const ids = parseIds(searchParams.get('id'), searchParams.get('zone') ?? searchParams.get('server'));
    if (ids.error) return fail(res, 400, 'INVALID_INPUT', ids.error);

    const force = ['1', 'true', 'yes'].includes(String(searchParams.get('force') || '').toLowerCase());
    try {
      const result = await service.lookup(ids.id, ids.zone, { force });
      log(`[api] player ${ids.id} (${ids.zone}) → ${result.data.name} · ${result.data.rank.fullName} · ${Date.now() - started}ms${result.meta.cached ? ' (cache)' : ''}`);
      return sendJson(res, 200, { ok: true, ...result });
    } catch (error) {
      if (error instanceof ServiceError) {
        log(`[api] player ${ids.id} (${ids.zone}) gagal: ${error.code} — ${error.message}`);
        return fail(res, error.status, error.code, error.message);
      }
      log('[api] error tak terduga:', error);
      return fail(res, 500, 'INTERNAL_ERROR', 'Terjadi kesalahan tak terduga di server lokal.');
    }
  }

  return fail(res, 404, 'NOT_FOUND', 'Endpoint API tidak ditemukan.');
}

function safePublicPath(pathname) {
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { return null; }
  if (decoded.includes('\0')) return null;
  const relative = decoded.replace(/^\/+/, '');
  const absolute = path.resolve(PUBLIC_DIR, relative);
  const base = path.resolve(PUBLIC_DIR) + path.sep;
  if (absolute !== path.resolve(PUBLIC_DIR) && !absolute.startsWith(base)) return null;
  return absolute;
}

function serveFile(req, res, filePath, status = 200) {
  fs.readFile(filePath, (error, buffer) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 — Berkas tidak ditemukan');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const isImage = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico'].includes(ext);
    const isFont = ext === '.woff2';
    const headers = {
      'Content-Type': type,
      'Content-Length': buffer.length,
      'Cache-Control': isFont ? 'public, max-age=604800' : isImage ? 'public, max-age=86400' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    };
    if (ext === '.html') headers['Content-Security-Policy'] = CSP;
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : buffer);
  });
}

const ALIASES = new Map([
  ['/', 'control.html'],
  ['/control', 'control.html'],
  ['/overlay', 'overlay.html'],
  ['/overlay/', 'overlay.html'],
  ['/ranks', 'ranks.html'],
  ['/ranks/', 'ranks.html'],
]);

const server = http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`); }
  catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    handleApi(req, res, url).catch((error) => {
      log('[api] unhandled:', error);
      if (!res.headersSent) fail(res, 500, 'INTERNAL_ERROR', 'Kesalahan internal server.');
      else res.end();
    });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
    res.end('Metode tidak didukung');
    return;
  }

  let pathname = url.pathname;
  if (ALIASES.has(pathname)) pathname = `/${ALIASES.get(pathname)}`;
  else if (pathname === '/favicon.ico') pathname = '/favicon.svg';

  // Hanya izinkan berkas di dalam public/ (tanpa akses ke lib/, runtime/, data/).
  if (pathname === '/ranks/' || pathname === '/ranks') pathname = '/ranks.html';
  const filePath = safePublicPath(pathname);
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Akses ditolak');
    return;
  }
  serveFile(req, res, filePath);
});

async function listenWithFallback(preferredPort) {
  for (let port = preferredPort; port < preferredPort + 12; port += 1) {
    try {
      await new Promise((resolve, reject) => {
        const onError = (error) => { server.off('listening', onListening); reject(error); };
        const onListening = () => { server.off('error', onError); resolve(); };
        server.once('error', onError);
        server.once('listening', onListening);
        server.listen(port, HOST);
      });
      return port;
    } catch (error) {
      if (error.code !== 'EADDRINUSE' && error.code !== 'EACCES') throw error;
    }
  }
  throw new Error(`Tidak ada port tersedia di rentang ${preferredPort}–${preferredPort + 11}.`);
}

function openBrowser(url) {
  try {
    if (process.platform === 'win32') {
      const child = spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', detached: true, windowsHide: true });
      child.on('error', () => {});
      child.unref();
    } else if (process.platform === 'darwin') {
      const child = spawn('open', [url], { stdio: 'ignore', detached: true });
      child.on('error', () => {});
      child.unref();
    } else {
      const child = spawn('xdg-open', [url], { stdio: 'ignore', detached: true });
      child.on('error', () => {});
      child.unref();
    }
  } catch { /* buka manual lewat browser */ }
}

let actualPort;
try {
  actualPort = await listenWithFallback(BASE_PORT);
} catch (error) {
  console.error('Gagal menjalankan server:', error.message);
  process.exit(1);
}

const baseUrl = `http://localhost:${actualPort}`;
const pad = (s) => String(s).padEnd(11);

console.log('');
console.log('  ★ BintangOverlay MLBB — Live Streaming Overlay');
console.log('  ─────────────────────────────────────────────────────');
console.log(`  ${pad('Kontrol')} : ${baseUrl}/`);
console.log(`  ${pad('Overlay')} : ${baseUrl}/overlay?id=ROLE_ID&zone=ZONE_ID`);
console.log(`  ${pad('Galeri')}  : ${baseUrl}/ranks`);
console.log(`  ${pad('API')}     : ${baseUrl}/api/player?id=ROLE_ID&zone=ZONE_ID`);
console.log('  ─────────────────────────────────────────────────────');
console.log('  Tutup jendela ini (atau Ctrl+C) untuk menghentikan server.');
console.log('');

if (OPEN_BROWSER) openBrowser(`${baseUrl}/`);

let closing = false;
function shutdown() {
  if (closing) return;
  closing = true;
  log('\n[server] Menghentikan server…');
  try { service.close(); } catch { /* ignore */ }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('SIGBREAK', shutdown);
