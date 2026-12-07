// GitHub 초원 아틀라스를 끊김 없이 굽는 길.
// meadow-engine.js(시안 원본 번들)는 그대로 두고 MeadowEngine.prototype.ensureAtlas 하나만 바꿔 끼운다.
//
// 원본 방식: 숨김 defs(215KB SVG)를 문서에 넣어 getBBox로 스프라이트 상자를 재고, 스프라이트 245개를 <use>로 펼친
// 큰 SVG 한 장(요소 약 1만 5천 개)을 GPU 캔버스에 그린 뒤 방향광 음영과 림 라이트를 한 태스크에서 몰아 굽는다.
// 크롬에서 SVG 문서 해석에 한 번 80ms, Skia Graphite가 마스크와 스프라이트마다 렌더 패스를 만들어 GPU 프로세스가
// 0.4~0.7초 멈추고, 그동안 바깥 페이지 스크롤 화면도 같이 멈춘다.
//
// 바꾼 방식
//  1) 상자는 미리 잰 표(atlas-boxes.js)를 쓴다. defs를 문서에 넣지 않으니 스타일 계산과 getBBox가 없다.
//  2) SVG를 스프라이트 몇십 개씩 여러 장으로 나누고, 장마다 그 스프라이트가 참조하는 defs만 넣는다. 한 장씩
//     불러 그리니 해석과 래스터가 몇 ms씩 흩어진다. 장마다 크기와 viewBox가 원본과 같아 스프라이트는 같은 자리, 같은 배율이다.
//  3) 아틀라스와 후처리용 임시 캔버스는 CPU 캔버스(willReadFrequently)라 GPU 프로세스를 붙잡지 않는다.
//  4) 후처리는 스프라이트 몇 개씩 나눠 한 번에 몇 ms만 굽고 양보한다. 순서는 원본과 같다(채도 보정 전부, 음영 전부, 림 전부).
//  5) 다 구운 아틀라스는 GPU 캔버스로 한 번 옮겨, 매 프레임 그리는 길은 원본과 똑같이 둔다.
// 배치 계산, SVG 조립, 음영과 림 후처리는 원본과 같은 코드다. 다크 모드 채도 보정(deepenAtlas)만 CPU 캔버스에서
// 필터가 아틀라스 전체에 걸리지 않게 스프라이트 사각형 클립을 더한 사본을 쓴다(픽셀 단위 색 변환이라 결과는 같다).
//
// atlasKit · onCpu · deepenCpu · baseId는 hello, world 데모 번들(demo/hello-world/meadow-atlas-fast.js)도 같이 쓴다.
// 데모의 엔진은 같은 FIELD_DEFS를 쓰는 팀 저장소 판이라 상자 표가 그대로 맞는다.
import { BOXES, DEFS_LEN, DEFS_HASH, SEGS, IDSEG } from './atlas-boxes.js';

const PAD = 6;
const ROWW = 1280;
const SLICE_MS = 6;
const CHUNK = 4;
const SHEET_ELEMS = 1500;   // SVG 한 장에 넣을 요소 수(대략 해석 8ms 안팎)
const MATID = /^(t[1-4]|f[1-7])/;
const DEEPG = { '--gn0a': '#5c7725', '--gn0b': '#6f8b2c', '--gn1a': '#839f33', '--gn1b': '#96ae3f', '--gn2a': '#aabd4b', '--gn2b': '#bcc95c', '--gn3a': '#c9d66e', '--gn3b': '#d8e18d', '--gstmLo': '#6c773a', '--gstmMid': '#9aa45a', '--gstmHi': '#d2d59a', '--gbr0': '#c9d66e', '--gbr1': '#aabd4b', '--gbr2': '#5c7725' };
const MASK_DEFS = '<linearGradient id="matFade" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.08" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0.34"/></linearGradient><filter id="deepG" color-interpolation-filters="sRGB" x="-18%" y="-18%" width="136%" height="136%"><feColorMatrix type="saturate" values="1.72"/><feComponentTransfer><feFuncR type="linear" slope="0.78"/><feFuncG type="linear" slope="0.87"/><feFuncB type="linear" slope="0.7"/></feComponentTransfer></filter>';

