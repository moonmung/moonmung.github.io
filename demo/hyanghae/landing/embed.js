/* 포트폴리오 향해 페이지 맨 위에 바다를 끼워 넣을 때만 켜지는 덧붙임 (주소에 ?embed).
   팀 저장소의 코드가 아니라 포트폴리오 쪽에서 더한 파일이다. ?embed 가 없으면 아무 일도 하지 않아서
   라이브 데모(지도 화면)는 그대로다.
   - 자리표시 헤더 · 검색창 · 하단 조작 안내를 숨기고 바다 · 배 · 부표 · 카드 · 미니맵만 남긴다
     (조작 안내는 바깥 페이지의 캡션이 맡는다). 미니맵의 [확대]로 여는 해도도 그대로 쓴다
   - 휠은 배 가속 대신 바깥 페이지 스크롤로 넘긴다 · 폰에서는 세로로 밀면 페이지가 내려간다
     (해도 위의 휠만은 해도 확대 · 축소로 둔다)
   - 바깥 화면에서 벗어나면 3D 를 멈추고(PB.tour.freeze) 돌아오면 다시 흐르게 한다 */
(function () {
  if (!/[?&]embed(?:[=&]|$)/.test(location.search)) return;

  var root = document.documentElement;
  root.classList.add('pb-embed');
  var css = document.createElement('style');
  css.textContent =
    'html.pb-embed{--pb-header-h:0px!important;--pb-stage-min:0px!important}' +
    'html.pb-embed,html.pb-embed body{overflow:hidden}' +
    'html.pb-embed #site-header,' +
    'html.pb-embed #stage>div:has(#search-input),' +
    'html.pb-embed #stage>div:has(#drift-help){display:none!important}' +
    'html.pb-embed #mount{touch-action:pan-y!important}';
  document.head.appendChild(css);

  // 해도 판의 최대 폭을 px 로 박아 둔다. chart.js 는 판의 max-width 를 숫자로 읽어 지도 폭을 정하는데,
  // 원래 값이 calc(100% - …) 라 숫자로 안 읽혀 창 폭 전체를 쓴다 — 좁은 상자(폰)에서 지도가 판 밖으로
  // 20px 쯤 삐져나왔다. 해도의 resize 처리보다 먼저 돌도록 캡처로 붙인다
  function fitChart() {
    var p = document.getElementById('chart-panel');
    if (!p) return;
    var edge = parseFloat(getComputedStyle(root).getPropertyValue('--pb-chart-edge'));
    if (!(edge >= 0)) edge = 40;
    p.style.maxWidth = Math.max(0, root.clientWidth - 2 * edge) + 'px';
  }
  window.addEventListener('resize', fitChart, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fitChart);
  else fitChart();

  // 바다의 휠 처리(배 가속 · 얼어 있을 때 녹이기)보다 먼저 받아 거기서 끊는다.
  // 기본 동작은 막지 않으므로 스크롤할 것이 없는 이 문서 대신 바깥 페이지가 내려간다.
  // 해도 판(#chart-stage) 위에서는 끊지 않는다 — 해도가 휠로 확대 · 축소한다
  window.addEventListener('wheel', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#chart-stage')) return;
    e.stopImmediatePropagation();
  }, { capture: true, passive: true });

  function whenReady(fn, n) {
    var PB = window.PB;
    if (PB && PB.params && typeof PB.apply === 'function') return fn(PB);
    if ((n || 0) > 400) return;   // 20초 안에 안 열리면 포기 (바깥 페이지는 포스터를 그대로 둔다)
    setTimeout(function () { whenReady(fn, (n || 0) + 1); }, 50);
  }

  whenReady(function (PB) {
    PB.params.siteHeader = 0;
    PB.apply();

    // 같은 출처 iframe 안의 IntersectionObserver 는 맨 위 창의 화면을 기준으로 잰다
    if (!('IntersectionObserver' in window) || !PB.tour || typeof PB.tour.freeze !== 'function') return;
    new IntersectionObserver(function (entries) {
      var seen = entries[entries.length - 1].isIntersecting;
      PB.tour.freeze(!seen);
    }).observe(root);
  });
})();
