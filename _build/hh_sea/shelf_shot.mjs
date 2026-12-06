// assets/hh/shelf.jpg 만들기 — 향해 데모의 '나의 진열대'(demo/hyanghae/#/shelf, 원목 이전 색)를 1920x1080 으로 찍는다.
//   node _build/hh_sea/shelf_shot.mjs <out.png>   (로컬 서버 5500 이 이 저장소를 띄우고 있어야 함)
//   데모가 로그인 화면을 먼저 보이면 미리 채워진 체험 계정으로 들어간다. PNG → JPG(quality 86)는 따로 변환.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = process.argv[2];
const W = 1920, H = 1080, BASE = 'http://localhost:5500/demo/hyanghae/';
const port = 9600 + Math.floor(Math.random() * 300);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'hhs-'))}`,
  `--window-size=${W},${H}`, '--hide-scrollbars', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', 'about:blank',
], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;
const until = async (x, ms = 20000) => { for (let t = 0; t < ms; t += 200) { if (await ev(x)) return true; await sleep(200); } return false; };

await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
// 첫 방문 안내(투어)는 끈다
await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{
  localStorage.setItem('hyanghae-tour', JSON.stringify({state:{done:[],off:true},version:1}));
}catch(e){}` });
// 로그인 화면은 체험 계정이 미리 채워져 있다 — 그대로 들어간 뒤 진열대로
await send('Page.navigate', { url: `${BASE}#/login` });
await until(`!!document.querySelector('input[type=password]')`);
await sleep(500);
await ev(`document.querySelector('form button[type=submit]').click(), true`);
await until(`!document.querySelector('input[type=password]')`);
await sleep(800); await ev(`location.hash = '#/shelf', true`);
await until(`!!document.querySelector('.shelf-scope[data-stage="shelf"]')`);
await until(`[...document.images].filter(i => i.closest('.shelf-scope')).length > 4 && [...document.images].every(i => i.complete)`, 15000);
await sleep(2500);
// 포트폴리오가 덧붙인 'DEMO' 띠는 뺀다
await ev(`[...document.querySelectorAll('span')].filter(s=>s.textContent.startsWith('DEMO · 서버'))
  .forEach(s=>{ const b=s.parentElement; if(b) b.style.visibility='hidden'; }); true`);
await sleep(300);
writeFileSync(OUT, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
const here = await ev(`location.hash + ' ' + (document.querySelector('.shelf-scope[data-stage]')?.dataset.stage)`);
console.log('saved', OUT, here); if (!here?.startsWith('#/shelf shelf')) process.exitCode = 1;
ws.close(); chrome.kill();