export const baseId = (s) => (s.length > 2 && s.charAt(s.length - 1) === 'D' && s.charAt(s.length - 2) === 'G' ? s.slice(0, -1) : s);
const deepRename = (s) => s.replace(/id="([^"]+)"/g, 'id="$1_D"').replace(/href="#([^"]+)"/g, 'href="#$1_D"').replace(/url\(#([^)]+)\)/g, 'url(#$1_D)');

function hash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

// defs 구간 i가 그려지려면 함께 있어야 하는 구간들(자기 포함)
const closures = new Map();
function closure(i) {
  let c = closures.get(i);
  if (c) return c;
  const seen = new Set();
  const st = [i];
  while (st.length) { const k = st.pop(); if (seen.has(k)) continue; seen.add(k); for (const d of SEGS[k][3]) st.push(d); }
  c = [...seen];
  closures.set(i, c);
  return c;
}

// 이 안에서 새로 만드는 2D 컨텍스트는 모두 CPU 캔버스가 된다(원본 후처리가 만드는 임시 캔버스 포함)
const getContext0 = HTMLCanvasElement.prototype.getContext;
export function onCpu(fn) {
  const proto = HTMLCanvasElement.prototype;
  proto.getContext = function (type, opts) {
    return getContext0.call(this, type, type === '2d' ? Object.assign({}, opts, { willReadFrequently: true }) : opts);
  };
  try { return fn(); } finally { proto.getContext = getContext0; }
}

// 원본 deepenAtlas와 같되, 필터를 걸고 그리기 전에 스프라이트 사각형으로 클립한다
export function deepenCpu(cvs, meta, S) {
  const cx = cvs.getContext('2d');
  if (!cx) return;
  let tc = null, tx = null;
  for (const id of Object.keys(meta)) {
    if (baseId(id) === id) continue;
    const m = meta[id];
    const px = Math.round(m.ax * S), py = Math.round(m.ay * S);
    const pw = Math.round(m.w * S), ph = Math.round(m.h * S);
    if (pw < 1 || ph < 1) continue;
    if (!tc) { tc = document.createElement('canvas'); tx = tc.getContext('2d'); }
    if (!tx) return;
    tc.width = pw; tc.height = ph;
    tx.clearRect(0, 0, pw, ph);
    tx.drawImage(cvs, px, py, pw, ph, 0, 0, pw, ph);
    cx.save();
    cx.clearRect(px, py, pw, ph);
    cx.beginPath(); cx.rect(px, py, pw, ph); cx.clip();
    try { cx.filter = 'saturate(1.8) brightness(0.84)'; } catch { /* noop */ }
    cx.drawImage(tc, px, py);
    cx.restore();
  }
}

// 다른 일에 차례를 넘겼다가 이어 가기(setTimeout의 4ms 하한 없이)
const later = typeof MessageChannel === 'function'
  ? (() => { const ch = new MessageChannel(); const q = []; ch.port1.onmessage = () => { const f = q.shift(); if (f) f(); }; return (f) => { q.push(f); ch.port2.postMessage(0); }; })()
  : (f) => setTimeout(f, 0);
const yieldNow = () => new Promise((r) => later(r));

function loadSvg(str) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([str], { type: 'image/svg+xml' }));
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('svg')); };
    img.src = url;
  });
}


/**
 * FIELD_DEFS가 상자 표와 맞으면 아틀라스 굽기 도구를, 아니면 null.
 *  pack(ids): 원본과 같은 순서, 여백, 줄 폭으로 스프라이트 자리를 잡는다 → { meta, W, H }
 *  draw(ctx, ids, meta, W, H, CW, CH, deepSwap, sub, alive): 장을 나눠 한 장씩 불러 ctx에 그린다.
 *    alive()가 false를 돌려주면 그 자리에서 멈추고 실패한다(굽는 사이 테마가 바뀐 경우).
 */
