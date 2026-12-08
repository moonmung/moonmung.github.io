// hello, world 데모의 GitHub 초원(프로필 페이지) 아틀라스를 끊김 없이 굽는 길. 포트폴리오에서 덧붙인 파일이다.
// 빌드된 assets/MeadowSection-*.js 의 초원 엔진은 그대로 두고 ensureAtlas 하나만 바꿔 끼운다.
//
// 원래 데모는 215KB짜리 숨김 defs를 문서에 넣어 getBBox로 스프라이트 상자를 재고, 스프라이트 245개를 <use>로 펼친
// 큰 SVG 한 장을 GPU 캔버스에 그린 뒤 음영과 림을 그 GPU 캔버스 위에서 굽는다. 크롬에서 GPU 프로세스가 0.1~0.3초씩
// 여러 번 멈추고 그동안 화면 전체가 멈춘다. 사이트의 초원(demo/meadow)과 같은 방법으로 바꾼다.
//  1) 상자는 미리 잰 표(../meadow/atlas-boxes.js)를 쓴다. 데모 번들의 FIELD_DEFS가 사이트 초원과 같은 문자열이라 표가 맞는다.
//     그래서 숨김 defs를 문서에 넣지 않는다(번들 쪽에서 설치에 성공하면 빈 svg만 둔다).
//  2) SVG를 여러 장으로 나누고 장마다 필요한 defs만 넣어 한 장씩 그린다.
//  3) 아틀라스와 후처리용 임시 캔버스는 CPU 캔버스라 GPU 프로세스를 붙잡지 않는다. 다 구우면 GPU 캔버스로 한 번 옮긴다.
// 데모 엔진(팀 저장소 판)의 나머지 규칙은 그대로 따른다: 모듈 단위 아틀라스 캐시와 굽는 중 약속, 배율 공식(dpr은 1.5까지),
// 후처리 순서(채도 보정 전부 → 음영 전부 → 림 전부)와 스프라이트 하나씩 한 프레임에 SLICE_MS까지 굽는 박자,
// 굽는 사이 테마가 바뀌면 그만두기. 채도 보정만 CPU 캔버스용 사본(deepenCpu, 스프라이트 사각형 클립)을 쓴다.
import { atlasKit, onCpu, deepenCpu, baseId } from '../meadow/atlas-fast.js';

/**
 * 설치되면 true. 엔진이나 FIELD_DEFS가 예상과 다르면 아무것도 바꾸지 않고 false(번들은 원래처럼 defs를 넣어 쓴다).
 * shared: 번들 모듈의 캐시들 { atlases: 키 → 아틀라스(Map), pending: 키 → 굽는 중 약속(Map), max: 캐시 크기 }
 */
