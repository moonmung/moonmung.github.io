// 향해 'Zones' — 검은 판 위에 좌우 윙 6판만, 실제 등장 순서대로 한 장씩 천천히 (해역 아홉을 차례로)
//   판은 1920×1080 원고에서 잘라 낸 그대로라 픽셀 크기가 곧 배치 크기다 — 폭 = 원본 폭 / 1920, 바깥 아래 모서리에 붙임.
//   앞뒤는 맨뒤 < 중간 < 맨앞 으로 고정이고, 들어오는 순서만 중간 → 맨뒤 → 맨앞 (층마다 좌 → 우) 이다.
//   다 들어오면 가상의 마우스를 좌우로 흔들어 층마다 다른 양으로 움직이는 것을 보여 주고(맨뒤 1 · 중간 0.5 · 맨앞 0.15), 함께 나간다.
//   화면에 안 보이면 멈춤 · 움직임 줄이기면 다 들어온 한 장면만
(() => {
  const fig = document.querySelector('[data-wings]');
  if (!fig) return;
  const stage = fig.querySelector('.wings-stage');
  const zoneEl = fig.querySelector('.wings-zone');
  const nowEl = fig.querySelector('.wings-now');
  const steps = [...fig.querySelectorAll('.wings-order li')];
  const BASE = '../demo/hyanghae/landing/gate/';
  const ZONES = ['floral', 'aquatic', 'woody', 'gourmand', 'citrus', 'amber', 'green', 'fruity', 'musk'];
  const SIDE = { left: '좌', right: '우' }, LAYER = { far: '맨뒤', mid: '중간', near: '맨앞' };
  const MOVE = { far: 1, mid: 0.5, near: 0.15 };   // 엔진의 gateMoveFar · Mid · Near
  // 등장 순서 (엔진 phase.js 의 openLmid → openRnear)
  const ORDER = [['left', 'mid'], ['right', 'mid'], ['left', 'far'], ['right', 'far'], ['left', 'near'], ['right', 'near']];

  // 한 해역의 시간표 (초) — 실제는 판 1.1초 · 사이 0.18/0.30초를 한 장씩 보이게 늦춤
  const IN0 = 0.7, GAP = 1.35, DUR = 1.15;
  const ALL = IN0 + GAP * (ORDER.length - 1) + DUR;
  const SWAY0 = ALL + 0.8, SWAY = 4.6, OUT0 = SWAY0 + SWAY + 0.5, OUTD = 1.0, END = OUT0 + OUTD + 0.6;

  const imgs = ORDER.map(([side, layer]) => {
    const im = document.createElement('img');
    im.alt = '';
    im.decoding = 'async';
    im.dataset.side = side;
    im.dataset.layer = layer;
    im.style.opacity = '0';
    stage.appendChild(im);
    return im;
  });
  const url = (zone, side, layer) => `${BASE}${zone}-${side}-${layer}.webp`;
  // 한 해역의 여섯 장을 받아 둔다 (원본 픽셀 크기 → 판에서의 폭)
  const cache = new Map();
  const fetchZone = (zone) => {
    if (!cache.has(zone)) {
      cache.set(zone, Promise.all(ORDER.map(([side, layer]) => new Promise((res) => {
        const im = new Image();
        im.onload = () => res({ src: im.src, w: im.naturalWidth });
        im.onerror = () => res(null);
        im.src = url(zone, side, layer);
      }))));
    }
    return cache.get(zone);
  };
  const outC = (p) => 1 - Math.pow(1 - p, 3), inC = (p) => p * p * p;
  const clamp = (v) => Math.max(0, Math.min(1, v));

  let zi = 0, t = 0, last = 0, raf = 0, seen = false, cur = null, busy = false;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function setZone(i) {
    busy = true;
    const zone = ZONES[i % ZONES.length];
    cur = await fetchZone(zone);
    fetchZone(ZONES[(i + 1) % ZONES.length]);   // 다음 해역을 미리
    imgs.forEach((im, k) => {
      const d = cur[k];
      if (!d) { im.removeAttribute('src'); return; }
      im.src = d.src;
      im.style.width = (d.w / 1920 * 100) + '%';
    });
    zoneEl.textContent = `${zone} · ${i % ZONES.length + 1} / ${ZONES.length}`;
    busy = false;
  }

  function draw() {
    const W = stage.clientWidth;
    // 지금 표시할 판 — 마지막으로 들어오기 시작한 판을 다음 판이 시작할 때까지 쥔다.
    //   (판이 다 들어온 순간 놓으면 판 사이 빈 0.2초 동안 검은 칸이 밝아졌다 다시 검어져 깜박였다)
    let on = -1;
    if (t < SWAY0) for (let k = 0; k < ORDER.length; k++) if (t >= IN0 + GAP * k) on = k;
    const sway = t > SWAY0 && t < SWAY0 + SWAY ? Math.sin((t - SWAY0) / SWAY * Math.PI * 2) : 0;
    const out = clamp((t - OUT0) / OUTD);
    imgs.forEach((im, k) => {
      const [side, layer] = ORDER[k];
      const sign = side === 'left' ? -1 : 1;
      const p = clamp((t - (IN0 + GAP * k)) / DUR);
      const off = (1 - outC(p)) + inC(out);   // 1 = 바깥으로 완전히 밀려난 자리
      const dx = -sway * MOVE[layer] * W * 0.028;   // 커서가 오른쪽이면 판은 왼쪽으로
      im.style.transform = `translateX(${(sign * off * 104).toFixed(2)}%) translateX(${dx.toFixed(1)}px)`;
      im.style.opacity = String(Math.min(1, p * 2.5) * (1 - out));
    });
    steps.forEach((li, k) => {
      li.classList.toggle('on', k === on);
      li.classList.toggle('done', k !== on && t >= IN0 + GAP * k + DUR && out < 1);
    });
    if (on >= 0) { const [s, l] = ORDER[on]; nowEl.textContent = `${String(on + 1).padStart(2, '0')} · ${SIDE[s]} ${LAYER[l]}`; }
    else if (sway) nowEl.textContent = '마우스 ← →  맨뒤 1 · 중간 .5 · 맨앞 .15';
    else nowEl.textContent = '';
  }

  function frame(now) {
    raf = 0;
    if (!seen) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!busy) {
      t += dt;
      if (t >= END) { t = 0; zi++; setZone(zi); }
      draw();
    }
    raf = requestAnimationFrame(frame);
  }

  setZone(0).then(() => {
    if (still) { t = ALL + 0.1; draw(); nowEl.textContent = ''; return; }
    draw();
    new IntersectionObserver((es) => {
      seen = es[es.length - 1].isIntersecting;
      if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }, { threshold: 0.2 }).observe(stage);
  });
})();
