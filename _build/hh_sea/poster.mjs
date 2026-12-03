// assets/hh/sea.jpg 만들기 — 향해 페이지 맨 위 바다(iframe)가 뜨기 전에 보일 포스터.
//   node poster.mjs                              → sea.png (1920×1080, 데스크톱)
//   W=375 H=469 DPR=2 mobile=1 NAME=sea_m node poster.mjs → sea_m.png (750×938, 폰 · 4:5)
//   (로컬 서버 8080 이 portfolio-site 를 띄우고 있어야 함)
// demo/hyanghae/landing/?embed 를 1920×1080 으로 열고, 배까지 올라온 뒤 몇 초 흐르게 두었다가 찍음.
// 결과 PNG 는 OUT(없으면 이 폴더)에 NAME.png 로 남고, JPG 변환은 PIL 로 따로 한다.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = process.env.OUT || dirname(fileURLToPath(import.meta.url));
const W = Number(process.env.W || 1920), H = Number(process.env.H || 1080), SETTLE = Number(process.env.SETTLE || 4000);
const DPR = Number(process.env.DPR || 1), MOBILE = process.env.mobile === '1', NAME = process.env.NAME || 'sea';
const port = 9600 + Math.floor(Math.random() * 300);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'hhs-'))}`, `--window-size=${W},${H}`, '--hide-scrollbars', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + m.params.exceptionDetails.exception?.description?.slice(0, 200)); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: MOBILE });
await send('Page.navigate', { url: 'http://localhost:8080/demo/hyanghae/landing/?embed' });
let boot = null;
for (let i = 0; i < 100; i++) { await sleep(200); boot = await ev('window.PB && PB.boot && PB.boot()'); if (boot?.stages?.boat || boot?.error) break; }
console.log('boot', JSON.stringify(boot), 'tier', JSON.stringify(await ev('PB.quality.get().tier + " " + PB.quality.get().gpu.name')));
await sleep(SETTLE);
writeFileSync(join(here, NAME + '.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
console.log(logs.join('\n') || 'no exc');
ws.close(); chrome.kill();
