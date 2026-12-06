// 헤더 경계선, 스크롤 등장, 화면에 보일 때만 영상 재생, 이미지 확대 보기
(() => {
  const head = document.querySelector('.site-head');
  const onScroll = () => head && head.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 등장 애니메이션
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // 영상: 보일 때만 재생
  const videos = document.querySelectorAll('video[data-autoplay]');
  if ('IntersectionObserver' in window) {
    const vo = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting && !reduce) {
          if (v.preload === 'none') v.preload = 'auto';
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    videos.forEach((v) => vo.observe(v));
  }

  // 디자인 작품 갤러리: 이전/다음 버튼과 장수 표시 (한 장뿐이면 버튼 없음)
  document.querySelectorAll('[data-gallery]').forEach((g) => {
    const track = g.querySelector('.g-track');
    const n = track.children.length;
    if (n < 2) return;
    const ui = document.createElement('div');
    ui.className = 'g-ui';
    ui.innerHTML = '<button type="button" class="g-prev" aria-label="이전 이미지">←</button>' +
      `<span class="g-count mono">1 / ${n}</span>` +
      '<button type="button" class="g-next" aria-label="다음 이미지">→</button>';
    g.appendChild(ui);
    const prev = ui.querySelector('.g-prev'), next = ui.querySelector('.g-next'), count = ui.querySelector('.g-count');
    const index = () => Math.round(track.scrollLeft / track.clientWidth);
    const update = () => {
      const i = index();
      count.textContent = `${i + 1} / ${n}`;
      prev.disabled = i === 0;
      next.disabled = i === n - 1;
    };
    const go = (d) => {
      const i = Math.max(0, Math.min(n - 1, index() + d));
      const img = track.children[i].querySelector('img');
      if (img && img.loading === 'lazy') img.loading = 'eager';
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', (e) => { e.stopPropagation(); go(-1); });
    next.addEventListener('click', (e) => { e.stopPropagation(); go(1); });
    ui.addEventListener('click', (e) => e.stopPropagation());
    let t;
    track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    update();
  });

  // 확대 보기
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<img alt=""><button type="button" aria-label="닫기">×</button>';
  document.body.appendChild(box);
  const boxImg = box.querySelector('img');
  const close = () => { box.classList.remove('open'); boxImg.removeAttribute('src'); };
  box.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', (e) => {
    const img = e.target.closest('.zoomable img, img.zoomable, .phone img, .design-grid img');
    if (!img) return;
    boxImg.src = img.dataset.full || img.currentSrc || img.src;   // 작은 그림은 원본 크기로
    boxImg.alt = img.alt;
    box.classList.add('open');
  });
})();

