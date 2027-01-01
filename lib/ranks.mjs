/**
 * Data & aturan rank Mobile Legends: Bang Bang.
 * Satu sumber untuk API (/api/ranks, /api/player) dan galeri di halaman kontrol.
 *
 * rankLevel adalah nilai mentah profil publik MLBB (didekode oleh protokol
 * komunitas mlbb-stalk):
 *   Warrior 1–10 · Elite 11–25 · Master 26–45 · Grandmaster 46–75
 *   Epic 76–105 · Legend 106–135 · Mythic 136–160 · Mythical Honor 161–185
 *   Mythical Glory 186–235 · Mythical Immortal (Glorious Mythic) 236+
 *
 * Untuk Mythic ke atas, bintang = rankLevel - 136 (persis).
 * Di bawah Mythic, divisi dipetakan dari rankLevel dan bintang di dalam divisi
 * adalah pendekatan terbaik (game tidak membuka angka bintang secara terpisah).
 */
export const MYTHIC_START = 136;

export const TIERS = [
  {
    key: 'warrior', name: 'Warrior', start: 1, end: 10,
    divisions: ['III', 'II', 'I'], per: 3,
    accent: '#d7a97a', accent2: '#8f6848', accentRgb: '215, 169, 122',
    chip: '3★ / divisi', rangeLabel: 'Divisi III–I · 3★ per divisi',
    desc: 'Langkah pertama di Land of Dawn.',
  },
  {
    key: 'elite', name: 'Elite', start: 11, end: 25,
    divisions: ['III', 'II', 'I'], per: 4,
    accent: '#c3d4f0', accent2: '#6f8fbe', accentRgb: '195, 212, 240',
    chip: '4★ / divisi', rangeLabel: 'Divisi III–I · 4★ per divisi',
    desc: 'Mulai menguasai dasar pertandingan.',
  },
  {
    key: 'master', name: 'Master', start: 26, end: 45,
    divisions: ['IV', 'III', 'II', 'I'], per: 4,
    accent: '#ffd26a', accent2: '#c98f2e', accentRgb: '255, 210, 106',
    chip: '4★ / divisi', rangeLabel: 'Divisi IV–I · 4★ per divisi',
    desc: 'Konsisten dan siap menantang tier atas.',
  },
  {
    key: 'grandmaster', name: 'Grandmaster', start: 46, end: 75,
    divisions: ['V', 'IV', 'III', 'II', 'I'], per: 5,
    accent: '#8ec5ff', accent2: '#3f7fe0', accentRgb: '142, 197, 255',
    chip: '5★ / divisi', rangeLabel: 'Divisi V–I · 5★ per divisi',
    desc: 'Refleks cepat, mulai diperhitungkan.',
  },
  {
    key: 'epic', name: 'Epic', start: 76, end: 105,
    divisions: ['V', 'IV', 'III', 'II', 'I'], per: 5,
    accent: '#55e1c2', accent2: '#178f86', accentRgb: '85, 225, 194',
    chip: '5★ / divisi', rangeLabel: 'Divisi V–I · 5★ per divisi',
    desc: 'Arena sesungguhnya dimulai di sini.',
  },
  {
    key: 'legend', name: 'Legend', start: 106, end: 135,
    divisions: ['V', 'IV', 'III', 'II', 'I'], per: 5,
    accent: '#ffbb6b', accent2: '#e8663e', accentRgb: '255, 187, 107',
    chip: '5★ / divisi', rangeLabel: 'Divisi V–I · 5★ per divisi',
    desc: 'Sudah dekat dengan gerbang Mythic.',
  },
  {
    key: 'mythic', name: 'Mythic', isMythic: true, minStars: 0, nextStars: 25,
    accent: '#cf8bff', accent2: '#7f46e8', accentRgb: '207, 139, 255',
    chip: '0 – 24 ★', rangeLabel: '0 – 24 bintang',
    desc: 'Gerbang para pemain kompetitif.',
  },
  {
    key: 'mythical-honor', name: 'Mythical Honor', isMythic: true, minStars: 25, nextStars: 50,
    accent: '#66d3ff', accent2: '#2979ff', accentRgb: '102, 211, 255',
    chip: '25 – 49 ★', rangeLabel: '25 – 49 bintang',
    desc: 'Konsistensi di level tertinggi.',
  },
  {
    key: 'mythical-glory', name: 'Mythical Glory', isMythic: true, minStars: 50, nextStars: 100,
    accent: '#ffd166', accent2: '#ff7a2f', accentRgb: '255, 209, 102',
    chip: '50 – 99 ★', rangeLabel: '50 – 99 bintang',
    desc: 'Kelas atas Land of Dawn.',
  },
  {
    key: 'mythical-immortal', name: 'Mythical Immortal', isMythic: true, minStars: 100, nextStars: null,
    accent: '#ffe7a8', accent2: '#c08cff', accentRgb: '255, 231, 168',
    chip: '100+ ★', rangeLabel: '100+ bintang',
    desc: 'Puncak tertinggi ranked MLBB.',
  },
];

