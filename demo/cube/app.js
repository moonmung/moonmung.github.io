// 로그인 큐브 — 팀 저장소의 CubeCanvas.tsx(React)가 하는 일을 그대로 옮긴 바닐라 바인딩.
// 엔진은 cube-engine.js(features/auth/cube 묶음) 그대로이고, 옵션 값도 CubeCanvas와 같게 둡니다.
import { createCubeStage, LOOK } from './cube-engine.js';

const root = document.documentElement;
const host = document.getElementById('host');
const loading = document.getElementById('loading');
let dark = root.dataset.theme !== 'light';
let stage = null;

// CubeCanvas와 같은 글로우 값 — 다크에서만 낮추고 문턱을 올림(회전할 때 눈부심)
const applyLook = () => {
  LOOK.bloomGain = dark ? 0.55 : 0.7;
  LOOK.bloomThreshold = dark ? 2.2 : 1.7;
};

function setTheme(t) {
  dark = t === 'dark';
  root.dataset.theme = t;
  applyLook();
  stage?.setTheme(t);
  document.querySelectorAll('button[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === t)));
}
document.querySelectorAll('button[data-mode]').forEach((b) => {
  b.addEventListener('click', () => setTheme(b.dataset.mode));
  b.setAttribute('aria-pressed', String(b.dataset.mode === (dark ? 'dark' : 'light')));
});

// WebGL2가 없거나 컨텍스트를 못 만들면 정지 화면으로.
// 확인용 WebGL 컨텍스트를 따로 하나 더 만들지 않는다(isWebGL2Available, 그것만으로 수십 ms 멈춤). 대신 엔진이 실패하면 그때 바꾼다
const showFallback = () => {
  loading.remove();
  host.innerHTML = '<img class="fallback" src="../../assets/hw/v_cube.jpg" alt="로그인 화면 3D 큐브">';
};
if (typeof WebGL2RenderingContext !== 'function') {
  showFallback();
} else {
  // 캔버스는 칸 안에서 3:2 비율을 지키는 가장 큰 크기(CubeCanvas의 fitCanvas와 같음 — 큐브 크기는 높이에 비례)
  const ASPECT = 3 / 2;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'hello, world 로그인 큐브 — 끌어서 돌릴 수 있어요');
  host.appendChild(canvas);
  const fit = () => {
    const w = Math.max(1, Math.min(host.clientWidth, host.clientHeight * ASPECT));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${w / ASPECT}px`;
  };
  new ResizeObserver(fit).observe(host);
  fit();

  applyLook();
  const fine = matchMedia('(pointer: fine)').matches;
  stage = await createCubeStage({
    canvas,
    theme: dark ? 'dark' : 'light',
    backdrop: false,                 // 칸이 자기 배경을 그림 — 큐브는 그 위에 합성만
    composition: [0, -0.016],
    portraitComposition: [0, -0.016],
    zoom: 1.2,
    shadow: { spread: 3.2, offsetZ: -0.8, height: -2.95 },
    pointerSource: 'canvas',         // 칸 밖 클릭(테마 버튼 등)은 먹지 않음
    framing: 'landscape',
    ...(fine && innerWidth >= 480 ? { tier: 'desktop' } : {}),
    postfx: true,                    // 폰에서도 심이 빛나게(CubeCanvas와 같음)
  }).catch(() => null);
}
if (!stage) {
  if (host.querySelector('canvas')) showFallback();
} else {
  stage.setTheme(dark ? 'dark' : 'light');
  loading.classList.add('done');

  // 화면 밖이면 그리기를 멈춤(포트폴리오 페이지를 스크롤해 지나가면 GPU를 쉬게)
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) stage.start(); else stage.stop(); }, { rootMargin: '120px' });
  io.observe(host);
  stage.start();
}