export function atlasKit(FIELD_DEFS) {
  if (typeof FIELD_DEFS !== 'string' || FIELD_DEFS.length !== DEFS_LEN || hash(FIELD_DEFS) !== DEFS_HASH) return null;
  const segText = SEGS.map((g) => FIELD_DEFS.slice(g[0], g[1]));

  const pack = (ids) => {
    // 상자: 원본이 getBBox로 재는 값과 같은 표. 없는 id는 원본처럼 기본 상자
    const meta = {};
    for (const id of ids) {
      const b = BOXES[baseId(id)];
      const r = b && (b[2] || b[3]) ? { x: b[0], y: b[1], width: b[2], height: b[3] } : { x: -20, y: -60, width: 40, height: 70 };
      meta[id] = { x: r.x - PAD, y: r.y - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2, ax: 0, ay: 0 };
    }
    let cx = 0, cy = 0, rowH = 0;
    for (const id of ids) {
      const m = meta[id];
      if (cx + m.w > ROWW && cx > 0) { cx = 0; cy += rowH; rowH = 0; }
      m.ax = cx; m.ay = cy; cx += m.w;
      if (m.h > rowH) rowH = m.h;
    }
    return { meta, W: ROWW, H: Math.max(1, cy + rowH) };
  };

  const draw = async (ctx, ids, meta, W, H, CW, CH, deepSwap, sub, alive) => {
    // 장 나누기: 원본 순서대로 스프라이트를 모으다가 참조 요소 수가 SHEET_ELEMS를 넘으면 다음 장
    const sheets = [];
    let sh = null;
    for (const id of ids) {
      const bid = baseId(id);
      const deep = deepSwap && bid !== id;
      const seg = IDSEG[bid];
      const segs = seg == null ? [] : closure(seg);
      const weight = segs.reduce((a, k) => a + SEGS[k][2], 0) + 2;
      if (!sh || (sh.weight + weight > SHEET_ELEMS && sh.ids.length)) { sh = { ids: [], base: new Set(), deep: new Set(), weight: 0 }; sheets.push(sh); }
      sh.ids.push(id);
      sh.weight += weight;
      for (const k of segs) (deep ? sh.deep : sh.base).add(k);
    }
    if (!sheets.length) return;
    // 한 장의 SVG 문자열: 원본과 같은 조립에서 defs와 <use>만 그 장의 것으로 줄인 것
    const sheetSvg = (s) => {
      const pick = (set) => [...set].sort((a, b) => a - b).map((k) => segText[k]).join('');
      const defsStr = sub('<defs>' + pick(s.base) + '</defs>', {});
      const defsDeep = s.deep.size ? deepRename(sub('<defs>' + pick(s.deep) + '</defs>', DEEPG)) : '';
      let uses = '';
      let masks = MASK_DEFS;
      for (const id of s.ids) {
        const m = meta[id];
        const bid = baseId(id);
        const ref = deepSwap && bid !== id ? bid + '_D' : bid;
        const u0 = '<use href="#' + ref + '" xlink:href="#' + ref + '" transform="translate(' + (m.ax - m.x).toFixed(2) + ' ' + (m.ay - m.y).toFixed(2) + ')"/>';
        if (MATID.test(id)) {
          const bx = m.ax.toFixed(2), by = m.ay.toFixed(2), bw2 = m.w.toFixed(2), bh2 = m.h.toFixed(2);
          masks += '<mask id="mf' + id + '" maskUnits="userSpaceOnUse" x="' + bx + '" y="' + by + '" width="' + bw2 + '" height="' + bh2 + '"><rect x="' + bx + '" y="' + by + '" width="' + bw2 + '" height="' + bh2 + '" fill="url(#matFade)"/></mask>';
          uses += '<g mask="url(#mf' + id + ')">' + u0 + '</g>';
        } else uses += u0;
      }
      return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + W + ' ' + H + '" width="' + CW + '" height="' + CH + '">' + defsStr + defsDeep + '<defs>' + masks + '</defs>' + uses + '</svg>';
    };
    // 다음 장을 불러 두는 동안 지금 장을 그린다
    let next = loadSvg(sheetSvg(sheets[0]));
    for (let i = 0; i < sheets.length; i++) {
      const img = await next;
      if (alive && !alive()) throw new Error('stale');
      if (i + 1 < sheets.length) {
        await yieldNow();
        next = loadSvg(sheetSvg(sheets[i + 1]));
      }
      ctx.drawImage(img, 0, 0, CW, CH);
      await yieldNow();
    }
  };

  return { pack, draw };
}