export function listRanks() {
  return TIERS.map((t, i) => ({
    key: t.key,
    name: t.name,
    tierNumber: i + 1,
    icon: `/ranks/${t.key}.png`,
    accent: t.accent,
    accent2: t.accent2,
    accentRgb: t.accentRgb,
    rangeLabel: t.rangeLabel,
    chip: t.chip,
    desc: t.desc,
    isMythic: !!t.isMythic,
    divisions: t.divisions || null,
    starsPerDivision: t.per || null,
  }));
}

const clampPct = (n) => Math.max(0, Math.min(100, Math.round(n * 10) / 10));

const unranked = () => {
  const t = TIERS[0];
  return {
    key: 'unranked', name: 'Unranked', division: '', fullName: 'Unranked',
    tierNumber: 0, icon: `/ranks/${t.key}.png`,
    accent: t.accent, accent2: t.accent2, accentRgb: t.accentRgb,
    stars: 0, starsFloor: 0, starsCap: 0, starsToNext: 0, nextName: 'Warrior',
    progress: 0, starsNote: 'Belum ada data rank musim ini',
    isMythicTier: false, starsEstimated: false, rankLevel: 0,
  };
};

/**
 * Ubah rankLevel publik dari profil menjadi objek rank yang siap ditampilkan.
 */
export function normalizeRank(rankLevelInput) {
  const level = Number(rankLevelInput);
  if (!Number.isFinite(level) || level <= 0) return unranked();

  let tier;
  let division = '';
  let stars = 0;
  let starsFloor = 0;
  let starsCap = 0;
  let starsToNext = 0;
  let nextName = null;
  let progress = 0;
  let starsNote = '';
  let starsEstimated = false;
  let isMythicTier = false;

  if (level >= MYTHIC_START) {
    isMythicTier = true;
    stars = Math.max(0, Math.floor(level - MYTHIC_START));
    const mythicTiers = TIERS.filter((t) => t.isMythic);
    tier = [...mythicTiers].reverse().find((t) => stars >= t.minStars) || mythicTiers[0];
    starsFloor = tier.minStars;
    starsCap = tier.nextStars;

    if (tier.nextStars == null) {
      starsToNext = 0;
      progress = 100;
      nextName = null;
      starsNote = 'Peringkat tertinggi MLBB · jaga konsistensi!';
    } else {
      starsToNext = Math.max(0, tier.nextStars - stars);
      progress = clampPct(((stars - tier.minStars) / (tier.nextStars - tier.minStars)) * 100);
      const nextTier = TIERS.find((t) => t.minStars === tier.nextStars);
      nextName = nextTier ? nextTier.name : null;
      starsNote = nextName ? `${starsToNext}★ lagi ke ${nextName}` : 'Peringkat tertinggi MLBB';
    }
  } else {
    tier = TIERS.find((t) => !t.isMythic && level >= t.start && level <= t.end) || TIERS[0];
    starsEstimated = true;
    const divCount = tier.divisions.length;
    const span = (tier.end - tier.start + 1) / divCount;
    const idx = Math.max(0, Math.min(divCount - 1, Math.floor((level - tier.start) / span)));
    division = tier.divisions[idx];
    const offset = Math.floor(level - tier.start - idx * span + 1e-6);
    starsFloor = 0;
    starsCap = tier.per;
    stars = Math.max(0, Math.min(tier.per, offset));
    starsToNext = Math.max(0, tier.per - stars);
    progress = clampPct((stars / tier.per) * 100);

    const nextDiv = tier.divisions[idx + 1];
    const tierIdx = TIERS.indexOf(tier);
    const nextTier = TIERS[tierIdx + 1];
    nextName = nextDiv ? `${tier.name} ${nextDiv}` : (nextTier ? nextTier.name : null);
    starsNote = nextName
      ? (starsToNext > 0 ? `${starsToNext}★ lagi ke ${nextName}` : `Siap promosi ke ${nextName}`)
      : 'Peringkat tertinggi';
  }

  const fullName = division ? `${tier.name} ${division}` : tier.name;

  return {
    key: tier.key,
    name: tier.name,
    division,
    fullName,
    tierNumber: TIERS.indexOf(tier) + 1,
    icon: `/ranks/${tier.key}.png`,
    accent: tier.accent,
    accent2: tier.accent2,
    accentRgb: tier.accentRgb,
    stars,
    starsFloor,
    starsCap,
    starsToNext,
    nextName,
    progress,
    starsNote,
    isMythicTier,
    starsEstimated,
    rankLevel: level,
  };
}
