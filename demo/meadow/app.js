// GitHub 초원 — 시안의 MeadowSection.tsx(React)를 그대로 옮긴 바닐라 바인딩.
// 엔진 · 모델 · 식물 SVG는 시안 원본을 묶은 meadow-engine.js를 그대로 씁니다.
import { MeadowEngine, buildFieldModel, FIELD_DEFS, levelOf } from './meadow-engine.js';
import { installFastAtlas } from './atlas-fast.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 시안 목 데이터의 '내 프로필'(meadow_seed 424242 · 커밋 1,284) — 같은 시드면 늘 같은 초원
const model = buildFieldModel({ counts: null, seed: 424242, reduce, commitsHint: 1284 });

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const box = $('box'), canvas = $('field'), defs = $('defs'), grid = $('grid'), meta = $('meta');
// 아틀라스는 미리 잰 상자 표로 나눠 굽는다(atlas-fast.js). 엔진 번들이 표와 맞지 않을 때만 원래처럼 숨김 defs를 채운다
if (!installFastAtlas(MeadowEngine, FIELD_DEFS)) defs.innerHTML = FIELD_DEFS;

let view = 'field';
let dark = root.dataset.theme === 'dark';

// 엔진 — React 쪽과 같은 순서: 모델 → 붙이기 → 테마 → 활성
const eng = new MeadowEngine({ reduce, onGrown: (g) => box.classList.toggle('grown', g) });
eng.setModel(model, { keepProgress: true });
eng.attach(canvas, defs);
if (dark) eng.setDark(true);
eng.setActive(true);   // 보이는 순간 자라기 시작(엔진의 IntersectionObserver)

// ── 잔디(SVG) — 시안 gridNow ──
const TOP_L = ['#f2f4ea', '#deecc0', '#bfdb8d', '#93c154', '#ffc046', '#f07527'];
const BOT_L = ['#e2e7d5', '#c1d792', '#99bd5b', '#68982f', '#df9008', '#c14802'];
const TOP_D = ['#2c2719', '#4d5c2d', '#6f8c3d', '#9ec44a', '#f0a71a', '#ce5809'];
const BOT_D = ['#1d1911', '#313b1c', '#495d26', '#6d8e2e', '#b67708', '#8d3502'];
const MONTHS = [['JAN', 42], ['FEB', 158], ['MAR', 303], ['APR', 419], ['MAY', 564], ['JUN', 680], ['JUL', 825], ['AUG', 941], ['SEP', 1057], ['OCT', 1202], ['NOV', 1318], ['DEC', 1463]];
const k = 0.45 + model.dens * 1.35;
let gridTotal = 0;
const cells = model.cells.map((c) => {
  const n = Math.min(99, Math.round(c.n * k));
  gridTotal += n;
  return { ...c, n, lv: levelOf(n), delay: ((6 - c.d) * 0.05 + c.w * 0.0016).toFixed(3) };
});

function gradDefs() {
  const g = (pre, top, bot) => top.map((t, i) => `<linearGradient id="${pre}${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t}"/><stop offset="1" stop-color="${bot[i]}"/></linearGradient>`).join('');
  return `<defs>${g('cl', TOP_L, BOT_L)}${g('cd', TOP_D, BOT_D)}</defs>`;
}
function drawGrid() {
  const pre = dark ? 'cd' : 'cl';
  grid.innerHTML = gradDefs()
    + MONTHS.map(([m, x]) => `<text x="${x}" y="98" font-size="16" letter-spacing="1.5">${m}</text>`).join('')
    + [['MON', 162], ['WED', 220], ['FRI', 278]].map(([d, y]) => `<text x="0" y="${y}" font-size="15" letter-spacing="1.2">${d}</text>`).join('')
    + cells.map((c) => `<rect x="${c.x}" y="${c.y}" width="24" height="24" rx="5" fill="url(#${pre}${c.lv})" style="--dl:${c.delay}s"><title>${c.date} · ${c.n} commits</title></rect>`).join('')
    + `<line x1="20" y1="339" x2="1580" y2="339" stroke-width="2" stroke-linecap="round"/>`;
}
function recolorGrid() {
  const pre = dark ? 'cd' : 'cl';
  grid.querySelectorAll('rect').forEach((r, i) => r.setAttribute('fill', `url(#${pre}${cells[i].lv})`));
}

function renderMeta() {
  meta.textContent = view === 'grid'
    ? `${Math.min(99999, gridTotal).toLocaleString('en-US')} CONTRIBUTIONS`
    : `${model.commits.toLocaleString('en-US')} COMMITS · ${Math.round(model.actR * 371)} ACTIVE DAYS · ${model.cnt} PLANTS`;
}

function setView(v) {
  if (v === view) return;
  view = v;
  const isGrid = v === 'grid';
  canvas.hidden = isGrid;          // 잔디 보기에서는 캔버스를 숨김(엔진의 IO가 그리기를 멈춤)
  grid.toggleAttribute('hidden', !isGrid);   // SVG 요소에는 .hidden 속성이 없어 속성을 직접 바꿈
  box.classList.toggle('is-grid', isGrid);
  if (isGrid) drawGrid(); else grid.innerHTML = '';
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
  renderMeta();
}
function setTheme(t) {
  const d = t === 'dark';
  if (d === dark) return;
  dark = d;
  root.dataset.theme = t;          // 엔진이 아틀라스를 구울 때 :root의 색 변수를 읽으므로 먼저 바꿈
  eng.setDark(d);
  if (view === 'grid') recolorGrid();
  document.querySelectorAll('button[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === t)));
}

document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
document.querySelectorAll('button[data-mode]').forEach((b) => {
  b.addEventListener('click', () => setTheme(b.dataset.mode));
  b.setAttribute('aria-pressed', String(b.dataset.mode === (dark ? 'dark' : 'light')));
});
$('replay').addEventListener('click', () => { setView('field'); eng.replay(); });
renderMeta();

// 포트폴리오 페이지 안 iframe이면 내 높이를 알려 줌(바깥에서 iframe 높이를 맞춤)
if (window.parent !== window) {
  const post = () => window.parent.postMessage({ frameH: Math.ceil(document.body.getBoundingClientRect().height) }, location.origin);
  new ResizeObserver(post).observe(document.body);
  post();
}
