// node boxes.mjs [url] : 초원 defs의 모든 도형 id에 대해 엔진과 같은 방식(<use> + getBBox)으로 상자를 재고,
// defs를 최상위 요소 구간으로 나눠 참조 관계를 적어 ../../demo/meadow/atlas-boxes.js 를 다시 쓴다.
// meadow-engine.js(FIELD_DEFS)를 바꿨을 때만 다시 돌리면 된다.
// 로컬 서버(포트 8080, portfolio-site 루트)와 크롬이 필요하다.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const url = process.argv[2] || 'http://localhost:8080/demo/meadow/?embed';
const port = 9500 + Math.floor(Math.random() * 300);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'mb-'))}`, '--window-size=1200,800', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.navigate', { url });
await sleep(2500);
const r = await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: `(async () => {
  const { FIELD_DEFS } = await import('/demo/meadow/meadow-engine.js');
  const host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  host.innerHTML = FIELD_DEFS;
  document.body.appendChild(host);
  const skip = /^(linearGradient|radialGradient|stop|filter|mask|clipPath|pattern|defs)$/i;
  const ids = [...host.querySelectorAll('[id]')].filter(e => !skip.test(e.localName)).map(e => e.id);
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  host.appendChild(use);
  const out = {};
  for (const i of ids) { use.setAttribute('href', '#' + i); const b = use.getBBox(); out[i] = [b.x, b.y, b.width, b.height]; }
  host.remove();
  return { n: ids.length, out, len: FIELD_DEFS.length };
})()` });
const v = r.result.result.value;

// defs를 최상위 요소 구간으로 나누고, 구간마다 참조(href="#…", url(#…))하는 다른 구간을 적는다
const { FIELD_DEFS: D } = await import(pathToFileURL(join(here, '../../demo/meadow/meadow-engine.js')).href);
const re = /<(\/?)([A-Za-z][\w:-]*)((?:\s+[^\s=>\/]+="[^"]*")*)\s*(\/?)>/g;
let depth = 0, m, cur = null;
const segs = [];
while ((m = re.exec(D))) {
  const [all, close, , , self] = m;
  if (!close) {
    if (depth === 1 && !cur) cur = { start: m.index };
    if (!self) depth++;
    else if (depth === 1 && cur) { cur.end = m.index + all.length; segs.push(cur); cur = null; }
  } else {
    depth--;
    if (depth === 1 && cur) { cur.end = m.index + all.length; segs.push(cur); cur = null; }
  }
}
if (depth !== 0) throw new Error('defs 구간 나누기 실패');
const idSeg = {};
// 같은 id가 두 번 있으면(gd1) 문서에서 먼저 나온 것이 쓰이므로 먼저 나온 구간을 가리킨다
segs.forEach((g, i) => { g.text = D.slice(g.start, g.end); for (const x of g.text.matchAll(/\sid="([^"]+)"/g)) if (!(x[1] in idSeg)) idSeg[x[1]] = i; });
const table = segs.map((g, i) => {
  const deps = new Set();
  for (const x of g.text.matchAll(/href="#([^"]+)"|url\(#([^)]+)\)/g)) { const t = idSeg[x[1] || x[2]]; if (t != null && t !== i) deps.add(t); }
  return [g.start, g.end, (g.text.match(/<[A-Za-z]/g) || []).length, [...deps]];
});
let h = 0x811c9dc5; for (let i = 0; i < D.length; i++) { h ^= D.charCodeAt(i); h = Math.imul(h, 0x01000193); }

const body = `// 자동 생성(_build/meadow_atlas/boxes.mjs). 손으로 고치지 말 것.
// 초원 아틀라스를 빠르게 굽는 데 쓰는 표(atlas-fast.js). meadow-engine.js의 FIELD_DEFS가 바뀌면 다시 만든다.
// 길이나 해시가 다르면 atlas-fast.js는 아무것도 바꾸지 않고 원래 방식으로 돌아간다.
export const DEFS_LEN = ${D.length};
export const DEFS_HASH = ${h >>> 0};
// 도형 id별 getBBox 값 [x, y, width, height]. 엔진이 숨김 defs를 문서에 넣고 재는 값과 같다
export const BOXES = ${JSON.stringify(v.out)};
// defs 최상위 요소 [시작, 끝, 요소 수, 참조하는 구간들]과, id가 들어 있는 구간 번호
export const SEGS = ${JSON.stringify(table)};
export const IDSEG = ${JSON.stringify(idSeg)};
`;
writeFileSync(join(here, '../../demo/meadow/atlas-boxes.js'), body);
console.log('ids', v.n, 'boxes', Object.keys(v.out).length, 'segs', segs.length, 'hash', h >>> 0, 'bytes', body.length);
ws.close(); chrome.kill();