export function installFastAtlasHw(Engine, FIELD_DEFS, shared) {
  const P = Engine && Engine.prototype;
  if (!P || typeof P.ensureAtlas !== 'function' || typeof P.atlasIds !== 'function') return false;
  if (typeof P.shadeAtlas !== 'function' || typeof P.rimAtlas !== 'function' || typeof P.fieldLoop !== 'function') return false;
  if (!shared || !(shared.atlases instanceof Map) || !(shared.pending instanceof Map)) return false;
  const kit = atlasKit(FIELD_DEFS);
  if (!kit) return false;
  const { atlases, pending } = shared;
  const max = shared.max || 2;
  const sliceMs = Engine.SLICE_MS || 5;

  P.ensureAtlas = function ensureAtlas() {
    const key = (this.dark ? 'dark' : 'light') + '|' + this.modelV;
    if (this.atlasKey === key && (this.atlas || this.atlasBusy)) return;
    const hit = atlases.get(key);
    if (hit) {
      this.atlasKey = key; this.atlasBusy = false; this.atlas = hit;
      this.bgKey = null; this.fgKey = null; this.shdKey = null;
      this.dirty = true;
      this.fieldLoop();
      return;
    }
    const wait = pending.get(key);
    if (wait) {
      this.atlasKey = key; this.atlasBusy = true;
      wait.then((a) => {
        if (this.atlasKey !== key) return;
        this.atlasBusy = false; this.atlas = a;
        this.bgKey = null; this.fgKey = null; this.shdKey = null;
        this.dirty = true;
        this.fieldLoop();
      }).catch(() => { this.atlasBusy = false; });
      return;
    }
    if (!this.defsEl || !this.model) return;
    this.atlasKey = key;
    this.atlasBusy = true;
    let resolve = () => {}, reject = () => {};
    const job = new Promise((res, rej) => {
      resolve = (a) => { pending.delete(key); res(a); };
      reject = () => { pending.delete(key); rej(new Error('atlas build failed')); };
    });
    job.catch(() => {});   // 기다리는 쪽이 없을 때 콘솔에 잡히지 않은 거부로 남지 않게
    pending.set(key, job);

    const ids = this.atlasIds();
    const { meta, W, H } = kit.pack(ids);
    const rw = (this.rect && this.rect.width) || 1056;
    const S = Math.min(2.4, Math.max(1.3, Math.min(1.5, window.devicePixelRatio || 1) * (rw / 1600) * 1.5));
    const CW = Math.ceil(W * S), CH = Math.ceil(H * S);

    const theme = document.documentElement.dataset.theme ?? 'light';
    const deepSwap = ids.some((id) => baseId(id) !== id) && theme !== 'dark';
    const cs = getComputedStyle(document.documentElement);
    const seen = new Map();
    const look = (v) => {
      let r = seen.get(v);
      if (r === undefined) { r = cs.getPropertyValue(v).trim() || '#8a8a7a'; seen.set(v, r); }
      return r;
    };
    const sub = (str, ov) => str.replace(/var\((--[A-Za-z0-9-]+)\)/g, (_m, v) => ov[v] || look(v));
    const alive = () => this.atlasKey === key;

    const bake = async () => {
      const cvs = document.createElement('canvas');
      cvs.width = CW; cvs.height = CH;
      const ctx = onCpu(() => cvs.getContext('2d'));
      await kit.draw(ctx, ids, meta, W, H, CW, CH, deepSwap, sub, alive);

      // 후처리: 원본과 같은 박자. 처음 한 조각은 바로, 나머지는 프레임마다 SLICE_MS까지
      const keys = Object.keys(meta);
      const steps = [];
      if (!deepSwap) steps.push((id) => deepenCpu(cvs, { [id]: meta[id] }, S));
      steps.push((id) => this.shadeAtlas(cvs, meta, S, [id]));
      steps.push((id) => this.rimAtlas(cvs, meta, S, [id]));
      await new Promise((res, rej) => {
        let u = 0, d = 0;
        const slice = () => {
          if (!alive()) { rej(new Error('stale')); return; }
          const t0 = performance.now();
          onCpu(() => {
            while (u < steps.length) {
              if (d >= keys.length) { u += 1; d = 0; continue; }
              try { steps[u](keys[d]); } catch { /* 원본처럼 한 스프라이트 실패는 넘긴다 */ }
              d += 1;
              if (performance.now() - t0 > sliceMs) break;
            }
          });
          if (u < steps.length) { requestAnimationFrame(slice); return; }
          res();
        };
        slice();
      });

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

    bake().then((atlas) => {
      if (atlases.size >= max) atlases.delete(atlases.keys().next().value);
      atlases.set(key, atlas);
      resolve(atlas);
      if (!alive()) return;
      this.atlas = atlas;
      this.bgKey = null; this.bgBake = null; this.fgKey = null; this.fgBake = null; this.shdKey = null;
      this.atlasBusy = false;
      this.dirty = true;
      this.fieldLoop();
    }, () => {
      if (alive()) this.atlasBusy = false;
      reject();
    });
  };
  return true;
}