/** 설치되면 true. 엔진 번들이 표와 맞지 않으면 아무것도 바꾸지 않고 false(원래처럼 defs를 채워 쓰면 된다). */
export function installFastAtlas(MeadowEngine, FIELD_DEFS) {
  const P = MeadowEngine && MeadowEngine.prototype;
  if (!P || typeof P.ensureAtlas !== 'function' || typeof P.atlasIds !== 'function') return false;
  if (typeof P.shadeAtlas !== 'function' || typeof P.rimAtlas !== 'function') return false;
  const kit = atlasKit(FIELD_DEFS);
  if (!kit) return false;

  P.ensureAtlas = function ensureAtlas() {
    const key = (this.dark ? 'dark' : 'light') + '|' + this.modelV;
    if (this.atlasKey === key && (this.atlas || this.atlasBusy)) return;
    const cached = this.atlasCache.get(key);
    if (cached) {
      this.atlasKey = key;
      this.atlasBusy = false;
      this.atlas = cached;
      this.bgKey = null; this.fgKey = null; this.shdKey = null;
      this.dirty = true;
      this.fieldLoop();
      return;
    }
    if (!this.model) return;
    this.atlasKey = key;
    this.atlasBusy = true;

    const ids = this.atlasIds();
    const { meta, W, H } = kit.pack(ids);
    const rw = (this.rect && this.rect.width) || 1056;
    const S = Math.min(2.4, Math.max(1.3, (window.devicePixelRatio || 1) * (rw / 1600) * 1.5));
    const CW = Math.ceil(W * S), CH = Math.ceil(H * S);

    const cs = getComputedStyle(document.documentElement);
    const sub = (str, ov) => str.replace(/var\((--[A-Za-z0-9-]+)\)/g, (_m, v) => ov[v] || cs.getPropertyValue(v).trim() || '#8a8a7a');
    const hasDeep = ids.some((id) => baseId(id) !== id);
    const deepSwap = hasDeep && document.documentElement.dataset.theme !== 'dark';

    const done = (built) => {
      if (built) {
        if (this.atlasCache.size >= 4) this.atlasCache.delete(this.atlasCache.keys().next().value);
        this.atlasCache.set(key, built);
      }
      // 굽는 사이 테마가 바뀌었으면 지금 것은 캐시에만 두고, 새 키의 굽기가 마저 끝내게 둔다
      if (this.atlasKey !== key) return;
      if (built) {
        this.atlas = built;
        this.bgKey = null; this.bgBake = null; this.fgKey = null; this.fgBake = null; this.shdKey = null;
      }
      this.atlasBusy = false;
      this.dirty = true;
      this.fieldLoop();
    };

    const bake = async () => {
      const cvs = document.createElement('canvas');
      cvs.width = CW; cvs.height = CH;
      const ctx = onCpu(() => cvs.getContext('2d'));
      await kit.draw(ctx, ids, meta, W, H, CW, CH, deepSwap, sub);

      // 후처리: 메서드마다 모든 스프라이트를 원본 순서대로 CHUNK개씩, 한 번에 SLICE_MS까지
      const keys = Object.keys(meta);
      const parts = [];
      for (let i = 0; i < keys.length; i += CHUNK) {
        const part = {};
        for (const id of keys.slice(i, i + CHUNK)) part[id] = meta[id];
        parts.push(part);
      }
      const steps = [];
      if (!deepSwap) for (const part of parts) steps.push(() => deepenCpu(cvs, part, S));
      for (const part of parts) steps.push(() => this.shadeAtlas(cvs, part, S));
      for (const part of parts) steps.push(() => this.rimAtlas(cvs, part, S));
      let i = 0;
      while (i < steps.length) {
        const t0 = performance.now();
        onCpu(() => {
          while (i < steps.length) {
            steps[i++]();
            if (performance.now() - t0 > SLICE_MS) break;
          }
        });
        await yieldNow();
      }

      // 매 프레임 그리는 쪽은 원본처럼 GPU 캔버스에서 읽게 한 번 옮긴다
      let out = cvs;
      try {
        const g = document.createElement('canvas');
        g.width = CW; g.height = CH;
        g.getContext('2d').drawImage(cvs, 0, 0);
        out = g;
      } catch { /* CPU 캔버스 그대로 써도 그림은 같다 */ }
      return { cvs: out, meta, S };
    };
    bake().then(done, () => done(null));
  };
  return true;
}
