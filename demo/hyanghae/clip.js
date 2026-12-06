/* 포트폴리오 향해 페이지의 'Shelf' 반복 재생 — 주소에 ?clip=shelf 가 있을 때만 켜진다 (팀 저장소 코드가 아니라 포트폴리오 쪽에서 더한 파일).
   랜딩의 반복 재생(landing/embed.js 의 clip=buoy · zone)과 같은 방식: 가짜 마우스 커서가 실제 데모 진열대를 스스로 움직이고 누른다.
     한 바퀴 : 다음 향수 ▶ 세 번 → 병 하나 고르기 → ◀ 세 번 → 병 하나 고르기 → 오른쪽 위 추천 편지 열기
              → '다른 향수 추천받기' → 편지 접기 → 처음부터
   - 앱(React)보다 먼저 돌아야 한다 — 처음 온 사람도 로그인 없이 진열대가 보이게 데모 체험 계정을 넣고, 첫 방문 안내를 끈다
   - 사람의 누름 · 휠은 바깥 페이지가 막는다 (iframe 에 pointer-events:none, 누르면 라이브 데모가 새 창으로)
   - 바깥 화면에서 35% 넘게 보일 때만 다음 동작으로 넘어간다 (안 보이는 동안은 시간도 안 셈)
   - 준비되면 바깥 페이지에 { type: 'clip:ready' } 를 보낸다 — 바깥은 그때 포스터를 걷는다 (js/main.js) */
