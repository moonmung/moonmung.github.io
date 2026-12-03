// hello, world 커뮤니티 — 내비게이션 아이콘(시안 AppShell 레일과 같은 Lucide 아이콘)을 크게 가로로 놓고,
// 마우스를 올리면 하는 일이, 누르면 그 화면의 레이아웃이 아래에 나타납니다.
// '예시 데이터'는 시안 목데이터(mocks/*.ts — 가상의 사용자 · 글)를 줄여 넣은 것이고 사진 자리는 그라데이션,
// '비어 있을 때'는 시안의 빈 상태 문구(pages/*.tsx, ListStates) 그대로입니다.
(() => {
  const host = document.querySelector('[data-hwnav]');
  if (!host) return;

  const svg = (d, sw = 1.7, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const P = {
    brand: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/><circle cx="12" cy="12" r="1.7" fill="#ea700f" stroke="none"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    noti: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    chat: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    likes: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    prof: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    newp: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8"/><path d="M8 12h8"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    // 빈 화면 아이콘(시안 그대로)
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    bellOff: '<path d="M8.7 3A6 6 0 0 1 18 8c0 2.3.4 4.1 1 5.4"/><path d="M17 17H4c1.3-1.4 2.7-2.9 2.7-9 0-.6.1-1.2.3-1.7"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/><path d="m2 2 20 20"/>',
    bubble: '<path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M21 12c0 4.418-4.03 8-9 8a9.9 9.9 0 0 1-4.2-.9L3 21l1.9-4.1A7.6 7.6 0 0 1 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8Z"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    checks: '<path d="m2 13 4 4 5-5"/><path d="m11 13 4 4 8-9"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  };

  // 레일 순서 = 시안 AppShell railItems + 게시글 작성
  const ITEMS = [
    { id: 'home', name: '홈', role: '팔로우한 개발자의 프로젝트와 카드뉴스가 모이는 피드' },
    { id: 'noti', name: '알림', role: '내 프로젝트에 온 좋아요 · 댓글 · 팔로우 소식' },
    { id: 'chat', name: '채팅', role: '개발자와 1:1 · 그룹으로 나누는 대화' },
    { id: 'likes', name: '좋아요 목록', role: '하트를 누른 게시물을 다시 모아 보기' },
    { id: 'prof', name: '프로필', role: '커밋 초원 · 업적 배지 · 내 게시글' },
    { id: 'newp', name: '게시글 작성', role: '프로젝트나 카드뉴스를 올리는 작성 창' },
  ];

  // ── 공통 조각 ──
  const tabs = (labels) => `<div class="wf-tabs">${labels.map((t, i) => `<span${i === 0 ? ' class="on"' : ''}>${t}</span>`).join('')}</div>`;
  const sk = (w, cls = '') => `<i class="sk ${cls}" style="width:${w}"></i>`;
  // 사진 · 아바타 자리 — 그라데이션(같은 글자면 늘 같은 색)
  const G = {
    o: 'linear-gradient(135deg,#ffc58a,#ea700f 58%,#8a3a05)',
    s: 'linear-gradient(135deg,#3b4252,#1c1f26)',
    g: 'linear-gradient(135deg,#bfe8cf,#4c9a83 70%,#2f6b5b)',
    p: 'linear-gradient(135deg,#d9ccff,#7b68d6 65%,#4a3a9c)',
    c: 'linear-gradient(135deg,#fff3e2,#f6c390)',
    b: 'linear-gradient(135deg,#bfe3ff,#3f7fd1 70%,#274f8f)',
    r: 'linear-gradient(135deg,#ffd0d6,#e0607a 70%,#9c2f47)',
  };
  const AV = { m: 'o', A: 's', y: 'r', j: 'g', n: 'p', s: 'b', d: 'c', a: 's', h: 's' };
  const av = (ch, cls = '') => `<span class="wf-av ${cls}" style="background:${G[AV[ch] || 'c']}">${ch === 'h' ? svg(P.brand, 1.5, 13) : ch}</span>`;
  const thumb = (g, label, cls = '') => `<span class="wf-thumb ${cls}" style="background:${G[g]}"><em>${label}</em></span>`;

  // ── 비어 있을 때 — ListStates.EmptyState와 같은 구성(원 아이콘 · 제목 · 설명 · 버튼) ──
  const empty = (icon, title, desc, action) => `
    <div class="wf-empty">
      <span class="wf-ring">${svg(P[icon], 1.5, 22)}</span>
      <b>${title}</b>
      <p>${desc}</p>
      ${action ? `<span class="wf-btn">${action}</span>` : ''}
    </div>`;
  const EMPTY = {
    home: () => `
      <div class="wf-col">
        ${tabs(['전체', '프로젝트', '카드뉴스'])}
        ${empty('inbox', '아직 피드에 소식이 없어요', '팔로우한 개발자의 프로젝트와 카드뉴스가 여기에 표시돼요. 첫 게시글을 올려보세요.', '첫 게시글 작성하기')}
      </div>`,
    noti: () => `
      <div class="wf-col">
        <div class="wf-title"><b>알림</b><span class="wf-btn sm">${svg(P.checks, 1.75, 13)}모두 읽음 표시</span></div>
        ${tabs(['전체', '읽지 않음'])}
        ${empty('bellOff', '새로운 알림이 없어요', '프로젝트에 반응이 오거나 누군가 회원님을 언급하면 여기에서 알려드려요.')}
      </div>`,
    chat: () => `
      <div class="wf-split">
        <div class="wf-list">
          <div class="wf-title"><b>최근 대화</b><span class="wf-ibtn" title="새 그룹 채팅">${svg(P.users, 1.7, 15)}</span></div>
          <div class="wf-input">${svg(P.search, 1.8, 13)}이름으로 대화 검색</div>
          ${empty('bubble', '아직 대화가 없어요', '프로필에서 ‘메시지 보내기’를 누르면 여기에서 대화가 시작돼요.')}
        </div>
        <div class="wf-thread">
          <div class="wf-roomhead"><i class="sk-av"></i>${sk('92px')}</div>
          <div class="wf-msgs"></div>
          <div class="wf-bar"><div class="wf-input">메시지를 입력하세요</div><span class="wf-send">${svg(P.chat, 1.7, 15)}</span></div>
        </div>
      </div>`,
    likes: () => `
      <div class="wf-col">
        <div class="wf-title"><b>좋아요 목록</b></div>
        ${empty('likes', '좋아요한 게시물이 없어요', '마음에 드는 프로젝트나 카드뉴스에 하트를 누르면 여기에 모여요.', '피드 둘러보기')}
      </div>`,
    prof: () => `
      <div class="wf-col">
        <div class="wf-hero"><i class="sk-av lg"></i><div class="wf-lines">${sk('118px', 'b')}${sk('82px')}</div><span class="wf-btn sm">프로필 편집</span></div>
        <div class="wf-stats"><span>게시글 <b>0</b></span><span>팔로워 <b>0</b></span><span>팔로잉 <b>0</b></span></div>
        <div class="wf-row">${'<i class="sk-chip"></i>'.repeat(3)}</div>
        <div class="wf-row">${'<i class="sk-badge"></i>'.repeat(5)}</div>
        <div class="wf-field"><span>깃허브 활동</span></div>
        ${empty('grid', '아직 게시글이 없어요', '프로젝트나 카드뉴스를 올리면 이 그리드가 채워져요.')}
      </div>`,
    newp: () => composer(false),
  };

  // ── 예시 데이터 — 시안 mocks/feed · notifications · chat · likes · profile에서 몇 개만 ──
  const POSTS = [
    { a: 'm', who: 'minseo-dev', when: '18분 전', title: 'Kinetic Grid — Generative Type Playground', desc: '단어를 파티클과 모션 기반의 키네틱 3D 비주얼로 변환하는 WebGL 플레이그라운드입니다.', g: 'o', label: '&lt;/&gt; KINETIC-GRID', likes: 342, cm: 3 },
    { a: 'y', who: 'yeeun-ui', when: '7시간 전', title: '웹 성능 체크리스트 여덟 가지', desc: '배포 전에 한 번씩 확인하면 좋은 성능 항목을 카드 8장으로 정리했어요.', g: 'c', label: '≡ CARD-NEWS', likes: 511, cm: 3, card: true },
    { a: 'j', who: 'jihoon-lab', when: '어제', title: 'Local Lens — Neighborhood Data Explorer', desc: '공공 데이터를 지도와 인터랙티브 차트로 탐색하는 지역 데이터 시각화 프로젝트입니다.', g: 'g', label: ':: LOCAL-LENS', likes: 185, cm: 2 },
  ];
  const post = (p) => `
    <article class="wf-post">
      <div class="wf-by">${av(p.a)}<b>${p.who}</b><span>· ${p.when}</span>${p.card ? '<span class="wf-pill">카드뉴스</span>' : ''}</div>
      <h4>${p.title}</h4>
      <p>${p.desc}</p>
      ${thumb(p.g, p.label, 'wide')}
      <div class="wf-acts"><span>${svg(P.likes, 1.8, 13)}${p.likes}</span><span>${svg(P.msg, 1.8, 13)}${p.cm}</span></div>
    </article>`;
  const NOTI = [
    { a: 'y', t: '<b>yeeun-ui</b>님이 <b>웹 성능 체크리스트 여덟 가지</b>에 댓글을 남겼어요', q: 'INP 항목 설명이 특히 도움 됐어요. 저장해둘게요!', when: '12분 전', unread: true },
    { a: 'm', t: '<b>minseo-dev</b>님이 <b>Kinetic Grid</b>를 좋아합니다', when: '38분 전', unread: true },
    { a: 'A', t: '<b>Alex Rivera</b>님이 회원님을 팔로우했어요', when: '1시간 전', unread: true },
    { a: 'h', t: '<b>hello, world</b>에서 <b>주간 1위</b> 배지를 획득했어요', when: '3시간 전', unread: true },
    { group: '어제' },
    { a: 'j', t: '<b>jihoon-lab</b>님이 <b>Local Lens</b> 스레드에서 회원님을 언급했어요', q: '@you 지도 레이어 구조 참고했어요, 고마워요.', when: '어제 오후 6:20' },
    { a: 'n', t: '<b>nara-writes</b>님이 <b>좋은 커밋 메시지 쓰는 법</b>에 답글을 남겼어요', when: '어제 오후 2:05' },
  ];
  const ROOMS = [
    { a: 'm', name: '김민서', last: '아, 그리고 카드뉴스 커버도 같이 봐주실 수 있어요?', when: '오전 11:40', n: 2 },
    { a: 'A', name: 'Alex Rivera', last: "Sure, I'll push the fix tonight.", when: '오전 9:12' },
    { a: 'y', name: '이예은', last: '카드뉴스 8장 시안 보냈어요. 확인 부탁드려요!', when: '어제', n: 1 },
    { a: 'j', name: '박지훈', last: '지도 타일 캐싱 이슈는 해결됐습니다.', when: '어제' },
    { a: 's', name: '최소라', last: '그래프 뷰 데모 링크 보내드릴게요.', when: '7월 28일' },
    { a: 'd', name: '김도현', last: 'CLI 템플릿 목록 정리해뒀어요.', when: '7월 27일' },
  ];
  const MSGS = [
    { me: true, t: '패널 구조는 좋았어요. 슬라이더 상태를 상위로 올리면 프리셋 저장이 훨씬 쉬워질 것 같아요.', when: '오전 10:12' },
    { t: '오, 그 방향 좋네요. 프리셋 JSON 스키마도 같이 정리해볼게요.', when: '오전 10:20' },
    { me: true, t: '괜찮으면 제가 초안 커밋 하나 올려둘게요.', when: '오전 10:24' },
    { t: '넵!', when: '오전 10:26' },
    { t: '아, 그리고 카드뉴스 커버도 같이 봐주실 수 있어요?', when: '오전 11:40' },
  ];
  const LIKED = [
    { g: 'o', label: '◇ AURORA-UI', title: 'Aurora UI — 모션 컴포넌트 킷', who: 'seoyeon-px', likes: 812, cm: 64 },
    { g: 's', label: '{ } SHIPFAST', title: 'ShipFast — Next.js SaaS Boilerplate', who: 'alex-rivera', likes: 219, cm: 34 },
    { g: 'c', label: '≡ CARD-NEWS', title: '웹 성능 체크리스트 여덟 가지', who: 'yeeun-ui', likes: 511, cm: 46 },
    { g: 'p', label: '※ SHADER-LAB', title: 'Shader Lab — GLSL 실험실', who: 'gyuwon-shader', likes: 388, cm: 27 },
  ];
  const MY = [['o', '&lt;/&gt; KINETIC-GRID'], ['s', '{ } SHIPFAST'], ['g', ':: LOCAL-LENS'], ['p', '=&gt; PRISM-NOTES'], ['c', '$_ FORGE-CLI'], ['b', '[ ] PIXEL-DIARY']];
  const BADGE = { gold: 'linear-gradient(135deg,#fff1b8,#e8b423 60%,#a8740a)', silver: 'linear-gradient(135deg,#ffffff,#c9ced8 60%,#8b93a3)', bronze: 'linear-gradient(135deg,#ffe0c4,#d98a4e 60%,#9b5524)' };

  const MOCK = {
    home: () => `<div class="wf-col">${tabs(['전체', '프로젝트', '카드뉴스'])}<div class="wf-feed">${POSTS.map(post).join('')}</div></div>`,
    noti: () => `
      <div class="wf-col">
        <div class="wf-title"><b>알림</b><span class="wf-btn sm">${svg(P.checks, 1.75, 13)}모두 읽음 표시</span></div>
        ${tabs(['전체', '읽지 않음'])}
        <div class="wf-group">오늘</div>
        ${NOTI.map((n) => n.group ? `<div class="wf-group">${n.group}</div>` : `
          <div class="wf-nrow${n.unread ? ' unread' : ''}">
            ${av(n.a)}
            <div class="wf-ntext"><span>${n.t}</span>${n.q ? `<q>${n.q}</q>` : ''}<small>${n.when}</small></div>
          </div>`).join('')}
      </div>`,
    chat: () => `
      <div class="wf-split">
        <div class="wf-list">
          <div class="wf-title"><b>최근 대화</b><span class="wf-ibtn" title="새 그룹 채팅">${svg(P.users, 1.7, 15)}</span></div>
          <div class="wf-input">${svg(P.search, 1.8, 13)}이름으로 대화 검색</div>
          <div class="wf-rooms">${ROOMS.map((r, i) => `
            <div class="wf-room${i === 0 ? ' on' : ''}">${av(r.a)}<div><b>${r.name}</b><span>${r.last}</span></div><small>${r.when}${r.n ? `<i>${r.n}</i>` : ''}</small></div>`).join('')}
          </div>
        </div>
        <div class="wf-thread">
          <div class="wf-roomhead">${av('m')}<div><b>김민서</b><small>@minseo-dev</small></div></div>
          <div class="wf-msgs mock">
            <div class="wf-day"><span>오늘</span></div>
            ${MSGS.map((m) => `<div class="wf-msg${m.me ? ' me' : ''}"><p>${m.t}</p><small>${m.when}</small></div>`).join('')}
          </div>
          <div class="wf-bar"><div class="wf-input">메시지를 입력하세요</div><span class="wf-send">${svg(P.chat, 1.7, 15)}</span></div>
        </div>
      </div>`,
    likes: () => `
      <div class="wf-col wide">
        <div class="wf-title"><b>좋아요 목록</b></div>
        <div class="wf-cards">${LIKED.map((c) => `
          <div class="wf-card">${thumb(c.g, c.label)}<b>${c.title}</b><div class="wf-acts"><span class="who">@${c.who}</span><span class="liked">${svg(P.likes, 1.8, 12)}${c.likes}</span><span>${svg(P.msg, 1.8, 12)}${c.cm}</span></div></div>`).join('')}
        </div>
      </div>`,
    prof: () => `
      <div class="wf-col">
        <div class="wf-hero">${av('m', 'lg')}<div class="wf-lines"><b class="wf-handle">minseo-dev <span>${svg(P.github, 1.6, 12)}github</span></b><span class="wf-bio">웹과 인터랙션을 좋아하는 프론트엔드 개발자입니다.</span></div><span class="wf-btn sm">프로필 편집</span></div>
        <div class="wf-stats"><span>게시글 <b>9</b></span><span>팔로워 <b>128</b></span><span>팔로잉 <b>87</b></span></div>
        <div class="wf-row">${['TypeScript', 'React', 'Next.js', 'Three.js'].map((t) => `<span class="wf-chip">${t}</span>`).join('')}<span class="wf-chip more">+6</span></div>
        <div class="wf-row">${['gold', 'silver', 'silver', 'silver', 'bronze'].map((t) => `<i class="wf-badge" style="background:${BADGE[t]}"></i>`).join('')}<span class="wf-chip more">+10</span></div>
        <div class="wf-field mock" role="img" aria-label="커밋 초원"><span>깃허브 활동 · 1,284 COMMITS</span></div>
        <div class="wf-pgrid">${MY.map(([g, l]) => thumb(g, l, 'sq')).join('')}</div>
      </div>`,
    newp: () => composer(true),
  };

  // 게시글 작성 — 피드 위에 뜨는 작성 창(예시면 입력이 채워진 상태)
  function composer(filled) {
    const v = (text, ph) => `<div class="wf-input${filled ? ' filled' : ''}">${filled ? text : ph}</div>`;
    return `
      <div class="wf-col wf-behind">${tabs(['전체', '프로젝트', '카드뉴스'])}${filled ? `<div class="wf-feed">${post(POSTS[0])}</div>` : ''}</div>
      <div class="wf-dim">
        <div class="wf-modal">
          <div class="wf-mhead"><b>게시글 작성</b><div class="wf-seg"><span class="on">프로젝트</span><span>카드뉴스</span></div><span class="wf-x">×</span></div>
          <label>GitHub 저장소</label>${v('https://github.com/minseo-dev/wave-synth', 'https://github.com/user/repo')}
          <label>배포 URL (선택)</label>${v('https://wave-synth.vercel.app', 'https://my-app.vercel.app')}
          <label>썸네일 이미지 (선택)</label>${filled ? `<div class="wf-drop filled" style="background:${G.b}"></div>` : `<div class="wf-drop">${svg(P.image, 1.6, 16)}</div>`}
          <label>본문 (Markdown)</label><div class="wf-input wf-area${filled ? ' filled' : ''}">${filled ? '브라우저에서 바로 연주하는 웹 오디오 신시사이저입니다. 파형과 필터를 키보드로 바꿔 보세요.' : '내용을 입력해주세요'}</div>
          <div class="wf-mfoot"><span class="wf-btn ghost">취소</span><span class="wf-btn primary">게시</span></div>
        </div>
      </div>`;
  }

  const rail = (cur, mock) => `
    <aside class="wf-rail" aria-hidden="true">
      <span class="wf-r brand">${svg(P.brand, 1.4, 17)}</span>
      ${ITEMS.map((it) => `<span class="wf-r${it.id === cur ? ' on' : ''}">${svg(P[it.id], 1.7, 15)}${mock && it.id === 'noti' && cur !== 'noti' ? '<i>4</i>' : ''}</span>`).join('')}
      <span class="wf-r out">${svg(P.out, 1.7, 15)}</span>
    </aside>`;
  const tabbar = (cur) => `
    <nav class="wf-tabbar" aria-hidden="true">
      ${ITEMS.filter((it) => it.id !== 'newp').map((it) => `<span class="${it.id === cur ? 'on' : ''}">${svg(P[it.id], 1.7, 16)}${it.name === '좋아요 목록' ? '좋아요' : it.name}</span>`).join('')}
    </nav>`;
  const frame = (id, mock) => `
    <div class="wf wf-${id}${mock ? ' mock' : ''}">
      ${rail(id, mock)}
      <div class="wf-main">
        <div class="wf-head"><span class="wf-search">${svg(P.search, 1.8, 13)}<span>프로젝트, 개발자, 기술 스택 검색...</span></span></div>
        <div class="wf-body">${(mock ? MOCK : EMPTY)[id]()}</div>
      </div>
      ${tabbar(id)}
    </div>`;

  host.innerHTML = `
    <div class="hwn-icons" role="tablist" aria-label="hello, world 메뉴 — 누르면 그 화면의 레이아웃을 보여 줘요">
      ${ITEMS.map((it, i) => `
        <button type="button" role="tab" id="hwn-${it.id}" data-id="${it.id}" aria-controls="hwn-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-label="${it.name} — ${it.role}">
          ${svg(P[it.id], 1.6, 30)}
          <span class="hwn-tip" aria-hidden="true"><b>${it.name}</b>${it.role}</span>
        </button>`).join('')}
    </div>
    <div class="hwn-panel" id="hwn-panel" role="tabpanel" aria-labelledby="hwn-home"></div>
    <div class="hwn-foot">
      <div class="hwn-mode" role="group" aria-label="내용">
        <button type="button" data-mode="mock" aria-pressed="true">예시 데이터</button>
        <button type="button" data-mode="empty" aria-pressed="false">비어 있을 때</button>
      </div>
      <p class="hwn-note">예시 글 · 사람은 시안 목데이터(가상의 사용자)이고 사진 자리는 그라데이션이에요. ‘비어 있을 때’는 시안의 빈 화면 문구 그대로입니다.</p>
    </div>`;

  const panel = host.querySelector('.hwn-panel');
  const btns = [...host.querySelectorAll('[role=tab]')];
  let cur = 'home';
  let mock = true;
  const render = () => {
    panel.setAttribute('aria-labelledby', `hwn-${cur}`);
    panel.innerHTML = frame(cur, mock);
    panel.firstElementChild.classList.add('in');
  };
  const show = (id, focus) => {
    cur = id;
    btns.forEach((b) => {
      const on = b.dataset.id === id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    render();
  };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => show(b.dataset.id));
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      show(btns[(i + d + btns.length) % btns.length].dataset.id, true);
    });
  });
  host.querySelectorAll('.hwn-mode button').forEach((b) => b.addEventListener('click', () => {
    mock = b.dataset.mode === 'mock';
    host.querySelectorAll('.hwn-mode button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  }));
  show('home');
})();
