// assets/hh/main.jpg 만들기 — 향해 데모 첫 화면(demo/hyanghae/)을 그래픽 '높음'으로 고정해 찍은 표지.
//   node _build/hh_sea/main_shot.mjs <out.png> [기다릴ms, 기본 5000]   (로컬 서버 5500 이 이 저장소를 띄우고 있어야 함)
//   노트북 내장 그래픽은 자동이면 '낮음'으로 떨어지니, hyanghae-graphics 를 high 로 넣고 연다. 20000 정도 기다리면 돌고래까지 나온다.
//   PNG → JPG(quality 86)는 따로 변환.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = process.argv[2];
const SETTLE = Number(process.argv[3] || 5000);
const W = 1920, H = 1080;
const port = 9600 + Math.floor(Math.random() * 300);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'hhm-'))}`,
  `--window-size=${W},${H}`, '--hide-scrollbars', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', 'about:blank',
], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + m.params.exceptionDetails.exception?.description?.slice(0, 200)); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
// 첫 방문 안내(투어)는 끄고, 그래픽 설정은 '높음'으로 고정
await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{
  localStorage.setItem('hyanghae-graphics', JSON.stringify({state:{mode:'high',told:['startLow'],calm:false},version:1}));
  localStorage.setItem('hyanghae-tour', JSON.stringify({state:{done:[],off:true},version:1}));
}catch(e){}` });
await send('Page.navigate', { url: 'http://localhost:5500/demo/hyanghae/' });

let q = null;
for (let i = 0; i < 150; i++) {
  await sleep(200);
  q = await ev(`(()=>{const f=document.querySelector('iframe[title="향 지도"]'); const P=f&&f.contentWindow&&f.contentWindow.PB; if(!P||!P.boot) return null; const b=P.boot(); return {boat: !!(b&&b.stages&&b.stages.boat), err: b&&b.error||null, q: P.quality.get()}})()`);
  if (q?.boat || q?.err) break;
}
console.log('boot', JSON.stringify(q));
await sleep(SETTLE);
// 포트폴리오가 덧붙인 'DEMO' 띠는 표지에서 뺀다
await ev(`[...document.querySelectorAll('span')].filter(s=>s.textContent.startsWith('DEMO · 서버'))
  .forEach(s=>{ const b=s.parentElement; if(b) b.style.visibility='hidden'; }); true`);
const final = await ev(`(()=>{const f=document.querySelector('iframe[title="향 지도"]'); return f.contentWindow.PB.quality.get()})()`);
console.log('final tier', final?.tier, final?.mode, final?.gpu?.name);
writeFileSync(OUT, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
console.log(logs.join('\n') || 'no exc');
ws.close(); chrome.kill();
