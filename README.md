# BintangOverlay MLBB

**English** | [Bahasa Indonesia](README.id.md)

A live streaming overlay for **Mobile Legends: Bang Bang** that automatically displays **rank, stars, and win rate** from just your **Role ID + Server ID**. Transparent, lightweight, and ready for **OBS Studio**, **Streamlabs**, and **TikTok Live Studio**.

> Unofficial community project. Not a Moonton product and not affiliated with Moonton.
> Mobile Legends: Bang Bang data and rank assets belong to Moonton. Use them responsibly.

---

## Features

- **Automatic from Role ID + Server ID** — just paste the format `123456789 (1234)` (format example); no account login, password, OTP, or API key required.
- **Rank, stars, and win rate** — **Ranked**, **Semua Mode** (All Modes, total), and **Classic** modes; complete with wins/losses/MVP counts.
- **All 10 rank emblems** — Warrior, Elite, Master, Grandmaster, Epic, Legend, Mythic, Mythical Honor, Mythical Glory, Mythical Immortal. Available in the [rank gallery](http://localhost:8090/ranks) and downloadable as transparent PNGs.
- **3 ready-to-use layouts** — Wide (860×250), Kartu (416×606), Mini (496×156).
- **Studio Panel** — live preview over transparent/dark/light backgrounds; configure the mode, layout, refresh interval, and visible elements, then copy the overlay URL with one click. The **Demo** button shows sample data without fetching real account data.
- **Transparent background** — sits directly over gameplay in OBS / Streamlabs / TikTok Live Studio.
- **Smart 60-second cache** — data is stored in memory + `data/cache.json`; if the MLBB servers are busy, the last data stays visible with a "Gagal memperbarui" (failed to refresh) label.
- **Local server** — runs on `127.0.0.1` and only needs an internet connection to the MLBB game servers.
- **No external dependencies** — uses only Node.js built-in modules.

---

## Download & Requirements

### Download

| Package | Link |
| --- | --- |
| **BintangOverlay MLBB v1.0.0 (ZIP)** | [Download MLBB-Live-Overlay-v1.0.0.zip](https://github.com/user-attachments/files/37081670/MLBB-Live-Overlay-v1.0.0.zip) |
| **Source code (GitHub)** | [Repository](https://github.com/fahriazmikhoir-dot/mlbb-live-overlay) · [Download source ZIP](https://github.com/fahriazmikhoir-dot/mlbb-live-overlay/archive/refs/heads/main.zip) |

### Requirements

| Requirement | Details |
| --- | --- |
| **Node.js 22.15+** | **Required.** Download and install the Node.js LTS runtime from the official website: [Node.js Runtime (Required)](https://nodejs.org/en/download). |
| **Operating system** | Windows 10/11, Linux, or macOS. |
| **Internet connection** | Required to fetch MLBB player data, rank emblems, and avatars. |
| **npm dependencies** | None — BintangOverlay only uses Node.js built-in modules, so `npm install` is not required. |

> **Install Node.js first.** BintangOverlay cannot run without Node.js. This public repository does not include the portable `runtime/` folder, so `start.bat` and `start.sh` rely on the Node.js runtime installed on your computer. After installing, verify with `node --version` — it should print `v22.15.0` or newer.

### Installation

1. Install **Node.js 22.15+** as described in **Requirements** above.
2. Download the application ZIP from the table above and extract it to any folder (it extracts to `mlbb-live-overlay-public/`), **or** clone the repository:
   ```bash
   git clone https://github.com/fahriazmikhoir-dot/mlbb-live-overlay.git
   cd mlbb-live-overlay
   ```
3. Start BintangOverlay with the launcher for your platform — **Windows:** double-click `start.bat`; **Linux / macOS:** open a terminal in the project folder and run `chmod +x start.sh && ./start.sh`. See **Running** below for all run commands and options.

---

## Running

| Method | Command |
| --- | --- |
| Windows (launcher) | double-click `start.bat` |
| macOS / Linux (launcher) | `chmod +x start.sh && ./start.sh` |
| npm (opens browser) | `npm start` |
| npm (without opening browser) | `npm run serve` |
| Node directly | `node server.mjs --open` or `node server.mjs` |

- The server runs at `http://localhost:8090`. If port 8090 is already in use, the server automatically tries the next port (8090–8101) — the full address is printed in the server window.
- The `--open` argument opens the Studio panel in your default browser.
- The `data/` folder and the `data/cache.json` cache file are created automatically on first run. The folder does not need to exist beforehand and is already excluded from Git.
- Keep the server window open while streaming. Close the window (or press `Ctrl+C`) to stop the server.

---

## Quick Start

1. **Start the server** — double-click `start.bat` (Windows) or run `./start.sh` / `npm start`. The browser opens the Studio panel at `http://localhost:8090/`.
2. **Copy your ID from the MLBB profile** — open your profile in the game and copy the number under your name and the number inside the parentheses. Example format: `123456789 (1234)`. Paste it into the **Role ID** field; the Server ID (Zone) is filled in automatically.
3. **Customize the display** — choose the win rate mode, layout, refresh interval, and the elements you want to show (avatar, level, progress bar, update time, LIVE badge).
4. **Show & copy the URL** — click **Tampilkan Overlay** (Show Overlay), then **Salin URL Overlay** (Copy Overlay URL). Want to try it without an account? Click the **Demo** button — the preview and URL will use sample data (`demo=1`).
5. **Add it to OBS / Streamlabs / TikTok Live Studio** as a Browser Source sized for your layout (see the table below).
6. **Keep the server window open** while streaming.

### Browser Source Sizes

| Layout | `layout=` value | Size (Width × Height) | Best for |
| --- | --- | --- | --- |
| **Wide** | `wide` | **860 × 250 px** | Banner in a top/bottom corner of the screen |
| **Kartu** (Card) | `card` | **416 × 606 px** | Side panel / profile |
| **Mini** | `mini` | **496 × 156 px** | Compact corner widget |

The Browser Source background is already transparent; no extra CSS is needed.

### Steps per Application

- **OBS Studio**: *Sources* → `+` → **Browser** → enter the URL → set Width/Height from the table → OK. Drag it into position on the canvas.
- **Streamlabs Desktop**: *Sources* → `+` → **Browser Source** → paste the URL → *Add Source*.
- **TikTok Live Studio**: see the dedicated steps below.

> Whenever you change the URL or size in the Studio panel, copy the URL into the Browser Source again (or right-click the source → *Refresh*).

### TikTok Live Studio

1. Start the local server (`start.bat` / `./start.sh`) and make sure the Studio panel is open in your browser and the server window is still running.
2. Open **TikTok Live Studio** and select the scene/layout you use for streaming.
3. Add a browser source: open the **Sources** / **Widget** panel → choose **Browser** (menu names may vary slightly between TikTok Live Studio versions, e.g. *Widget → Browser* or *Add Source → Browser*).
4. Paste the **overlay URL** copied from the Studio panel, for example:
   `http://localhost:8090/overlay?id=<ROLE_ID>&zone=<SERVER_ID>&mode=ranked&layout=wide&refresh=60`
   or to try it without an account: `http://localhost:8090/overlay?demo=1&layout=wide`
5. Set **Width** and **Height** according to your layout (Wide 860 × 250, Kartu 416 × 606, Mini 496 × 156). Leave the background transparent (do not add a background) so the overlay sits directly over your gameplay.
6. Confirm / **Add**, then drag and position the overlay on the canvas.
7. When you go live, keep the local server running so data refreshes automatically at the configured interval. If you change the URL in the Studio panel, paste the new URL into the Browser source or refresh that source.

> If the overlay does not appear in TikTok Live Studio: test the URL in a regular browser first, make sure the server window is still open, and make sure the Browser source is not hidden behind other sources in the layer order. Because the overlay loads from `localhost`, the server must be running on the same computer as TikTok Live Studio.

---

## Overlay URL Parameters

```
/overlay?id=<ROLE_ID>&zone=<SERVER_ID>&mode=ranked&layout=wide&refresh=60
```

| Parameter | Value | Default | Description |
| --- | --- | --- | --- |
| `id` | 4–15 digits | — | MLBB Role ID. Required, unless `demo=1`. |
| `zone` | 1–7 digits | — | Server ID (Zone). Alias: `server`. Required, unless `demo=1`. |
| `mode` | `ranked` \| `overall` \| `classic` | `ranked` | Win rate source to display. |
| `layout` | `wide` \| `card` \| `mini` | `wide` | Overlay size and arrangement. |
| `refresh` | 20–600 (seconds) | `60` | Interval for fetching fresh data. |
| `hide` | comma-separated list: `avatar`, `level`, `progress`, `updated`, `live` | — | Hides specific elements, e.g. `hide=updated,live`. |
| `demo` | `1` | — | Sample data (ContohPlayer, Mythical Glory 62★) without fetching real data — useful for positioning the overlay in OBS/TikTok Live Studio. |

Without `id`/`zone`, `/overlay` shows a setup guide card. Invalid URLs show an error message and a link back to the control panel.

Examples:
- `/overlay?id=123456789&zone=1234&mode=overall&layout=mini&refresh=30&hide=avatar,live` (replace with your actual Role ID & Server ID)
- `/overlay?demo=1&layout=card`

---

## Pages

| Page | Purpose |
| --- | --- |
| `/` | **Studio** panel: ID input, mode, layout, element toggles, live preview, overlay URL, OBS guide. |
| `/ranks` | **Rank Gallery**: 10 emblems, tier ladder, star ranges, and PNG download. |
| `/overlay` | Transparent overlay for Browser Source. |
| `/api/health` | Server & cache status (`cachedPlayers`, `inFlight`, `ttlMs`). |
| `/api/ranks` | List of 10 rank tiers (icon, accent color, star range). |
| `/api/player?id=…&zone=…` | Player data (see below). |
| `/api/demo` | Sample player data. |

---

## API

### `GET /api/player?id=<Role ID>&zone=<Server ID>`

Optional parameters: `force=1` (force a fresh fetch; cache age must be at least 5 seconds), `demo=1` (sample data).

Example demo-mode response (`GET /api/player?demo=1`, illustrative data):

```json
{
  "ok": true,
  "data": {
    "id": "123456789",
    "zone": "1234",
    "name": "ContohPlayer",
    "level": 87,
    "country": "ID",
    "avatar": null,
    "rank": {
      "key": "mythical-glory",
      "name": "Mythical Glory",
      "division": "",
      "fullName": "Mythical Glory",
      "tierNumber": 9,
      "icon": "/ranks/mythical-glory.png",
      "stars": 62,
      "starsFloor": 50,
      "starsCap": 100,
      "starsToNext": 38,
      "nextName": "Mythical Immortal",
      "progress": 24,
      "starsNote": "38★ lagi ke Mythical Immortal",
      "isMythicTier": true,
      "starsEstimated": false,
      "rankLevel": 198
    },
    "winrate": {
      "ranked":  { "available": true, "matches": 703, "wins": 412, "losses": 291, "rate": 58.6, "mvp": 118 },
      "overall": { "available": true, "matches": 2180, "wins": 1289, "losses": 891, "rate": 59.1, "mvp": 301 },
      "classic": { "available": true, "matches": 1310, "wins": 771, "losses": 539, "rate": 58.9, "mvp": 166 }
    },
    "hasStats": true,
    "fetchedAt": "2027-01-01T00:00:00.000Z",
    "fetchedAtMs": 0,
    "fetchMs": 0,
    "source": "demo"
  },
  "meta": { "demo": true, "cached": true, "stale": false, "fetchMs": 0 }
}
```

- `meta.cached` — served from cache; `meta.stale` — stale data shown because the fresh fetch failed (`meta.warning` contains the reason).
- `rank.starsEstimated: true` — stars below Mythic are the **best estimate** derived from `rankLevel` (see Limitations).
- `rank.stars` — for Mythic and above: the **exact** star count (`rankLevel − 136`).

Example error response:

```json
{ "ok": false, "error": { "code": "INVALID_INPUT", "message": "ID MLBB harus berupa angka 4–15 digit. Contoh: 123456789." } }
```

| Code | HTTP | Meaning |
| --- | --- | --- |
| `INVALID_INPUT` | 400 | Invalid ID/zone format. |
| `ACCOUNT_NOT_FOUND` | 404 | Account not found or Server ID does not match (the server already tried 2 guest sessions). |
| `UPSTREAM_UNAVAILABLE` | 503 | MLBB login server did not respond (connection issue / temporary rate limit). |
| `UPSTREAM_ERROR` | 502 | Other issue while fetching data from the MLBB servers. |

When `/overlay` receives an error and has no data yet, the overlay shows an error card + a link to the control panel, then retries automatically (account not found: 60 seconds; other errors: 20–30 seconds).

### `GET /api/health`

```json
{ "ok": true, "name": "BintangOverlay MLBB", "version": "1.0.0", "time": "…", "service": { "cachedPlayers": 0, "inFlight": 0, "ttlMs": 60000 } }
```

### `GET /api/ranks`

Returns `{ ok: true, data: [ …10 tiers… ] }`; each tier contains `key`, `name`, `tierNumber`, `icon`, `accent`, `rangeLabel`, `chip`, `desc`, `isMythic`, `divisions`, `starsPerDivision`.

---

## How It Works

- The local server (`server.mjs`) opens a **single-use guest session** to the MLBB game servers through the community-native [`mlbb-stalk`](https://github.com/HiuraKiyowoo/mlbb-stalk) protocol: log in → fetch profile → fetch statistics → close session (± 1–2 seconds per lookup).
- The MLBB guest session is automatically closed by the server after ± 5–6 seconds of inactivity, so every cache miss always uses a new session (serial queue + 350 ms login delay).
- Results are stored in the in-memory cache and `data/cache.json` (60-second TTL). Overlay polling is served from the cache until it expires.
- If the profile fetch fails, the server retries once with a new session before concluding the account was not found. If it still fails and old data exists, the old data is returned with `stale: true` + a warning.
- If the profile refreshes successfully but statistics fail to load, the new profile is still used and the **last saved win rate is preserved** (with a warning) so win rate figures are not lost due to a temporary glitch.

### Rank Mapping

`rankLevel` from the public profile is mapped to 10 tiers:

| Tier | `rankLevel` | Stars |
| --- | --- | --- |
| Warrior | 1–10 | Division III–I, 3★/division (estimated) |
| Elite | 11–25 | Division III–I, 4★/division (estimated) |
| Master | 26–45 | Division IV–I, 4★/division (estimated) |
| Grandmaster | 46–75 | Division V–I, 5★/division (estimated) |
| Epic | 76–105 | Division V–I, 5★/division (estimated) |
| Legend | 106–135 | Division V–I, 5★/division (estimated) |
| Mythic | 136–160 | 0–24★ (exact) |
| Mythical Honor | 161–185 | 25–49★ (exact) |
| Mythical Glory | 186–235 | 50–99★ (exact) |
| Mythical Immortal | 236+ | 100+★ (exact) |

- Win rate: `ranked` = Ranked mode, `classic` = Classic mode, `overall` = total across all modes from public statistics.
- `Glorious Mythic` (the protocol name for 100★+) is displayed as **Mythical Immortal**.

---

## Configuration (Optional)

Environment variables for `server.mjs`:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `8090` | Starting port; automatically tries the next ports up to +11 if already in use. |
| `HOST` | `127.0.0.1` | Bind address. Keep `127.0.0.1` so the server is only accessible from your own computer. |
| `MLBB_CACHE_TTL` | `60000` | Cache lifetime in milliseconds (minimum 15000). |
| `MLBB_DEBUG` | — | Optional; enables protocol frame debug logging from the `mlbb-stalk` library (noisy). |

Example (PowerShell): `$env:PORT=9000; node server.mjs --open`

Example (bash): `PORT=9000 node server.mjs --open`

An `.env.example` file is provided as a template. The application does **not** load `.env` automatically; with Node.js 22.15+, run:

```bash
node --env-file=.env server.mjs --open
```

The `.env` file is already excluded in `.gitignore` — never commit credentials or local configuration.

---

## Privacy & Security

- **In-game public data only.** No account login, password, OTP, or API key is requested, stored, or sent to third parties; requests go directly from your computer to the MLBB servers.
- **The local cache contains public data of accounts you have looked up** (Role ID, Server ID, name, rank, statistics, avatar URL) in `data/cache.json`. The `data/` folder is local, already listed in `.gitignore`, and safe to delete at any time. Do not commit or share this folder.
- **The server is for your own computer only.** By default it binds to `127.0.0.1` and has no authentication. Do not change `HOST` to `0.0.0.0`/a LAN address without understanding the risks.
- Path traversal outside `public/` is rejected; `data/`, `lib/`, `runtime/`, and other project files are not served as static files.

---

## Troubleshooting

| Symptom | Cause & solution |
| --- | --- |
| Page does not open at `localhost:8090` | The port is in use by another application — check the server window; the address may use a different port (8090–8101). Make sure the launcher window is still running. |
| Status pill says "Server lokal tidak aktif" (local server inactive) in the panel | The server has stopped. Restart it with `start.bat` / `./start.sh` / `npm start`. |
| "Akun tidak ditemukan atau Server ID tidak cocok" (account not found or Server ID does not match) | Check the Role ID and Server ID from your MLBB profile (the number in parentheses). Make sure both match. A wrong ID takes ± 10–20 seconds to confirm as not found (the server tries 2 guest sessions). |
| "Server login MLBB sedang tidak bisa dihubungi" (MLBB login server cannot be reached) / "Gagal memperbarui" (failed to refresh) label on the overlay (next to the LIVE badge) | The MLBB servers are rate-limiting or the connection is having issues. It usually recovers on its own within a few minutes. Avoid repeated refreshes / continuous `force=1`. The overlay retries automatically. If data/win rate was already shown before, the values are kept while waiting for an update. |
| Win rate shows "—" / "Belum ada match" (no matches yet) even though the account is active | The statistics request to the MLBB servers is temporarily failing (brief timeout). Profile data remains visible; the win rate will fill in on the next update (automatically at each refresh interval). |
| The first lookup feels slow (several seconds) | Expected: guest login + profile + statistics take ± 1–2 seconds when things are normal; it can take longer when the MLBB servers are busy. The cache makes subsequent refreshes instant. |
| Overlay is blank in OBS / TikTok Live Studio | Make sure the URL is correct (starts with `http://localhost:PORT/overlay?...`), the Browser Source size matches the layout, and the server window is still running. Try refreshing the source or test the URL in a regular browser. |
| Overlay shows the message "URL overlay belum lengkap" (overlay URL is incomplete) | `id` must be 4–15 digits and `zone` must be 1–7 digits. Copy the URL from the Studio panel again. |
| Avatar does not appear | The avatar is loaded from Moonton's CDN (`akmpicture.youngjoygame.com`); if it fails to load, the name's initials are shown. Make sure you are connected to the internet. |
| Want to reset the cache | Stop the server, delete `data/cache.json` (or the `data/` folder), then start it again. |
| Launcher says Node.js was not found | Install Node.js 22.15+ (see **Download & Requirements**), make sure `node` is on your PATH, then run `node server.mjs --open`. |
| `./start.sh` cannot be executed | Run `chmod +x start.sh` or run it directly with `sh start.sh`. |

---

## Limitations & Important Notes

- **Unofficial protocol.** This application uses a community protocol (`mlbb-stalk`) that mimics the game's guest session. If Moonton updates the game/client version, the protocol may change and the `lib/mlbb-stalk.mjs` library will need an update from upstream.
- **MLBB server rate limits.** Logging in as a guest too often (e.g. switching between accounts, repeated refreshes, or testing many wrong IDs) can cause the MLBB servers to temporarily rate-limit logins. The symptom is slow/failed lookups that then recover on their own. Normal use (1 account, 60-second refresh) is generally smooth.
- **Stars below Mythic are estimates.** Public data only exposes `rankLevel`; for Mythic and above, stars are calculated exactly (`rankLevel − 136`), while divisions & stars for lower tiers are mapped from `rankLevel` and marked `starsEstimated: true`. The displayed numbers are the best approximation from the available data.
- **Not real-time data.** Data is cached for 60 seconds (configurable via the `refresh` parameter, 20–600 seconds). Rank changes in the game only appear after the next data fetch.
- **In-game public data only.** No account login, password, OTP, or personal data is requested/sent to third parties.

---

## Project Structure

```
mlbb-live-overlay/
├─ start.bat              # Windows launcher (uses runtime\node.exe if present, otherwise node from PATH)
├─ start.sh               # macOS/Linux launcher (requires Node.js 22.15+)
├─ server.mjs             # Local HTTP server + API + static files
├─ package.json
├─ .env.example           # Optional environment variable template (Port, Host, cache TTL)
├─ .gitignore
├─ lib/
│  ├─ mlbb-stalk.mjs      # MLBB guest protocol (MIT upstream, unmodified)
│  ├─ mlbb-stalk.LICENSE  # Upstream mlbb-stalk MIT license
│  ├─ mlbb-service.mjs    # Queue, single-use sessions, cache, fallback
│  └─ ranks.mjs           # 10-tier definitions & rankLevel normalization
├─ public/
│  ├─ control.html        # Studio panel (/)
│  ├─ overlay.html        # Transparent overlay (/overlay)
│  ├─ ranks.html          # Rank gallery (/ranks)
│  ├─ css/  js/           # Styles & logic (no framework)
│  ├─ ranks/*.png         # 10 rank emblems
│  └─ assets/fonts/       # Sora & Plus Jakarta Sans (OFL) + license texts
└─ data/                  # Runtime cache (created automatically, NOT committed, safe to delete)
```

---

## Credits & License

- **MLBB protocol**: [`HiuraKiyowoo/mlbb-stalk`](https://github.com/HiuraKiyowoo/mlbb-stalk) — MIT License © 2026 Arsyilla (original `@xstbot/sniff-mlbb-stalk`) & HiuraKiyowoo. A copy of the license is at `lib/mlbb-stalk.LICENSE`. The `lib/mlbb-stalk.mjs` file is kept unmodified from upstream; the protocol template inside it contains the static device identity constants from the upstream library, not user credentials.
- **Fonts**: Sora & Plus Jakarta Sans — SIL Open Font License 1.1 (license copies at `public/assets/fonts/OFL-Sora.txt` and `OFL-PlusJakartaSans.txt`).
- **Rank emblems & MLBB data**: belong to Moonton. Rank emblems were collected from community repositories and are used for fan overlay purposes; **redistribution permission for the emblem assets has not been formally documented** — a license review is needed before republishing or commercial use.
- **Project code**: created for community use — free to use and modify for personal stream overlays. There is no formal `LICENSE` file for the project code yet.

This project is **not affiliated with, sponsored by, or endorsed by Moonton**. Mobile Legends: Bang Bang is a trademark of Moonton.
