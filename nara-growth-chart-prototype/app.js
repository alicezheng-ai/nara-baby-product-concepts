// ─────────────────────────────────────────────────────────────────────────────
// app.js  ·  Growth Chart Fix prototype
// Nara Baby Product Concepts  ·  nara-growth-chart-prototype
//
// The simulated "chart" is a vanilla SVG drawn in-memory.
// There is no backend, no real Nara data, and no build step.
// ─────────────────────────────────────────────────────────────────────────────

// ── Constants ─────────────────────────────────────────────────────────────────

const KG_TO_LBS = 2.20462;

// WHO Boys weight-for-age reference data (kg), days 0–28
// Source: WHO Child Growth Standards, 2006
const WHO_DATA = [
  { d:  0, p3: 2.50, p10: 2.78, p25: 3.02, p50: 3.30, p75: 3.60, p90: 3.90, p97: 4.30 },
  { d:  7, p3: 2.62, p10: 2.93, p25: 3.20, p50: 3.50, p75: 3.82, p90: 4.13, p97: 4.56 },
  { d: 14, p3: 2.73, p10: 3.07, p25: 3.37, p50: 3.71, p75: 4.04, p90: 4.37, p97: 4.83 },
  { d: 21, p3: 2.88, p10: 3.23, p25: 3.56, p50: 3.93, p75: 4.29, p90: 4.63, p97: 5.12 },
  { d: 28, p3: 3.06, p10: 3.44, p25: 3.79, p50: 4.18, p75: 4.57, p90: 4.93, p97: 5.45 },
];

const PCTILE_KEYS = ['p3', 'p10', 'p25', 'p50', 'p75', 'p90', 'p97'];

const PCTILE_CONFIG = {
  p3:  { label: '3rd',  color: '#BFDBFE', width: 1,   dash: '5,4' },
  p10: { label: '10th', color: '#93C5FD', width: 1,   dash: '5,3' },
  p25: { label: '25th', color: '#60A5FA', width: 1.5, dash: ''    },
  p50: { label: '50th', color: '#1D4ED8', width: 2.5, dash: ''    },  // median: thickest
  p75: { label: '75th', color: '#60A5FA', width: 1.5, dash: ''    },
  p90: { label: '90th', color: '#93C5FD', width: 1,   dash: '5,3' },
  p97: { label: '97th', color: '#BFDBFE', width: 1,   dash: '5,4' },
};

// Measurements read from the Nara app screenshot.
// Used only to illustrate the visualization problem — not real Nara data.
const SAI_DATA = [
  { day:  0, kg: 3.40 },
  { day:  2, kg: 3.27 },
  { day:  4, kg: 3.29 },
  { day:  6, kg: 3.31 },
  { day: 14, kg: 3.45 },
  { day: 18, kg: 3.62, pct: '28th' },   // confirmed from tooltip in screenshot
];

// ── SVG Layout ────────────────────────────────────────────────────────────────

const SVG_W  = 560;
const SVG_H  = 300;
const M      = { top: 16, right: 56, bottom: 36, left: 52 };
const PLOT_W = SVG_W - M.left - M.right;   // 452 px
const PLOT_H = SVG_H - M.top  - M.bottom;  // 248 px
const X_MAX  = 24;                          // chart shows days 0–24

// Y ranges chosen to give clean tick spacing in each unit
const Y_RANGE = {
  kg:  { min: 2.35, max: 5.65 },
  lbs: { min: 5.15, max: 12.45 },
};

const Y_TICKS = {
  kg:  [2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5],
  lbs: [6, 7, 8, 9, 10, 11, 12],
};

// ── State ─────────────────────────────────────────────────────────────────────

let activeUnit = 'kg';

// ── Scale Helpers ─────────────────────────────────────────────────────────────

function xPx(day) {
  return M.left + (day / X_MAX) * PLOT_W;
}

function yPx(v, unit) {
  const { min, max } = Y_RANGE[unit];
  return M.top + PLOT_H - ((v - min) / (max - min)) * PLOT_H;
}

// ── WHO Interpolation ─────────────────────────────────────────────────────────

// Linear interpolation between the two surrounding WHO reference rows.
function whoAt(day) {
  for (let i = 0; i < WHO_DATA.length - 1; i++) {
    const lo = WHO_DATA[i];
    const hi = WHO_DATA[i + 1];
    if (day >= lo.d && day <= hi.d) {
      const t   = (day - lo.d) / (hi.d - lo.d);
      const row = { d: day };
      PCTILE_KEYS.forEach(k => { row[k] = lo[k] + t * (hi[k] - lo[k]); });
      return row;
    }
  }
  return WHO_DATA[WHO_DATA.length - 1];
}

// ── SVG Namespace Helper ──────────────────────────────────────────────────────

function svgEl(tag, attrs, text) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  if (attrs) Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  if (text != null) e.textContent = text;
  return e;
}

// ── Build Path for a Percentile Curve ────────────────────────────────────────

