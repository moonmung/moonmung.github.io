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
});
// 이 스크립트보다 바다가 먼저 떴을 때 (캐시 등)
document.querySelectorAll('.sea-live iframe').forEach((frame) => {
  try { if (frame.contentWindow?.PB?.boot?.().stages?.boat) seaReady(frame); } catch { /* 아직 안 열림 */ }
});
