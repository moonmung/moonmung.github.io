// hello, world 커뮤니티 — 내비게이션 아이콘(시안 AppShell 레일과 같은 Lucide 아이콘)을 크게 가로로 놓고,
// 마우스를 올리면 하는 일이, 누르면 그 화면의 레이아웃이 아래에 '내용 없는 상태'로 나타납니다.
// 탭 이름 · 빈 화면 문구는 시안(pages/*.tsx, ListStates)의 문구를 그대로 씁니다.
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

  // 빈 상태 — ListStates.EmptyState와 같은 구성(원 아이콘 · 제목 · 설명 · 버튼)
  const empty = (icon, title, desc, action) => `
    <div class="wf-empty">
      <span class="wf-ring">${svg(P[icon], 1.5, 22)}</span>
      <b>${title}</b>
      <p>${desc}</p>
      ${action ? `<span class="wf-btn">${action}</span>` : ''}
    </div>`;
  const tabs = (labels) => `<div class="wf-tabs">${labels.map((t, i) => `<span${i === 0 ? ' class="on"' : ''}>${t}</span>`).join('')}</div>`;
  const sk = (w, cls = '') => `<i class="sk ${cls}" style="width:${w}"></i>`;

  const BODY = {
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
    newp: () => `
      <div class="wf-col wf-behind">${tabs(['전체', '프로젝트', '카드뉴스'])}</div>
      <div class="wf-dim">
        <div class="wf-modal">
          <div class="wf-mhead"><b>게시글 작성</b><div class="wf-seg"><span class="on">프로젝트</span><span>카드뉴스</span></div><span class="wf-x">×</span></div>
          <label>GitHub 저장소</label><div class="wf-input">https://github.com/user/repo</div>
          <label>배포 URL (선택)</label><div class="wf-input">https://my-app.vercel.app</div>
          <label>썸네일 이미지 (선택)</label><div class="wf-drop">${svg(P.image, 1.6, 16)}</div>
          <label>본문 (Markdown)</label><div class="wf-input wf-area">내용을 입력해주세요</div>
          <div class="wf-mfoot"><span class="wf-btn ghost">취소</span><span class="wf-btn primary">게시</span></div>
        </div>
      </div>`,
  };

  const rail = (cur) => `
    <aside class="wf-rail" aria-hidden="true">
      <span class="wf-r brand">${svg(P.brand, 1.4, 17)}</span>
      ${ITEMS.map((it) => `<span class="wf-r${it.id === cur ? ' on' : ''}">${svg(P[it.id], 1.7, 15)}</span>`).join('')}
      <span class="wf-r out">${svg(P.out, 1.7, 15)}</span>
    </aside>`;
  const tabbar = (cur) => `
    <nav class="wf-tabbar" aria-hidden="true">
      ${ITEMS.filter((it) => it.id !== 'newp').map((it) => `<span class="${it.id === cur ? 'on' : ''}">${svg(P[it.id], 1.7, 16)}${it.name === '좋아요 목록' ? '좋아요' : it.name}</span>`).join('')}
    </nav>`;
  const frame = (id) => `
    <div class="wf wf-${id}">
      ${rail(id)}
      <div class="wf-main">
        <div class="wf-head"><span class="wf-search">${svg(P.search, 1.8, 13)}<span>프로젝트, 개발자, 기술 스택 검색...</span></span></div>
        <div class="wf-body">${BODY[id]()}</div>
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
    <p class="hwn-note">실제 화면에서 글 · 사람 · 숫자를 뺀 구성만 — 각 화면의 ‘비어 있을 때’ 문구는 시안 그대로입니다</p>`;

  const panel = host.querySelector('.hwn-panel');
  const btns = [...host.querySelectorAll('[role=tab]')];
  const show = (id, focus) => {
    btns.forEach((b) => {
      const on = b.dataset.id === id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    panel.setAttribute('aria-labelledby', `hwn-${id}`);
    panel.innerHTML = frame(id);
    panel.firstElementChild.classList.add('in');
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
  show('home');
})();
