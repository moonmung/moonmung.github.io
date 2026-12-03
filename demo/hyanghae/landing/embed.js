/* 포트폴리오 향해 페이지 맨 위에 바다를 끼워 넣을 때만 켜지는 덧붙임 (주소에 ?embed).
   팀 저장소의 코드가 아니라 포트폴리오 쪽에서 더한 파일이다. ?embed 가 없으면 아무 일도 하지 않아서
   라이브 데모(지도 화면)는 그대로다.
   - 자리표시 헤더 · 검색창 · 해도(미니맵) · 하단 조작 안내를 숨기고 바다 · 배 · 부표 · 카드만 남긴다
     (조작 안내는 바깥 페이지의 캡션이 맡는다)
   - 휠은 배 가속 대신 바깥 페이지 스크롤로 넘긴다 · 폰에서는 세로로 밀면 페이지가 내려간다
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
    'html.pb-embed #minimap,' +
    'html.pb-embed #stage>div:has(#search-input),' +
    'html.pb-embed #stage>div:has(#drift-help){display:none!important}' +
    'html.pb-embed #mount{touch-action:pan-y!important}';
  document.head.appendChild(css);

  // 바다의 휠 처리(배 가속 · 얼어 있을 때 녹이기)보다 먼저 받아 거기서 끊는다.
  // 기본 동작은 막지 않으므로 스크롤할 것이 없는 이 문서 대신 바깥 페이지가 내려간다.
  window.addEventListener('wheel', function (e) { e.stopImmediatePropagation(); }, { capture: true, passive: true });

  function whenReady(fn, n) {
    var PB = window.PB;
    if (PB && PB.params && typeof PB.apply === 'function') return fn(PB);
    if ((n || 0) > 400) return;   // 20초 안에 안 열리면 포기 (바깥 페이지는 포스터를 그대로 둔다)
    setTimeout(function () { whenReady(fn, (n || 0) + 1); }, 50);
  }

  whenReady(function (PB) {
    PB.params.siteHeader = 0;
    PB.params.minimapOn = 0;
    PB.apply();

    // 같은 출처 iframe 안의 IntersectionObserver 는 맨 위 창의 화면을 기준으로 잰다
    if (!('IntersectionObserver' in window) || !PB.tour || typeof PB.tour.freeze !== 'function') return;
    new IntersectionObserver(function (entries) {
      var seen = entries[entries.length - 1].isIntersecting;
      PB.tour.freeze(!seen);
    }).observe(root);
  });
})();
