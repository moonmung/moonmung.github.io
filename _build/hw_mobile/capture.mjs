// assets/hw/m_{feed,profile,post,chat}.webp 만들기 — 로컬 서버(8080)의 hello, world 데모를 휴대폰 크기(390×867, 2배)로 찍음.
//   MSYS_NO_PATHCONV=1 node capture.mjs "#/|light" "#/users/101|light" "#/posts/28|light|readme" "#/chat/5003|dark|bottom"
// 결과 PNG(780×1734)를 720×1600 webp(quality 84)로 줄여 assets/hw/m_*.webp로 저장(PIL).
// 데모 안내 띠(DEMO · 서버 없이…)는 찍을 때만 숨김. 출력 폴더는 OUT(없으면 이 폴더).
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = process.env.OUT || dirname(fileURLToPath(import.meta.url));
const W = 390, H = 867;
const port = 9600 + Math.floor(Math.random() * 300);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'hwm-'))}`, `--window-size=${W},${H}`, '--hide-scrollbars', '--enable-gpu', '--use-angle=d3d11', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + m.params.exceptionDetails.exception?.description?.slice(0, 200)); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;
const shot = async name => writeFileSync(join(here, name + '.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
const hideBanner = () => ev(`(() => { const el = [...document.querySelectorAll('body *')].find(e => e.childElementCount < 4 && /^DEMO/.test(e.textContent.trim()) && getComputedStyle(e).position === 'fixed') || [...document.querySelectorAll('body *')].find(e => /^DEMO · 서버 없이/.test(e.textContent.trim()) && e.textContent.trim().length < 60); if (el) { let n = el; while (n.parentElement && n.parentElement !== document.body && getComputedStyle(n).position !== 'fixed') n = n.parentElement; n.style.display = 'none'; return n.tagName + '.' + n.className; } return 'no banner'; })()`);
const go = async (hash, theme, wait = 2500) => {
  await ev(`localStorage.setItem('hw-theme', '${theme}')`);
  await send('Page.navigate', { url: `http://localhost:8080/demo/hello-world/${hash}` });
  await sleep(600);
  await ev('location.reload()');
  await sleep(wait);
  console.log(hash, theme, await ev(`document.documentElement.dataset.theme`), await hideBanner());
  await ev('window.scrollTo(0, 0)');
  await sleep(300);
};
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Page.navigate', { url: 'http://localhost:8080/demo/hello-world/#/login' });
await sleep(4000);
await ev(`[...document.querySelectorAll('button')].find(b => b.textContent.trim() === '로그인')?.click()`);
await sleep(2500);
const cands = process.argv.slice(2);
for (const c of cands) {
  const [hash, theme, act] = c.split('|');
  await go(hash, theme || 'light', 5000);
  if (act === 'readme') { await ev(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('내용 보기'))?.click()`); await sleep(2500); }
  if (act === 'bottom') { await ev(`(() => { const els = [...document.querySelectorAll('body *')].filter(e => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)); els.forEach(e => e.scrollTop = e.scrollHeight); return els.length; })()`); await sleep(1200); }
  if (act === 'room') { await ev(`(() => { const t = [...document.querySelectorAll('body *')].find(e => e.childElementCount === 0 && e.textContent.trim() === 'devHana'); let n = t; while (n && !(n.matches('a,button,[role=button],li') || n.onclick)) n = n.parentElement; (n || t)?.click(); return !!t; })()`); await sleep(2500); console.log(' room →', await ev('location.hash')); }
  await shot('c_' + c.replace(/[^a-z0-9]+/gi, '_'));
}
console.log(logs.join('\n') || 'no exc');
ws.close(); chrome.kill();
