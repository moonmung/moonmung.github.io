// 데모 CSS 합치기: 나의 진열대 페이지(진열대 · 내 컬렉션, 넓은 · 좁은 화면)와 컬렉션 상세만 원목 이전 CSS, 다른 페이지는 원목 CSS 그대로.
// node merge_shelf_css.cjs <postcss 경로> <wood.css> <prewood.css> <out.css> [--report]
//   shelf 조각(shelf-display.css)과 collection 조각(collection-cabinet.css)에 똑같이 쓴다.
const postcss = require(process.argv[2]);
const [, , , woodPath, prePath, outPath, flag] = process.argv;
const fs = require('fs');

const MARK = 'div.shelf-scope';                   // 나의 진열대(두 배치 · 두 무대)와 컬렉션 상세에만 있다 — 헤더는 header.shelf-scope
const ON = `html:has(${MARK})`;
const OFF = `html:not(:has(${MARK}))`;
const SUFFIX = '-pw';                              // 원목 이전 쪽 @keyframes 이름 (원목 쪽과 겹치지 않게)

const withHead = (head, t) => (/^html\b/.test(t) ? head + t.slice(4) : `${head} ${t.replace(/^:root\b/, '')}`.trim());

function scope(root, head, renameFrames) {
  const frames = new Set();
  if (renameFrames) root.walkAtRules('keyframes', (a) => { frames.add(a.params); a.params += SUFFIX; });
  root.walkRules((rule) => {
    if (rule.parent && rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
    rule.selectors = rule.selectors.map((s) => withHead(head, s.trim()));
  });
  if (renameFrames && frames.size) {
    root.walkDecls(/^animation(-name)?$/, (d) => {
      d.value = d.value.replace(/[A-Za-z0-9_-]+/g, (w) => (frames.has(w) ? w + SUFFIX : w));
    });
  }
  return frames;
}

const wood = postcss.parse(fs.readFileSync(woodPath, 'utf8'));
const pre = postcss.parse(fs.readFileSync(prePath, 'utf8'));
scope(wood, OFF, false);
const renamed = scope(pre, ON, true);
const banner = `/* 나의 진열대 · 컬렉션 상세만 원목 이전 색(팀 저장소 b47f82a5, 원목 커밋 10/2 바로 전) — ${ON}. 다른 페이지는 원목 그대로 — ${OFF} */\n`;
fs.writeFileSync(outPath, banner + wood.toString() + '\n' + pre.toString());
if (flag === '--report') console.log(outPath, '| renamed keyframes:', [...renamed].join(', ') || '-', '| bytes', fs.statSync(outPath).size);
