// 향해 — 바다 화질 올리기 토스트 (work/hyanghae.html).
//   바다(three.js)는 그래픽 카드를 보고 화질을 스스로 고른다. 노트북 내장 그래픽이면 '낮음'으로 시작한다.
//   맨 위 바다가 '높음'보다 낮게 뜨면 그 안에 토스트를 띄워 '최대로 변경'을 묻는다.
//   누르면 지금 떠 있는 바다는 바로 '높음'으로(PB.quality.set), 아직 안 뜬 아래 반복 재생은 주소에 quality=high 를 붙여 처음부터 '높음'으로 뜬다.
//   고른 것은 이 브라우저에 기억해 두고(다음 방문도 '높음'), 닫기(×)는 이번 방문에만 다시 묻지 않는다.
//   main.js 보다 먼저 돌아야 한다 — main.js 가 data-src 를 읽어 iframe 을 연다.
(() => {
  const KEY = 'hh-sea-quality';
  const SKIP = 'hh-sea-quality-skip';
  const store = (s, k, v) => { try { return v === undefined ? s.getItem(k) : s.setItem(k, v); } catch { return null; } };
  const frames = () => [...document.querySelectorAll('iframe[data-src*="/demo/hyanghae/landing/"]')];
  const withHigh = (url) => (/[?&]quality=/.test(url) ? url.replace(/([?&]quality=)[a-z]+/, '$1high') : `${url}${url.includes('?') ? '&' : '?'}quality=high`);
  const pb = (frame) => { try { return frame.contentWindow && frame.contentWindow.PB; } catch { return null; } };

  // 아직 열리지 않은 바다(와 내려놓았다 다시 열 바다)가 처음부터 '높음'으로 뜨게 한다
  const markAll = () => frames().forEach((f) => { f.dataset.src = withHigh(f.dataset.src); });
  const raiseLive = () => frames().forEach((f) => { const P = pb(f); if (P && P.quality) P.quality.set('high'); });

  if (store(localStorage, KEY) === 'high') { markAll(); return; }

  const top = document.querySelector('.bleed.sea-live iframe[data-src]');
  const box = top && top.closest('.sea-box');
  if (!box) return;

  let toast = null, asked = false;
  const hide = () => { if (!toast) return; toast.classList.remove('on'); const t = toast; toast = null; setTimeout(() => t.remove(), 300); };
  const show = (label) => {
    if (asked || toast) return;
    asked = true;
    toast = document.createElement('div');
    toast.className = 'hq-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML =
      `<p><span class="ib">이 기기에 맞춰</span> <span class="ib">'${label}' 화질로 보여 주고 있습니다</span></p>` +
      '<button type="button" class="hq-go">최대로 변경</button>' +
      '<button type="button" class="hq-x" aria-label="닫기">×</button>';
    toast.querySelector('.hq-go').addEventListener('click', () => {
      store(localStorage, KEY, 'high');
      markAll();
      raiseLive();
      toast.classList.add('done');
      toast.querySelector('p').innerHTML = '<span class="ib">최대 화질로 바꿨습니다.</span> <span class="ib">아래 데모도 같은 화질로 보입니다</span>';
      setTimeout(hide, 2600);
    });
    toast.querySelector('.hq-x').addEventListener('click', () => { store(sessionStorage, SKIP, '1'); hide(); });
    box.appendChild(toast);
    requestAnimationFrame(() => requestAnimationFrame(() => toast && toast.classList.add('on')));
  };

  // 바다가 배까지 올라왔을 때(pb:boot) 화질을 본다. 자동 화질은 처음 몇 초 동안 프레임을 재고 내려갈 수 있어 한 번 더 본다
  const check = () => {
    if (asked || store(sessionStorage, SKIP)) return;
    const f = document.querySelector('.bleed.sea-live iframe');   // main.js 가 내려놓으면 새 iframe 으로 바뀐다
    const P = f && pb(f);
    const q = P && P.quality && P.quality.get();
    if (q && q.tier !== 'high') show(q.label || q.tier);
  };
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'pb:boot' || e.data.stage !== 'boat') return;
    const f = document.querySelector('.bleed.sea-live iframe');
    if (!f || f.contentWindow !== e.source) return;
    setTimeout(check, 1200);
    setTimeout(check, 7000);
  });
})();