(function () {
  if (!/[?&]clip=shelf(?:&|$)/.test(location.search)) return;

  try {
    if (!localStorage.getItem('hyanghae-auth')) {
      localStorage.setItem('hyanghae-auth', JSON.stringify({ state: { accessToken: 'mock-access-token', user: { id: 1, email: 'tester@hyanghae.dev', nickname: '향해테스터' } }, version: 0 }));
    }
    localStorage.setItem('hyanghae-tour', JSON.stringify({ state: { done: [], off: true }, version: 1 }));
  } catch (e) { /* 저장소가 막혀 있으면 로그인 화면이 보인다 */ }
  if (!/^#\/shelf(?:$|[?/])/.test(location.hash)) location.hash = '#/shelf';

  var root = document.documentElement;
  root.classList.add('hh-clip');
  var css = document.createElement('style');
  css.textContent =
    'html.hh-clip,html.hh-clip body{overflow:hidden;scrollbar-width:none}' +
    // 데모가 붙이는 'DEMO · 포트폴리오로' 띠
    'html.hh-clip div:has(> a[href$="work/hyanghae.html"]){display:none!important}' +
    '.hh-clip-cur{position:fixed;left:0;top:0;width:44px;height:56px;z-index:2147483646;pointer-events:none;opacity:0;' +
      'transition:opacity .25s ease;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}' +
    '.hh-clip-cur.on{opacity:1}' +
    '.hh-clip-cur svg{display:block;width:100%;height:100%;transform-origin:3px 2px;transition:transform .12s ease}' +
    '.hh-clip-cur.down svg{transform:scale(.84)}' +
    '.hh-clip-ring{position:fixed;left:0;top:0;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;' +
      'border:4px solid rgba(40,32,24,.5);pointer-events:none;z-index:2147483645;' +
      'animation:hhClipRing .65s cubic-bezier(.2,.7,.3,1) forwards}' +
    '@keyframes hhClipRing{from{transform:scale(.25);opacity:1}to{transform:scale(1.35);opacity:0}}';
  (document.head || root).appendChild(css);

  // ── 보이는가 — 같은 출처 iframe 안의 IntersectionObserver 는 맨 위 창의 화면을 기준으로 잰다 ──
  var shown = true, waiters = [];
  function watch() {
    if (!('IntersectionObserver' in window)) return;
    shown = false;
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      shown = e.isIntersecting && e.intersectionRatio >= 0.35;
      if (shown) waiters.splice(0).forEach(function (f) { f(); });
    }, { threshold: [0, 0.35] }).observe(root);
  }
  function whenShown() { return shown ? Promise.resolve() : new Promise(function (r) { waiters.push(r); }); }
  // ms 동안 기다리되 안 보이는 동안은 세지 않는다. ok 를 주면 그것이 참이 되는 순간 끝
  function wait(ms, ok) {
    return new Promise(function (res) {
      var left = ms, last = performance.now();
      (function step() {
        var now = performance.now();
        if (shown) left -= now - last;
        last = now;
        if (ok && ok()) return res(true);
        if (left <= 0) return res(!ok);
        setTimeout(step, ok ? 50 : Math.max(16, Math.min(50, left)));
      })();
    });
  }
  // 진행 기록 — 개발 도구에서 window.__clip 로 본다 (마지막 40줄)
  var t0 = performance.now();
  function note(s) {
    var log = window.__clip || (window.__clip = []);
    log.push(((performance.now() - t0) / 1000).toFixed(1) + ' ' + s);
    if (log.length > 40) log.shift();
  }

  // ── 커서 ──
  var cur, cx = 0, cy = 0;
  function put() { cur.style.transform = 'translate(' + (cx - 6).toFixed(1) + 'px,' + (cy - 4).toFixed(1) + 'px)'; }
  function fire(type, x, y, buttons, target) {
    var el = target || document.elementFromPoint(x, y) || document.body;
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y,
      pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: buttons }));
    if (type === 'pointermove') el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: x, clientY: y }));
  }
  function glide(to, ms) {
    var x0 = cx, y0 = cy;
    return new Promise(function (res) {
      var t = 0, last = performance.now();
      (function step() {
        var now = performance.now();
        if (shown) t += now - last;
        last = now;
        var p = Math.min(1, t / ms), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        var q = typeof to === 'function' ? to() : to;
        if (q) { cx = x0 + (q[0] - x0) * e; cy = y0 + (q[1] - y0) * e; put(); if (shown) fire('pointermove', cx, cy, 0); }
        if (p >= 1) res(); else setTimeout(step, 16);
      })();
    });
  }
  async function press(btn) {
    var ring = document.createElement('i');
    ring.className = 'hh-clip-ring';
    ring.style.left = cx + 'px'; ring.style.top = cy + 'px';
    document.body.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 800);
    cur.classList.add('down');
    fire('pointerdown', cx, cy, 1, btn);
    await wait(110);
    fire('pointerup', cx, cy, 0, btn);
    cur.classList.remove('down');
    if (btn) btn.click();
  }
  function mid(el, fx, fy) { var r = el.getBoundingClientRect(); return [r.left + r.width * (fx == null ? 0.5 : fx), r.top + r.height * (fy == null ? 0.5 : fy)]; }
  function shownEl(sel) {
    return [].slice.call(document.querySelectorAll(sel)).filter(function (e) { var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; });
  }
  // 벽 창 안에 다 들어온 병 중 n 번째 (병 사진 가운데쯤을 누른다)
  function slot(n) {
    var win = document.querySelector('.shelf-window');
    var box = win ? win.getBoundingClientRect() : { left: 0, right: innerWidth };
    var list = shownEl('button.shelf-slot').filter(function (e) { var r = e.getBoundingClientRect(); return r.left >= box.left - 2 && r.right <= box.right + 2; });
    return list[Math.min(n, list.length - 1)] || null;
  }
  async function go(el, ms, fy) { if (!el) return false; await glide(function () { return mid(el, 0.5, fy); }, ms); return true; }

  async function tap(el, ms, fy, after) {
    if (!(await go(el, ms, fy))) return;
    await wait(220);
    await press(el);
    await wait(after == null ? 700 : after);
  }
  async function flip(dir, times) {
    var label = dir > 0 ? '다음 향수 보기' : '이전 향수 보기';
    for (var i = 0; i < times; i++) {
      var a = document.querySelector('button.shelf-page-arrow[aria-label="' + label + '"]');
      await tap(a, i ? 260 : 900, 0.5, 650);
    }
  }

  async function lap() {
    await flip(1, 3);
    note('▶ ×3');
    await tap(slot(1), 900, 0.55, 1600);
    note('병 고름');
    await flip(-1, 3);
    note('◀ ×3');
    await tap(slot(0), 900, 0.55, 1500);
    note('병 고름');
    var env = document.querySelector('button.rec-envelope');
    await tap(env, 1000, 0.45, 2600);
    note('편지 열기');
    var next = shownEl('button.rec-next')[0];
    if (next) { await tap(next, 900, 0.5, 2600); note('다른 향수'); }
    var close = shownEl('button.rec-close')[0];
    if (close) { await tap(close, 800, 0.5, 1200); note('편지 접기'); }
    await glide([innerWidth * 0.5, innerHeight * 0.62], 900);
    await wait(900);
  }

  async function run() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cur = document.createElement('div');
    cur.className = 'hh-clip-cur';
    cur.innerHTML = '<svg viewBox="0 0 22 28" aria-hidden="true"><path d="M3 2v20.2l5.1-4.6 3.5 7.9 3.4-1.5-3.4-7.7h6.9z" ' +
      'fill="#fff" stroke="#15151a" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    document.body.appendChild(cur);
    cx = innerWidth * 0.5; cy = innerHeight * 0.62; put();
    for (;;) {
      await whenShown();
      cur.classList.add('on');
      try { await lap(); } catch (e) { console.warn('[clip]', e); await wait(1500); }
    }
  }

  // 진열대 벽과 병 사진이 뜨면 시작
  function start(n) {
    var ready = document.querySelector('.shelf-scope[data-stage="shelf"]') && slot(0) && document.querySelector('button.rec-envelope');
    var imgs = ready && [].slice.call(document.querySelectorAll('.shelf-scope img'));
    if (ready && imgs.every(function (i) { return i.complete; })) {
      watch();
      try { parent.postMessage({ type: 'clip:ready' }, location.origin); } catch (e) { /* 맨 위 창 */ }
      setTimeout(run, 600);
      return;
    }
    if ((n || 0) > 300) return;   // 30초 안에 안 뜨면 포기 (바깥은 포스터를 그대로 둔다)
    setTimeout(function () { start((n || 0) + 1); }, 100);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(0); });
  else start(0);
})();
