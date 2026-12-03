// 시작점 — 기능 모듈을 모두 불러오고, 휴대폰 화면 크기를 맞추고, 옆 패널을 잇습니다.
import { boot, nav, routes, ui, onNavigate, setTheme } from './core.js';

// 기능별 화면 — 하나가 아직 없거나 오류가 나도 나머지는 돌아가게 따로 불러옵니다
const MODULES = ['home', 'forecast', 'buycheck', 'payment', 'perf', 'report', 'my', 'auth', 'link'];
const results = await Promise.allSettled(MODULES.map(m => import(`./screens/${m}.js`)));
results.forEach((r, i) => { if (r.status === 'rejected' && !/Failed to fetch|Cannot find|404|error loading/i.test(String(r.reason))) console.error(`[${MODULES[i]}]`, r.reason); });

const params = new URLSearchParams(location.search);
if (params.has('bare')) document.body.classList.add('bare');
const clip = params.get('clip');   // ?clip=pay — 포트폴리오에 넣는 반복 재생(js/clip.js)
const vp = document.getElementById('vp');
const screen = document.getElementById('screen');
function fit() {
  const k = screen.clientWidth / 412;
  ui.scale = k;
  vp.style.transform = `scale(${k})`;
}
new ResizeObserver(fit).observe(screen);
fit();

// 테마
const themeBtn = document.getElementById('themeBtn');
let theme = 'light';
try { theme = params.get('theme') || (clip ? 'light' : null) || localStorage.getItem('yamu-app-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch {}
vp.dataset.theme = theme;
const syncTheme = () => { themeBtn.setAttribute('aria-pressed', vp.dataset.theme === 'dark'); themeBtn.textContent = vp.dataset.theme === 'dark' ? '라이트 모드' : '다크 모드'; };
themeBtn.addEventListener('click', () => { setTheme(vp.dataset.theme === 'dark' ? 'light' : 'dark'); syncTheme(); });
syncTheme();

// 지금 화면 표시 · 주소(#F-01)
const nowCode = document.getElementById('nowCode');
const nowName = document.getElementById('nowName');
const protoLink = document.getElementById('protoLink');   // 캡처 프로토타입도 지금 화면으로 열림
const byId = () => Object.values(routes).filter(d => d.id);
onNavigate(s => {
  if (!s) return;
  const d = s.def;
  nowCode.textContent = d.id || '';
  nowName.textContent = d.label || '';
  document.querySelectorAll('#groups button').forEach(b => b.classList.toggle('on', b.dataset.name === d.name));
  if (d.id && !clip) history.replaceState(null, '', location.search + `#${d.id}`);
  if (d.id) protoLink.href = `../yamu/index.html?screen=${d.id}`;
});

// 바로 가기 목록 — 화면 정의의 group · id · label에서 만듭니다
const groups = document.getElementById('groups');
const GROUP_ORDER = ['홈·알림', '잔고예보·이거사도될까', '결제', '실적관리', '소비분석', '마이', '시작·가입', '계좌·카드연결'];
const by = {};
byId().forEach(d => { (by[d.group || '기타'] ||= []).push(d); });
Object.keys(by).sort((a, b) => (GROUP_ORDER.indexOf(a) + 99) % 99 - (GROUP_ORDER.indexOf(b) + 99) % 99).forEach(g => {
  const list = by[g].sort((a, b) => a.id.localeCompare(b.id));
  groups.insertAdjacentHTML('beforeend', `<div><h3>${g}</h3><div class="ids">${list.map(d => `<button data-name="${d.name}"><span class="n">${d.id}</span>${d.label}</button>`).join('')}</div></div>`);
});
groups.addEventListener('click', e => { const b = e.target.closest('button[data-name]'); if (b) nav.jump(b.dataset.name); });

// 해 보기
const TRY = {
  pay: () => { nav.jump('home'); setTimeout(() => routes.payCode && nav.go('payCode'), 260); },
  buy: () => routes.buyCheck && nav.jump('buyCheck'),
  forecast: () => routes.forecast && nav.jump('forecast'),
  start: () => routes.splash ? nav.jump('splash') : routes.welcome && nav.jump('welcome'),
};
document.getElementById('tries').addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (b) TRY[b.dataset.try]?.(); });
document.getElementById('resetBtn').addEventListener('click', () => { history.replaceState(null, '', location.pathname); location.reload(); });

// 시작 화면 — 주소에 #F-01처럼 번호가 있으면 그 화면부터
const hash = decodeURIComponent(location.hash.slice(1));
const start = byId().find(d => d.id === hash)?.name || 'home';
if (clip) import('./clip.js').then(m => m.runClip(clip, vp));
else boot(vp, start);