function curvePath(key, unit) {
  const pts = [];
  for (let d = 0; d <= X_MAX; d += 0.5) {
    const row = whoAt(d);
    const v   = unit === 'kg' ? row[key] : row[key] * KG_TO_LBS;
    pts.push(`${xPx(d).toFixed(1)},${yPx(v, unit).toFixed(1)}`);
  }
  return 'M ' + pts.join(' L ');
}

// ── Main Render ───────────────────────────────────────────────────────────────

function render(unit) {
  activeUnit = unit;

  const svg = document.getElementById('chart');
  svg.innerHTML = '';
  svg.setAttribute('viewBox', `0 0 ${SVG_W} ${SVG_H}`);

  // ── Horizontal grid lines + Y-axis labels ──
  // FIX: Y-axis label unit always matches the active toggle
  Y_TICKS[unit].forEach(v => {
    const y     = yPx(v, unit);
    const label = unit === 'kg' ? `${v.toFixed(1)} kg` : `${v} lb`;

    svg.appendChild(svgEl('line', {
      x1: M.left, y1: y,
      x2: M.left + PLOT_W, y2: y,
      stroke: '#F1F5F9', 'stroke-width': 1,
    }));

    svg.appendChild(svgEl('text', {
      x: M.left - 6, y: y + 4,
      'text-anchor': 'end',
      fill: '#94A3B8',
      'font-size': 10,
      'font-family': '-apple-system, BlinkMacSystemFont, sans-serif',
    }, label));
  });

  // ── X-axis ticks + labels ──
  [0, 4, 8, 12, 16, 20, 24].forEach(d => {
    const x = xPx(d);

    svg.appendChild(svgEl('line', {
      x1: x, y1: M.top + PLOT_H,
      x2: x, y2: M.top + PLOT_H + 4,
      stroke: '#CBD5E1', 'stroke-width': 1,
    }));

    svg.appendChild(svgEl('text', {
      x, y: M.top + PLOT_H + 14,
      'text-anchor': 'middle',
      fill: '#94A3B8',
      'font-size': 10,
      'font-family': '-apple-system, BlinkMacSystemFont, sans-serif',
    }, d === 0 ? 'birth' : `${d}d`));
  });

  // ── WHO percentile curves ──
  // Rendered bottom-to-top so the median (p50) sits on top visually
  PCTILE_KEYS.forEach(k => {
    const cfg = PCTILE_CONFIG[k];
    svg.appendChild(svgEl('path', {
      d: curvePath(k, unit),
      fill: 'none',
      stroke: cfg.color,
      'stroke-width': cfg.width,
      'stroke-dasharray': cfg.dash,
      'stroke-linecap': 'round',
    }));
  });

  // ── Percentile labels on right edge ──
  // Subset to avoid crowding; median is bold
  const edgeRow = whoAt(X_MAX);
  ['p10', 'p25', 'p50', 'p75', 'p90'].forEach(k => {
    const cfg = PCTILE_CONFIG[k];
    const v   = unit === 'kg' ? edgeRow[k] : edgeRow[k] * KG_TO_LBS;

    svg.appendChild(svgEl('text', {
      x: M.left + PLOT_W + 5,
      y: yPx(v, unit) + 4,
      fill: cfg.color,
      'font-size': 9,
      'font-weight': k === 'p50' ? 700 : 400,
      'font-family': '-apple-system, BlinkMacSystemFont, sans-serif',
    }, cfg.label));
  });

  // ── Sai's connecting line ──
  const linePts = SAI_DATA.map(d => {
    const v = unit === 'kg' ? d.kg : d.kg * KG_TO_LBS;
    return `${xPx(d.day).toFixed(1)},${yPx(v, unit).toFixed(1)}`;
  }).join(' ');

  svg.appendChild(svgEl('polyline', {
    points: linePts,
    fill: 'none',
    stroke: '#F59E0B',
    'stroke-width': 2.5,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  }));

  // ── Sai's data-point dots ──
  // FIX: solid filled circles for every confirmed measurement.
  // Latest point gets an ambient halo instead of an open circle.
  SAI_DATA.forEach((d, i) => {
    const isLatest = i === SAI_DATA.length - 1;
    const v  = unit === 'kg' ? d.kg : d.kg * KG_TO_LBS;
    const cx = xPx(d.day);
    const cy = yPx(v, unit);

    if (isLatest) {
      svg.appendChild(svgEl('circle', {
        cx, cy, r: 13,
        fill: '#F59E0B', opacity: 0.13,
      }));
    }

    const dot = svgEl('circle', {
      cx, cy,
      r: isLatest ? 6 : 4,
      fill: isLatest ? '#F59E0B' : 'white',
      stroke: '#F59E0B',
      'stroke-width': 2.5,
      style: 'cursor: pointer;',
    });

    dot.addEventListener('mouseenter', () => showTooltip(d, cx, cy));
    dot.addEventListener('mouseleave', hideTooltip);

    // Touch support — preventDefault stops the ghost click
    dot.addEventListener('touchstart', e => {
      e.preventDefault();
      showTooltip(d, cx, cy);
    });
    dot.addEventListener('touchend', hideTooltip);

    svg.appendChild(dot);
  });

  // ── Update linked UI ──
  buildLegend();
  updateStats(unit);
}

