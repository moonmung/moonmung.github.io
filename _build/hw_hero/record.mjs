// assets/hw/v_hero.mp4 만들기 — render.html을 한 프레임씩 그려 JPEG로 저장(24fps)
// 원래 녹화(포트폴리오_추출/.../01_히어로랜딩_스크롤시퀀스.mp4)는 10프레임 움직이고 2.2초 멈추기를 되풀이해
// 끊겨 보여서, 장면을 24fps로 이어 재생하고 장면 묶음 끝에서만 1초쯤 멈추도록 새로 그렸습니다.
//
//   1) 사이트를 localhost:8080에서 띄움   2) node record.mjs 1920 1080
//   3) ffmpeg -framerate 24 -i <frames>/f_%04d.jpg -vf "scale=1920:1080:flags=lanczos,format=yuv420p" //        -c:v libx264 -preset slow -crf 24 -profile:v high -g 48 -movflags +faststart -an assets/hw/v_hero.mp4
//   4) 포스터: ffmpeg -i assets/hw/v_hero.mp4 -frames:v 1 -vf scale=1600:-2 -q:v 4 assets/hw/v_hero.jpg
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const W = Number(process.argv[2] || 1600), H = Number(process.argv[3] || 900);
const FPS = 24;
const out = process.env.OUT || join(tmpdir(), 'hw_hero_frames');   // 프레임은 저장소 밖에
rmSync(out, { recursive: true, force: true }); mkdirSync(out);

// ── 시간표 ──
const COUNTS = [24, 31, 51, 29, 13], SCENE_SECTION = [0, 1, 2, 2, 3];
const D = COUNTS.flatMap((n, s) => Array.from({ length: n - (s === 0 ? 0 : 1) }, () => s));
const N = D.length;                       // 144
const HOLD_AT = new Set([23, 53, 131]);   // 장면 묶음 끝 — 글을 읽을 만큼 멈춤
const START_HOLD = FPS * 1.2, SECTION_HOLD = FPS * 1.1, LOOP_FRAMES = 48 * 2, FADE = 12;
const seq = [];
for (let k = 0; k < START_HOLD; k++) seq.push({ t: 0, h: false });
for (let t = 1; t < N; t++) {
  seq.push({ t, h: true });
  if (HOLD_AT.has(t)) for (let k = 0; k < SECTION_HOLD; k++) seq.push({ t, h: true });
}
for (let k = 0; k < LOOP_FRAMES; k++) seq.push({ t: N - 1, h: true, loop: k % 48 });
// 경과 시간(초) — 글 · 마지막 장면 · 루프가 나타난 때부터
let capStart = -1, capSec = -1, zStart = -1, loopStart = -1;
seq.forEach((st, i) => {
  const sec = SCENE_SECTION[D[st.t]];
  if (st.h && sec !== capSec) { capSec = sec; capStart = i; }
  if (st.t >= N - 5 && zStart < 0) zStart = i;
  if (st.loop != null && loopStart < 0) loopStart = i;
  st.capEl = capStart < 0 ? 0 : (i - capStart) / FPS;
  st.zEl = zStart < 0 ? 0 : (i - zStart) / FPS;
  st.loopEl = loopStart < 0 ? 0 : (i - loopStart) / FPS;
  st.hintEl = i / FPS;
  st.fade = i >= seq.length - FADE ? (i - (seq.length - FADE) + 1) / FADE : 0;
});
console.log(`frames ${seq.length} (${(seq.length / FPS).toFixed(1)}s)`);

// ── 크롬 ──
const port = 9500 + Math.floor(Math.random() * 400);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'hwr-'))}`, `--window-size=${W},${H}`, '--hide-scrollbars', '--force-color-profile=srgb', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.enable');
await send('Page.navigate', { url: pathToFileURL(join(here, 'render.html')).href });
for (let i = 0; i < 100 && !(await ev(`typeof window.render === 'function' && document.readyState === 'complete'`).catch(() => false)); i++) await sleep(100);
await sleep(800);
const shot = async () => Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 })).result.data, 'base64');

// 시작 화면을 먼저 찍어 둠 — 끝에서 이 화면으로 겹쳐 넘어가 반복이 매끄럽게
await ev(`render(${JSON.stringify(seq[0])})`);
const startFile = join(out, 'start.jpg');
writeFileSync(startFile, await shot());
await ev(`window.START_SRC = ${JSON.stringify(pathToFileURL(startFile).href)}`);

let prevKey = null, prevFile = null;
const t0 = Date.now();
for (let i = 0; i < seq.length; i++) {
  const st = seq[i];
  // 같은 그림이면 다시 찍지 않음
  const key = JSON.stringify({ t: st.t, h: st.h, loop: st.loop, cap: Math.min(st.capEl, .3), z: Math.min(st.zEl, .7), le: Math.min(st.loopEl, .3), hint: st.h ? 0 : st.hintEl, f: st.fade });
  const file = join(out, `f_${String(i).padStart(4, '0')}.jpg`);
  if (key === prevKey) { copyFileSync(prevFile, file); continue; }
  await ev(`render(${JSON.stringify(st)})`);
  writeFileSync(file, await shot());
  prevKey = key; prevFile = file;
  if (i % 50 === 0) console.log(`  ${i}/${seq.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)}s → ${out}`);
ws.close(); chrome.kill();
