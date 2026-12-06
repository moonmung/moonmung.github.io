// 향해 — 'Collection' 데모 틀 (work/hyanghae.html 의 .boat-box).
//   iframe 은 흰 바탕의 배(demo/hyanghae/boat/)로 시작하고, 배를 누르면 그 안에서 데모 앱의 내 컬렉션으로 넘어간다.
//   앱으로 넘어가면 데모가 붙이는 'DEMO · 포트폴리오로' 띠를 숨기고(틀 안에서 포트폴리오가 또 열리지 않게)
//   [배로 돌아가기]를 보인다. 누르면 다시 배로.
//   iframe 은 main.js 가 화면에서 멀어지면 새것으로 갈아 끼우므로, 매번 지금의 iframe 을 찾는다.
(() => {
  const box = document.querySelector('.boat-box');
  if (!box) return;
  const back = box.querySelector('.boat-back');
  const frame = () => box.querySelector('iframe');
  const HIDE = 'div:has(> a[href$="work/hyanghae.html"]){display:none!important}';

  // load 는 거품이 일지 않아 잡는 단계(capture)에서 받는다
  document.addEventListener('load', (e) => {
    const f = e.target;
    if (!(f instanceof HTMLIFrameElement) || !box.contains(f)) return;
    let inApp = false;
    try {
      inApp = !/\/boat\/?$/.test(f.contentWindow.location.pathname);
      const d = f.contentDocument;
      if (inApp && d && !d.getElementById('pf-embed')) {
        const s = d.createElement('style');
        s.id = 'pf-embed';
        s.textContent = HIDE;
        d.head.appendChild(s);
      }
    } catch { /* 아직 빈 틀 */ }
    back.hidden = !inApp;
  }, true);

  back.addEventListener('click', () => {
    const f = frame();
    if (!f || !f.dataset.src) return;
    // 뒤로 가기 기록을 남기지 않게 replace
    try { f.contentWindow.location.replace(new URL(f.dataset.src, location.href).href); } catch { f.src = f.dataset.src; }
    back.hidden = true;
  });
})();
