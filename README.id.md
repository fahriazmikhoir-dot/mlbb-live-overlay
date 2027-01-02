# BintangOverlay MLBB

[English](README.md) | **Bahasa Indonesia**

Overlay live streaming **Mobile Legends: Bang Bang** yang menampilkan **rank, bintang, dan winrate** secara otomatis hanya dari **Role ID + Server ID**. Transparan, ringan, dan siap dipasang di **OBS Studio**, **Streamlabs**, maupun **TikTok Live Studio**.

> Proyek komunitas tidak resmi. Bukan produk Moonton dan tidak berafiliasi dengan Moonton.
> Data & aset rank Mobile Legends: Bang Bang adalah milik Moonton. Gunakan dengan bijak.

---

## Fitur

- **Otomatis dari Role ID + Server ID** — cukup tempel format `123456789 (1234)` (contoh format); tidak perlu login akun, password, OTP, atau API key.
- **Rank, bintang, dan winrate** — mode **Ranked**, **Semua Mode** (total), dan **Classic**; lengkap dengan jumlah menang/kalah/MVP.
- **10 emblem rank lengkap** — Warrior, Elite, Master, Grandmaster, Epic, Legend, Mythic, Mythical Honor, Mythical Glory, Mythical Immortal. Tersedia di [galeri rank](http://localhost:8090/ranks) dan bisa diunduh sebagai PNG transparan.
- **3 layout siap pakai** — Wide (860×250), Kartu (416×606), Mini (496×156).
- **Panel Studio** — pratinjau langsung di atas latar transparan/gelap/terang, atur mode, layout, interval refresh, dan elemen yang ditampilkan, lalu salin URL overlay sekali klik. Tombol **Demo** menampilkan data contoh tanpa mengambil data akun asli.
- **Latar transparan** — langsung menimpa gameplay di OBS / Streamlabs / TikTok Live Studio.
- **Cache pintar 60 detik** — data tersimpan di memori + `data/cache.json`; jika server MLBB sedang sibuk, data terakhir tetap ditampilkan dengan penanda "Gagal memperbarui".
- **Server lokal** — berjalan di `127.0.0.1`, hanya butuh koneksi internet ke server game MLBB.
- **Tanpa dependency eksternal** — hanya memakai modul bawaan Node.js.

---

## Unduh & Kebutuhan

### Unduhan

| Paket | Tautan |
| --- | --- |
| **BintangOverlay MLBB v1.0.0 (ZIP)** | [Unduh MLBB-Live-Overlay-v1.0.0.zip](https://github.com/user-attachments/files/37081670/MLBB-Live-Overlay-v1.0.0.zip) |
| **Kode sumber (GitHub)** | [Repositori](https://github.com/fahriazmikhoir-dot/mlbb-live-overlay) · [Unduh ZIP kode sumber](https://github.com/fahriazmikhoir-dot/mlbb-live-overlay/archive/refs/heads/main.zip) |

### Kebutuhan

| Kebutuhan | Keterangan |
| --- | --- |
| **Node.js 22.15+** | **Wajib.** Unduh dan pasang runtime Node.js LTS dari situs resmi: [Node.js Runtime (Wajib)](https://nodejs.org/en/download). |
| **Sistem operasi** | Windows 10/11, Linux, atau macOS. |
| **Koneksi internet** | Dibutuhkan untuk mengambil data pemain MLBB, emblem rank, dan avatar. |
| **Dependency npm** | Tidak ada — BintangOverlay hanya memakai modul bawaan Node.js, jadi `npm install` tidak diperlukan. |

> **Pasang Node.js terlebih dahulu.** BintangOverlay tidak dapat berjalan tanpa Node.js. Repositori publik ini tidak menyertakan folder portable `runtime/`, sehingga `start.bat` dan `start.sh` bergantung pada runtime Node.js yang terpasang di komputer kamu. Setelah memasang, verifikasi dengan `node --version` — hasilnya harus `v22.15.0` atau lebih baru.

### Instalasi

1. Pasang **Node.js 22.15+** seperti dijelaskan di **Kebutuhan** di atas.
2. Unduh ZIP aplikasi dari tabel di atas lalu ekstrak ke folder mana pun (hasilnya folder `mlbb-live-overlay-public/`), **atau** clone repositori:
   ```bash
   git clone https://github.com/fahriazmikhoir-dot/mlbb-live-overlay.git
   cd mlbb-live-overlay
   ```
3. Jalankan BintangOverlay dengan launcher sesuai platform — **Windows:** klik dua kali `start.bat`; **Linux / macOS:** buka terminal di folder proyek lalu jalankan `chmod +x start.sh && ./start.sh`. Lihat **Menjalankan** di bawah untuk semua perintah dan opsinya.

---

## Menjalankan

| Cara | Perintah |
| --- | --- |
| Windows (launcher) | klik dua kali `start.bat` |
| macOS / Linux (launcher) | `chmod +x start.sh && ./start.sh` |
| npm (buka browser) | `npm start` |
| npm (tanpa buka browser) | `npm run serve` |
| Node langsung | `node server.mjs --open` atau `node server.mjs` |

- Server berjalan di `http://localhost:8090`. Jika port 8090 terpakai, server otomatis mencoba port berikutnya (8090–8101) — alamat lengkapnya tercetak di jendela server.
- Argumen `--open` membuka panel Studio di browser default.
- Folder `data/` dan file cache `data/cache.json` dibuat otomatis saat pertama kali dijalankan. Folder ini tidak perlu ada sebelumnya dan sudah dikecualikan dari Git.
- Biarkan jendela server tetap terbuka selama siaran. Tutup jendela (atau `Ctrl+C`) untuk menghentikan server.

---

## Cara Pakai Cepat

1. **Jalankan server** — klik dua kali `start.bat` (Windows) atau jalankan `./start.sh` / `npm start`. Browser akan terbuka ke panel Studio di `http://localhost:8090/`.
2. **Salin ID dari profil MLBB** — buka profil di game, salin angka di bawah nama dan angka di dalam tanda kurung. Contoh format: `123456789 (1234)`. Tempel ke kolom **Role ID**; Server ID (Zone) terisi otomatis.
3. **Atur tampilan** — pilih mode winrate, layout, interval refresh, dan elemen yang ingin ditampilkan (avatar, level, bar progres, jam update, badge LIVE).
4. **Tampilkan & salin URL** — klik **Tampilkan Overlay**, lalu **Salin URL Overlay**. Ingin mencoba tanpa akun? Klik tombol **Demo** — pratinjau dan URL akan memakai data contoh (`demo=1`).
5. **Pasang di OBS / Streamlabs / TikTok Live Studio** sebagai Browser Source dengan ukuran sesuai layout (lihat tabel di bawah).
6. **Biarkan jendela server tetap terbuka** selama siaran.

### Ukuran Browser Source

| Layout | Nilai `layout=` | Ukuran (Width × Height) | Cocok untuk |
| --- | --- | --- | --- |
| **Wide** | `wide` | **860 × 250 px** | Banner di pojok atas/bawah layar |
| **Kartu** | `card` | **416 × 606 px** | Panel samping / profil |
| **Mini** | `mini` | **496 × 156 px** | Pojok ringkas |

Latar Browser Source sudah transparan; tidak perlu CSS tambahan.

### Langkah per aplikasi

- **OBS Studio**: *Sources* → `+` → **Browser** → isi URL → Width/Height sesuai tabel → OK. Geser posisi di kanvas.
- **Streamlabs Desktop**: *Sources* → `+` → **Browser Source** → tempel URL → *Add Source*.
- **TikTok Live Studio**: lihat langkah khusus di bawah.

> Setiap kali URL atau ukuran diubah di panel Studio, salin ulang URL ke Browser Source (atau klik kanan sumber → *Refresh*).

### TikTok Live Studio

1. Jalankan server lokal (`start.bat` / `./start.sh`) dan pastikan panel Studio terbuka di browser serta jendela server tetap berjalan.
2. Buka **TikTok Live Studio** dan pilih scene/layout yang dipakai untuk siaran.
3. Tambahkan sumber browser: buka panel **Sources** / **Widget** → pilih **Browser** (nama menu bisa sedikit berbeda tergantung versi TikTok Live Studio, mis. *Widget → Browser* atau *Add Source → Browser*).
4. Tempel **URL overlay** yang disalin dari panel Studio, contoh:
   `http://localhost:8090/overlay?id=<ROLE_ID>&zone=<SERVER_ID>&mode=ranked&layout=wide&refresh=60`
   atau untuk mencoba tanpa akun: `http://localhost:8090/overlay?demo=1&layout=wide`
5. Atur **Width** dan **Height** sesuai layout (Wide 860 × 250, Kartu 416 × 606, Mini 496 × 156). Biarkan latar transparan (jangan tambahkan background) agar overlay langsung menimpa gameplay.
6. Konfirmasi / **Add**, lalu geser dan atur posisi overlay di kanvas.
7. Saat siaran dimulai, biarkan server lokal tetap berjalan agar data bisa diperbarui otomatis sesuai interval refresh. Jika URL diubah di panel Studio, tempel ulang URL ke sumber Browser atau refresh sumber tersebut.

> Jika overlay tidak tampil di TikTok Live Studio: uji dulu URL-nya di browser biasa, pastikan jendela server masih terbuka, dan pastikan sumber Browser tidak terhalang sumber lain di urutan layer. Karena overlay diambil dari `localhost`, server harus berjalan di komputer yang sama dengan TikTok Live Studio.

---

## Parameter URL Overlay

```
/overlay?id=<ROLE_ID>&zone=<SERVER_ID>&mode=ranked&layout=wide&refresh=60
```

| Parameter | Nilai | Default | Keterangan |
| --- | --- | --- | --- |
| `id` | 4–15 digit angka | — | Role ID MLBB. Wajib, kecuali `demo=1`. |
| `zone` | 1–7 digit angka | — | Server ID (Zone). Alias: `server`. Wajib, kecuali `demo=1`. |
| `mode` | `ranked` \| `overall` \| `classic` | `ranked` | Sumber winrate yang ditampilkan. |
| `layout` | `wide` \| `card` \| `mini` | `wide` | Ukuran dan susunan overlay. |
| `refresh` | 20–600 (detik) | `60` | Interval pengambilan data baru. |
| `hide` | daftar dipisah koma: `avatar`, `level`, `progress`, `updated`, `live` | — | Menyembunyikan elemen tertentu, mis. `hide=updated,live`. |
| `demo` | `1` | — | Data contoh (ContohPlayer, Mythical Glory 62★) tanpa mengambil data asli — berguna untuk mengatur posisi di OBS/TikTok Live Studio. |

Tanpa `id`/`zone`, `/overlay` menampilkan kartu petunjuk pemasangan. URL yang tidak valid menampilkan pesan kesalahan dan tautan kembali ke panel kontrol.

Contoh:
- `/overlay?id=123456789&zone=1234&mode=overall&layout=mini&refresh=30&hide=avatar,live` (ganti dengan Role ID & Server ID asli)
- `/overlay?demo=1&layout=card`

---

## Halaman

| Halaman | Fungsi |
| --- | --- |
| `/` | Panel **Studio**: input ID, mode, layout, toggle elemen, pratinjau langsung, URL overlay, panduan OBS. |
| `/ranks` | **Galeri Rank**: 10 emblem, tangga tier, rentang bintang, dan unduh PNG. |
| `/overlay` | Overlay transparan untuk Browser Source. |
| `/api/health` | Status server & cache (`cachedPlayers`, `inFlight`, `ttlMs`). |
| `/api/ranks` | Daftar 10 tier rank (ikon, warna aksen, rentang bintang). |
| `/api/player?id=…&zone=…` | Data pemain (lihat di bawah). |
| `/api/demo` | Data pemain contoh. |

---

## API

### `GET /api/player?id=<Role ID>&zone=<Server ID>`

Parameter opsional: `force=1` (paksa ambil data baru; umur cache minimal 5 detik), `demo=1` (data contoh).

Contoh respons mode demo (`GET /api/player?demo=1`, data ilustrasi):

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

- `meta.cached` — dijawab dari cache; `meta.stale` — data lama ditampilkan karena pengambilan baru gagal (`meta.warning` berisi alasannya).
- `rank.starsEstimated: true` — bintang di bawah Mythic adalah **perkiraan terbaik** dari `rankLevel` (lihat bagian Batasan).
- `rank.stars` — untuk Mythic ke atas: jumlah bintang **persis** (`rankLevel − 136`).

Contoh respons galat:

```json
{ "ok": false, "error": { "code": "INVALID_INPUT", "message": "ID MLBB harus berupa angka 4–15 digit. Contoh: 123456789." } }
```

| Kode | HTTP | Arti |
| --- | --- | --- |
| `INVALID_INPUT` | 400 | Format ID/zone salah. |
| `ACCOUNT_NOT_FOUND` | 404 | Akun tidak ditemukan atau Server ID tidak cocok (server sudah mencoba 2 sesi tamu). |
| `UPSTREAM_UNAVAILABLE` | 503 | Server login MLBB tidak menjawab (koneksi / rate limit sementara). |
| `UPSTREAM_ERROR` | 502 | Kendala lain saat mengambil data dari server MLBB. |

Saat `/overlay` menerima galat dan belum ada data, overlay menampilkan kartu pesan error + tautan ke panel kontrol, lalu mencoba lagi otomatis (akun tidak ditemukan: 60 detik; galat lain: 20–30 detik).

### `GET /api/health`

```json
{ "ok": true, "name": "BintangOverlay MLBB", "version": "1.0.0", "time": "…", "service": { "cachedPlayers": 0, "inFlight": 0, "ttlMs": 60000 } }
```

### `GET /api/ranks`

Mengembalikan `{ ok: true, data: [ …10 tier… ] }`; setiap tier berisi `key`, `name`, `tierNumber`, `icon`, `accent`, `rangeLabel`, `chip`, `desc`, `isMythic`, `divisions`, `starsPerDivision`.

---

## Cara Kerja Singkat

- Server lokal (`server.mjs`) membuka **sesi tamu sekali pakai** ke server game MLBB lewat protokol native komunitas [`mlbb-stalk`](https://github.com/HiuraKiyowoo/mlbb-stalk): login → ambil profil → ambil statistik → tutup sesi (± 1–2 detik per lookup).
- Sesi tamu MLBB otomatis ditutup server setelah ± 5–6 detik tanpa aktivitas, jadi setiap lookup yang tidak kena cache selalu memakai sesi baru (antrean serial + jeda login 350 ms).
- Hasil disimpan di cache memori dan `data/cache.json` (TTL 60 detik). Polling overlay memakai cache sampai kedaluwarsa.
- Jika pengambilan profil gagal, server mencoba sekali lagi dengan sesi baru sebelum menyimpulkan akun tidak ditemukan. Jika tetap gagal dan sudah ada data lama, data lama dikirim dengan `stale: true` + peringatan.
- Jika profil berhasil diperbarui tetapi statistik gagal diambil, profil baru tetap dipakai dan **winrate terakhir yang tersimpan dipertahankan** (dengan peringatan) supaya angka winrate tidak hilang hanya karena gangguan sesaat.

### Pemetaan rank

`rankLevel` dari profil publik dipetakan ke 10 tier:

| Tier | `rankLevel` | Bintang |
| --- | --- | --- |
| Warrior | 1–10 | Divisi III–I, 3★/divisi (perkiraan) |
| Elite | 11–25 | Divisi III–I, 4★/divisi (perkiraan) |
| Master | 26–45 | Divisi IV–I, 4★/divisi (perkiraan) |
| Grandmaster | 46–75 | Divisi V–I, 5★/divisi (perkiraan) |
| Epic | 76–105 | Divisi V–I, 5★/divisi (perkiraan) |
| Legend | 106–135 | Divisi V–I, 5★/divisi (perkiraan) |
| Mythic | 136–160 | 0–24★ (persis) |
| Mythical Honor | 161–185 | 25–49★ (persis) |
| Mythical Glory | 186–235 | 50–99★ (persis) |
| Mythical Immortal | 236+ | 100+★ (persis) |

- Winrate: `ranked` = mode Ranked, `classic` = mode Classic, `overall` = total semua mode dari statistik publik.
- `Glorious Mythic` (nama di protokol untuk 100★+) ditampilkan sebagai **Mythical Immortal**.

---

## Konfigurasi (opsional)

Variabel lingkungan untuk `server.mjs`:

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `PORT` | `8090` | Port awal; otomatis mencoba port berikutnya hingga +11 jika terpakai. |
| `HOST` | `127.0.0.1` | Alamat bind. Biarkan `127.0.0.1` agar hanya bisa diakses komputer sendiri. |
| `MLBB_CACHE_TTL` | `60000` | Umur cache dalam milidetik (minimal 15000). |
| `MLBB_DEBUG` | — | Opsional; aktifkan log debug frame protokol dari pustaka `mlbb-stalk` (bising). |

Contoh (PowerShell): `$env:PORT=9000; node server.mjs --open`

Contoh (bash): `PORT=9000 node server.mjs --open`

File `.env.example` disediakan sebagai template. Aplikasi **tidak** memuat `.env` secara otomatis; dengan Node.js 22.15+ jalankan:

```bash
node --env-file=.env server.mjs --open
```

File `.env` sudah dikecualikan di `.gitignore` — jangan pernah meng-commit kredensial atau konfigurasi lokal.

---

## Privasi & Keamanan

- **Hanya data publik dalam game.** Tidak ada login akun, password, OTP, atau API key yang diminta, disimpan, atau dikirim ke pihak ketiga; permintaan berjalan langsung dari komputer kamu ke server MLBB.
- **Cache lokal berisi data publik akun yang pernah dicari** (Role ID, Server ID, nama, rank, statistik, URL avatar) di `data/cache.json`. Folder `data/` bersifat lokal, sudah di-`.gitignore`, dan aman dihapus kapan saja. Jangan meng-commit atau membagikan folder tersebut.
- **Server hanya untuk komputer sendiri.** Default bind `127.0.0.1` dan tidak memiliki autentikasi. Jangan ubah `HOST` ke `0.0.0.0`/alamat LAN tanpa memahami risikonya.
- Path traversal ke luar `public/` ditolak; `data/`, `lib/`, `runtime/`, dan file proyek lain tidak dilayani sebagai file statis.

---

## Troubleshooting

| Gejala | Penyebab & solusi |
| --- | --- |
| Halaman tidak terbuka di `localhost:8090` | Port terpakai aplikasi lain — lihat jendela server, alamat port bisa berbeda (8090–8101). Pastikan jendela launcher masih berjalan. |
| Pill "Server lokal tidak aktif" di panel | Server sudah berhenti. Jalankan ulang `start.bat` / `./start.sh` / `npm start`. |
| "Akun tidak ditemukan atau Server ID tidak cocok" | Periksa Role ID dan Server ID dari profil MLBB (angka dalam tanda kurung). Pastikan keduanya cocok. ID yang salah butuh ± 10–20 detik untuk dipastikan tidak ada (server mencoba 2 sesi tamu). |
| "Server login MLBB sedang tidak bisa dihubungi" / label "Gagal memperbarui" di overlay (sebelah badge LIVE) | Server MLBB sedang membatasi (rate limit) atau koneksi bermasalah. Biasanya pulih sendiri dalam beberapa menit. Hindari refresh berulang/`force=1` terus-menerus. Overlay otomatis mencoba lagi. Jika sebelumnya data/winrate sudah pernah tampil, nilainya dipertahankan sambil menunggu pembaruan. |
| Winrate menampilkan "—" / "Belum ada match" padahal akun aktif | Permintaan statistik ke server MLBB sedang gagal (timeout sesaat). Data profil tetap tampil; winrate akan terisi pada pembaruan berikutnya (otomatis tiap interval refresh). |
| Lookup pertama terasa lama (beberapa detik) | Wajar: login tamu + profil + statistik ± 1–2 detik saat normal; bisa lebih lama saat server MLBB sibuk. Cache membuat refresh berikutnya instan. |
| Overlay kosong di OBS / TikTok Live Studio | Pastikan URL benar (mulai dengan `http://localhost:PORT/overlay?...`), ukuran Browser Source sesuai layout, dan jendela server masih berjalan. Coba refresh sumber atau uji URL di browser biasa. |
| Overlay menampilkan pesan "URL overlay belum lengkap" | `id` harus 4–15 angka dan `zone` 1–7 angka. Salin ulang URL dari panel Studio. |
| Avatar tidak muncul | Avatar diambil dari CDN Moonton (`akmpicture.youngjoygame.com`); jika gagal dimuat, inisial nama ditampilkan. Pastikan internet aktif. |
| Ingin mereset cache | Tutup server, hapus `data/cache.json` (atau folder `data/`), jalankan lagi. |
| Launcher bilang Node.js tidak ditemukan | Pasang Node.js 22.15+ (lihat **Unduh & Kebutuhan**), pastikan `node` ada di PATH, lalu jalankan `node server.mjs --open`. |
| `./start.sh` tidak bisa dieksekusi | Jalankan `chmod +x start.sh` atau langsung `sh start.sh`. |

---

## Batasan & Catatan Penting

- **Protokol tidak resmi.** Aplikasi ini memakai protokol komunitas (`mlbb-stalk`) yang meniru sesi tamu game. Jika Moonton memperbarui game/versi client, protokol bisa berubah dan perlu pembaruan pustaka `lib/mlbb-stalk.mjs` dari upstream.
- **Rate limit server MLBB.** Login tamu yang terlalu sering (mis. berpindah-pindah akun, refresh berulang, atau menguji ID salah berkali-kali) bisa membuat server MLBB membatasi login sementara. Gejalanya lookup lambat/gagal lalu pulih sendiri. Untuk pemakaian normal (1 akun, refresh 60 detik) umumnya lancar.
- **Bintang di bawah Mythic adalah perkiraan.** Data publik hanya membuka `rankLevel`; untuk Mythic ke atas bintang dihitung persis (`rankLevel − 136`), sedangkan divisi & bintang tier bawah dipetakan dari `rankLevel` dan ditandai `starsEstimated: true`. Angka yang tampil adalah pendekatan terbaik dari data yang tersedia.
- **Bukan data real-time.** Data di-cache 60 detik (dapat diubah lewat parameter `refresh` 20–600 detik). Perubahan rank di game baru terlihat setelah data berikutnya diambil.
- **Hanya data publik dalam game.** Tidak ada login akun, password, OTP, atau data pribadi yang diminta/dikirim ke pihak ketiga.

---

## Struktur Proyek

```
mlbb-live-overlay/
├─ start.bat              # Launcher Windows (pakai runtime\node.exe bila ada, jika tidak node dari PATH)
├─ start.sh               # Launcher macOS/Linux (butuh Node.js 22.15+)
├─ server.mjs             # HTTP server lokal + API + file statis
├─ package.json
├─ .env.example           # Template variabel lingkungan opsional (Port, Host, TTL cache)
├─ .gitignore
├─ lib/
│  ├─ mlbb-stalk.mjs      # Protokol tamu MLBB (upstream MIT, tidak diubah)
│  ├─ mlbb-stalk.LICENSE  # Lisensi MIT upstream mlbb-stalk
│  ├─ mlbb-service.mjs    # Antrean, sesi sekali pakai, cache, fallback
│  └─ ranks.mjs           # Definisi 10 tier & normalisasi rankLevel
├─ public/
│  ├─ control.html        # Panel Studio (/)
│  ├─ overlay.html        # Overlay transparan (/overlay)
│  ├─ ranks.html          # Galeri rank (/ranks)
│  ├─ css/  js/           # Gaya & logika (tanpa framework)
│  ├─ ranks/*.png         # 10 emblem rank
│  └─ assets/fonts/       # Sora & Plus Jakarta Sans (OFL) + teks lisensi
└─ data/                  # Cache runtime (dibuat otomatis, TIDAK di-commit, aman dihapus)
```

---

## Kredit & Lisensi

- **Protokol MLBB**: [`HiuraKiyowoo/mlbb-stalk`](https://github.com/HiuraKiyowoo/mlbb-stalk) — MIT License © 2026 Arsyilla (original `@xstbot/sniff-mlbb-stalk`) & HiuraKiyowoo. Salinan lisensi ada di `lib/mlbb-stalk.LICENSE`. File `lib/mlbb-stalk.mjs` dipertahankan tanpa perubahan dari upstream; template protokol di dalamnya memuat konstanta identitas perangkat statis bawaan pustaka upstream, bukan kredensial pengguna.
- **Font**: Sora & Plus Jakarta Sans — SIL Open Font License 1.1 (salinan lisensi di `public/assets/fonts/OFL-Sora.txt` dan `OFL-PlusJakartaSans.txt`).
- **Emblem rank & data MLBB**: milik Moonton. Emblem rank dikumpulkan dari repositori komunitas dan dipakai untuk keperluan overlay penggemar; **izin redistribusi aset emblem belum terdokumentasi secara formal** — peninjauan lisensi diperlukan sebelum publikasi ulang atau penggunaan komersial.
- **Kode proyek ini**: dibuat untuk keperluan komunitas — bebas dipakai dan dimodifikasi untuk overlay stream pribadi. Belum ada file `LICENSE` formal untuk kode proyek ini.

Proyek ini **tidak berafiliasi dengan, disponsori, atau disetujui oleh Moonton**. Mobile Legends: Bang Bang adalah merek dagang Moonton.
