import { $, escapeHtml } from './common.js';

const ladder = $('#ladder');
const grid = $('#rankGrid');

const DOWNLOAD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7.5 11.5L12 16l4.5-4.5"/><path d="M5 20h14"/></svg>';

const vars = (rank) => `--accent: ${rank.accent}; --accent-2: ${rank.accent2}; --accent-rgb: ${rank.accentRgb};`;

function renderLadder(ranks) {
  ladder.innerHTML = ranks.map((rank) => `
    <a class="ladder__item" href="#rank-${escapeHtml(rank.key)}" style="${vars(rank)}" title="${escapeHtml(rank.name)} — ${escapeHtml(rank.rangeLabel)}">
      <span class="ladder__art"><img src="${escapeHtml(rank.icon)}" alt="" width="128" height="128" draggable="false"></span>
      <b>${escapeHtml(rank.name)}</b>
      <small>${escapeHtml(rank.chip)}</small>
    </a>`).join('<span class="ladder__sep" aria-hidden="true">›</span>');
  ladder.removeAttribute('aria-busy');
}

function renderGrid(ranks) {
  grid.innerHTML = ranks.map((rank) => {
    const meta = rank.isMythic ? 'Tier Mythic+' : `${rank.divisions?.length ?? 0} divisi`;
    return `
    <article class="rank-card" id="rank-${escapeHtml(rank.key)}" style="${vars(rank)}" aria-labelledby="rank-name-${escapeHtml(rank.key)}">
      <header class="rank-card__top">
        <span class="rank-card__tier">Tier ${String(rank.tierNumber).padStart(2, '0')}</span>
        <span class="rank-card__chip">${escapeHtml(rank.chip)}</span>
      </header>
      <div class="rank-card__art">
        <span class="rank-card__rings" aria-hidden="true"></span>
        <img src="${escapeHtml(rank.icon)}" alt="Emblem rank ${escapeHtml(rank.name)} Mobile Legends: Bang Bang" width="512" height="512" loading="lazy" decoding="async" draggable="false">
      </div>
      <h3 class="rank-card__name" id="rank-name-${escapeHtml(rank.key)}">${escapeHtml(rank.name)}</h3>
      <p class="rank-card__range">${escapeHtml(rank.rangeLabel)}</p>
      <p class="rank-card__desc">${escapeHtml(rank.desc)}</p>
      <footer class="rank-card__foot">
        <span class="rank-card__meta">${escapeHtml(meta)}</span>
        <a class="rank-card__dl" href="${escapeHtml(rank.icon)}" download="mlbb-rank-${escapeHtml(rank.key)}.png" aria-label="Unduh emblem ${escapeHtml(rank.name)} dalam format PNG">${DOWNLOAD_ICON} PNG</a>
      </footer>
    </article>`;
  }).join('');
}

async function loadRanks() {
  try {
    const res = await fetch('/api/ranks', { cache: 'no-store', headers: { Accept: 'application/json' } });
    const payload = await res.json();
    if (!res.ok || !payload?.ok || !Array.isArray(payload.data)) throw new Error('bad payload');
    renderLadder(payload.data);
    renderGrid(payload.data);
  } catch {
    const message = `
      <div class="ranks-error">
        <strong>Galeri rank gagal dimuat.</strong><br>
        Pastikan server lokal (start.bat) masih berjalan, lalu coba lagi.
        <br><button type="button" id="btnRetryRanks">Coba lagi</button>
      </div>`;
    ladder.innerHTML = '<div class="ladder-skeleton"></div><div class="ladder-skeleton"></div><div class="ladder-skeleton"></div><div class="ladder-skeleton"></div><div class="ladder-skeleton"></div>';
    grid.innerHTML = message;
    $('#btnRetryRanks')?.addEventListener('click', () => {
      ladder.setAttribute('aria-busy', 'true');
      grid.innerHTML = Array.from({ length: 10 }, () => '<div class="rank-skeleton"></div>').join('');
      loadRanks();
    });
  }
}

loadRanks();