// ── Legend ────────────────────────────────────────────────────────────────────

function buildLegend() {
  const legend = document.getElementById('legend');
  legend.innerHTML = '';

  // Show a readable subset of percentile lines
  ['p10', 'p25', 'p50', 'p75', 'p90'].forEach(k => {
    const cfg  = PCTILE_CONFIG[k];
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.innerHTML = `
      <svg width="18" height="8" aria-hidden="true">
        <line x1="0" y1="4" x2="18" y2="4"
          stroke="${cfg.color}"
          stroke-width="${cfg.width}"
          ${cfg.dash ? `stroke-dasharray="${cfg.dash}"` : ''}
        />
      </svg>
      <span>${cfg.label}</span>
    `;
    legend.appendChild(item);
  });

  const saiItem = document.createElement('div');
  saiItem.className = 'legend-item sai';
  saiItem.innerHTML = `
    <svg width="18" height="8" aria-hidden="true">
      <circle cx="9" cy="4" r="3.5" fill="#F59E0B" />
    </svg>
    <span>Sai</span>
  `;
  legend.appendChild(saiItem);
}

// ── Tooltip ───────────────────────────────────────────────────────────────────

function showTooltip(d, svgCx, svgCy) {
  const tooltip = document.getElementById('tooltip');
  const kg      = d.kg;
  const lbs     = kg * KG_TO_LBS;
  const wk      = Math.floor(d.day / 7);
  const rem     = d.day % 7;
  const age     = wk > 0 ? `${wk}w${rem > 0 ? ` ${rem}d` : ''}` : `${d.day}d`;

  // FIX: always show both kg and lbs, regardless of active unit
  tooltip.innerHTML = `
    <div class="tt-age">Day ${d.day} · Age ${age}</div>
    <div class="tt-primary">${kg.toFixed(2)}<span class="tt-unit"> kg</span></div>
    <div class="tt-secondary">${lbs.toFixed(2)} lbs</div>
    ${d.pct ? `<div class="tt-pct">${d.pct} percentile · WHO Boys</div>` : ''}
  `;

  // Convert SVG coordinates → viewport coordinates
  // Uses getBoundingClientRect + scale factor to handle CSS-resized SVGs
  const svg    = document.getElementById('chart');
  const rect   = svg.getBoundingClientRect();
  const scaleX = rect.width  / SVG_W;
  const scaleY = rect.height / SVG_H;

  const screenX = svgCx * scaleX + rect.left;
  const screenY = svgCy * scaleY + rect.top;

  // Show first so we can read actual rendered dimensions
  tooltip.classList.remove('hidden');

  const ttW = tooltip.offsetWidth  || 140;
  const ttH = tooltip.offsetHeight || 110;

  // Default: above the dot; flip below if above viewport
  let left = screenX - ttW / 2;
  let top  = screenY - ttH - 12;

  left = Math.max(8, Math.min(left, window.innerWidth - ttW - 8));
  if (top < 8) top = screenY + 20;

  tooltip.style.left = `${left}px`;
  tooltip.style.top  = `${top}px`;
}

function hideTooltip() {
  document.getElementById('tooltip').classList.add('hidden');
}

// ── Stats Card ────────────────────────────────────────────────────────────────

// FIX: renders both units simultaneously; toggle changes which is displayed first
function updateStats(unit) {
  const latest   = SAI_DATA[SAI_DATA.length - 1];
  const kg       = latest.kg;
  const lbs      = kg * KG_TO_LBS;
  const primary   = unit === 'kg'  ? `${kg.toFixed(2)} kg`   : `${lbs.toFixed(2)} lbs`;
  const secondary = unit === 'kg'  ? `${lbs.toFixed(2)} lbs` : `${kg.toFixed(2)} kg`;

  document.getElementById('stat-primary').textContent   = primary;
  document.getElementById('stat-secondary').textContent = `= ${secondary}`;
}

// ── Unit Toggle ───────────────────────────────────────────────────────────────

document.querySelectorAll('.toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render(btn.dataset.unit);
  });
});

// ── Fix Panel ─────────────────────────────────────────────────────────────────

const fixPanel  = document.querySelector('.fix-panel');
const fixHeader = document.querySelector('.fix-panel-header');

function toggleFixPanel() {
  const isOpen = fixPanel.classList.toggle('open');
  fixHeader.setAttribute('aria-expanded', isOpen);
}

fixHeader.addEventListener('click', toggleFixPanel);
fixHeader.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    toggleFixPanel();
  }
});

// ── Init ──────────────────────────────────────────────────────────────────────

render('kg');