// 무거운 iframe(3D 바다 · 큐브 · 초원 · 앱 반복 재생) — 화면 가까이 올 때만 띄우고, 멀어지면 내려놓는다.
//   한 페이지에 three.js 화면이 여럿이라 다 띄워 두면 스크롤할수록 GPU · 메모리가 쌓인다. 그래서
//   - src 대신 data-src 로 적어 두고, 화면에서 한 화면 거리 안에 들어오면 그때 연다
//   - 두 화면 넘게 멀어지면 내려놓는다 — iframe 을 빈 새것으로 갈아 끼운다 (src 를 바꾸면 뒤로 가기 기록이 쌓인다)
//   - 같은 종류(data-kind)는 동시에 몇 개까지만 — 3D 는 2개(폰 1개). 넘치면 덜 보이는 · 먼 것부터 내려놓는다
//   내려놓은 동안에는 뒤에 깔린 포스터(있으면)가 보인다. 안에서는 화면 밖이면 스스로 멈춘다(바다 · 앱 반복 재생)
(() => {
  const slots = [...document.querySelectorAll('iframe[data-src]')].map((el) => ({ el, kind: el.dataset.kind || '3d' }));
  if (!slots.length) return;
  const small = window.matchMedia('(max-width: 640px), (pointer: coarse)').matches;
  const CAP = { '3d': small ? 1 : 2, app: small ? 2 : 3 };
  const NEAR = 1, FAR = 2;   // 화면 높이의 몇 배
  // 화면과의 거리 (화면 높이 배수) — 보이는 것은 보이는 비율만큼 음수라 더 많이 보이는 것이 앞선다
  const gap = (el) => {
    const r = el.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom <= 0) return -r.bottom / vh;
    if (r.top >= vh) return (r.top - vh) / vh;
    return -(Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.max(1, r.height);
  };
  const live = (s) => s.el.hasAttribute('src');
  const open = (s) => { s.el.src = s.el.dataset.src; };
  const close = (s) => {
    const blank = s.el.cloneNode(false);
    blank.removeAttribute('src');
    s.el.closest('.sea-live')?.classList.remove('ready');
    const steps = s.el.closest('.clip-block')?.querySelector('.steps');
    if (steps) { steps.classList.remove('live'); steps.querySelectorAll('.step.on').forEach((e) => e.classList.remove('on')); }
    s.el.replaceWith(blank);
    s.el = blank;
  };
  let queued = false;
  const update = () => {
    queued = false;
    const d = new Map(slots.map((s) => [s, gap(s.el)]));
    Object.keys(CAP).forEach((kind) => {
      slots.filter((s) => s.kind === kind).sort((a, b) => d.get(a) - d.get(b)).forEach((s, i) => {
        const want = i < CAP[kind] && d.get(s) < (live(s) ? FAR : NEAR);
        if (want && !live(s)) open(s);
        else if (!want && live(s)) close(s);
      });
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
})();

// 반복 재생(iframe)이 지금 보여 주는 화면을 옆 그리드에서 표시 — iframe이 { clipStep: n }을 보냄(-1은 표시 없음)
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data || typeof e.data.clipStep !== 'number') return;
  const frame = [...document.querySelectorAll('.clip-frame iframe')].find((f) => f.contentWindow === e.source);
  const steps = frame && frame.closest('.clip-block')?.querySelector('.steps');
  if (!steps) return;
  const n = e.data.clipStep;
  steps.classList.toggle('live', n >= 0);
  steps.querySelectorAll('.step').forEach((el, i) => el.classList.toggle('on', i === n));
});

// 안에 든 페이지가 보내는 알림
//   { frameH: px } — 자기 높이를 알려 주면 iframe 높이를 맞춤 (GitHub 초원 등)
//   { type: 'pb:boot', stage: 'boat' } — 향해 바다가 배까지 올라오면 포스터를 걷고 실제 화면을 보여 줌
const seaReady = (frame) => frame.closest('.sea-live')?.classList.add('ready');
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data) return;
  const frame = [...document.querySelectorAll('iframe')].find((f) => f.contentWindow === e.source);
  if (!frame) return;
  if (typeof e.data.frameH === 'number') frame.style.height = `${e.data.frameH}px`;
  if (e.data.type === 'pb:boot' && e.data.stage === 'boat') seaReady(frame);
  if (e.data.type === 'clip:ready') seaReady(frame);   // 데모 앱 반복 재생(demo/hyanghae/clip.js)이 진열대를 띄움
});

// 큰 화면으로 그리고 줄여 보이는 iframe (data-w · data-h) — 반쪽 칸에서도 데모가 데스크톱 배치 그대로 보이게
//   iframe 은 data-w × data-h 로 그리고, 칸 폭에 맞춰 transform 으로 줄인다. main.js 가 iframe 을 갈아 끼워도 칸 기준이라 그대로
(() => {
  const boxes = [...document.querySelectorAll('.sea-box')].filter((b) => b.querySelector('iframe[data-w]'));
  if (!boxes.length) return;
  const fit = (box) => box.style.setProperty('--k', String(box.clientWidth / Number(box.querySelector('iframe[data-w]')?.dataset.w || box.clientWidth)));
  const ro = new ResizeObserver((list) => list.forEach((en) => fit(en.target)));
  boxes.forEach((b) => { fit(b); ro.observe(b); });
})();
// 이 스크립트보다 바다가 먼저 떴을 때 (캐시 등)
document.querySelectorAll('.sea-live iframe').forEach((frame) => {
  try { if (frame.contentWindow?.PB?.boot?.().stages?.boat) seaReady(frame); } catch { /* 아직 안 열림 */ }
});
