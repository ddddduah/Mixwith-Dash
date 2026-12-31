/* 디자인 가이드 페이지. 예시는 그림이 아니라 실제 코드로 그립니다. */
(() => {
  const $ = (id) => document.getElementById(id), root = document.documentElement, g = $('g'), main = $('main');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const look = { theme: 'mixwith', dark: root.dataset.theme === 'dark', surface: 'soft', corners: 'round', font: 'sans', density: 'cozy', bg: 'plain' };
  const names = { theme: ['테마', TB.THEMES], surface: ['면', TB.SURFACES], corners: ['모서리', TB.CORNERS], font: ['글꼴', TB.FONTS], density: ['간격', TB.DENSITY] };
  const cards = [];

  /* ---------- 스타일 바꿔 보기 ---------- */
  function apply() {
    MWBoard.look(g, look);
    g.style.setProperty('--wm', look.dark ? '#fff' : '#1b2d70');
    root.dataset.theme = look.dark ? 'dark' : 'light';
    try { localStorage.setItem('mw-theme', root.dataset.theme); } catch (e) {}
    document.querySelectorAll('.g-live').forEach((e) => { e.dataset.theme = root.dataset.theme; });
    document.querySelectorAll('[data-look]').forEach((e) => { e.value = look[e.dataset.look]; });
    document.querySelectorAll('.g-thm').forEach((e) => e.classList.toggle('on', e.dataset.theme === look.theme));
    cards.forEach((c) => c.card(look.surface));
  }
  $('bar').innerHTML = Object.entries(names).map(([k, [n, list]]) => `<label>${n}<select class="pn-sel" data-look="${k}">${list.map((x) => `<option value="${x[0]}">${x[1]}</option>`).join('')}</select></label>`).join('')
    + '<i></i><button class="pill" type="button" data-reset>처음 스타일로</button><button class="ib" type="button" data-dark aria-label="밝은 화면과 어두운 화면 바꾸기"></button>';
  $('bar').querySelector('[data-dark]').append(TB.icon('moon', 18));
  $('bar').addEventListener('change', (e) => { look[e.target.dataset.look] = e.target.value; apply(); });

  /* ---------- 구역 ---------- */
  const nav = [];
  const section = (id, name, intro, html) => { nav.push([id, name]); const s = document.createElement('section'); s.className = 'g-s'; s.id = id; s.innerHTML = `<h2>${name}</h2>${intro ? `<p>${intro}</p>` : ''}${html || ''}`; main.append(s); return s; };
  const hex = (v) => { const m = v.match(/^rgba?\((\d+), (\d+), (\d+)\)$/); return m ? '#' + m.slice(1).map((n) => (+n).toString(16).padStart(2, '0')).join('') : v.trim(); };
  const read = (dark) => { const old = root.dataset.theme; root.dataset.theme = dark ? 'dark' : 'light'; const cs = getComputedStyle(root), out = (k) => hex(cs.getPropertyValue(k)); const o = {}; ['--bg', '--ink', '--mut', '--acc', '--navy', '--btn', '--tick', '--launch', '--live', '--shoot', '--team'].forEach((k) => { o[k] = out(k); }); if (old) root.dataset.theme = old; else delete root.dataset.theme; return o; };

  main.insertAdjacentHTML('beforeend', `<section class="g-s" id="principle"><h1>MIXWITH 디자인 가이드</h1>
    <p class="g-rule">이것은 회사 팀 대시보드입니다. 대시보드니까 멋진 애니메이션보다는 더 실용적으로, RAM을 덜 쓰게 만들어 주세요.</p></section>`);
  nav.push(['principle', '만드는 원칙']);

  section('logo', '로고', '파일은 <code>src/logo.js</code>입니다. 색은 항상 무광 단색으로 쓰고, 빛나는 효과나 반사를 넣지 않습니다.', `<div class="g-grid" style="--min:300px;margin-top:24px">
    ${[['#f7f8fb', '#1b2d70', 'full', '밝은 배경', '글자는 네이비'], ['#191d2b', '#fff', 'full', '어두운 배경', '글자는 흰색'], ['#f7f8fb', '#1b2d70', 'mark mk', '심볼만', '좁은 곳에서']].map(([bg, c, k, n, d]) => `<div><div class="g-logo ${k}" style="background:${bg};color:${c}">${MW.logo[k.split(' ')[0]]('')}</div><p class="g-cap"><b>${n}</b>${d}</p></div>`).join('')}</div>`);

  const L = read(false), D = read(true);
  const sw = (k, n, d) => `<div class="g-sw"><i><u style="background:${L[k]}"></u><u style="background:${D[k]}"></u></i><b>${n}</b><span>${d}<br><code>${k}</code> ${L[k]} / ${D[k]}</span></div>`;
  section('color', '색', '왼쪽이 밝은 화면, 오른쪽이 어두운 화면입니다. 값은 <code>src/tokens.css</code> 한 곳에서 바꿉니다.', `
    <h3>기본 색</h3><div class="g-grid">${[['--bg', '배경', '페이지와 모든 카드의 바탕'], ['--ink', '글자', '제목과 본문'], ['--mut', '보조 글자', '날짜, 장소, 설명'], ['--acc', '포인트', '선택 표시와 링크'], ['--btn', '주요 버튼', '화면에 하나만'], ['--tick', '눈금', '다이얼의 빈 칸']].map((x) => sw(...x)).join('')}</div>
    <h3>일정 종류</h3><div class="g-grid">${[['--launch', '캠페인', '광고, 출시'], ['--live', '행사', '팝업, 오프라인'], ['--shoot', '촬영', '사진, 영상'], ['--team', '사내 일정', '회의, 워크숍']].map((x) => sw(...x)).join('')}</div>
    <h3>급한 정도</h3><div class="g-grid">${[['calm', '15일 이상'], ['soon', '8~14일'], ['warn', '7일 이하'], ['hot', '3일 이하']].map(([k, n]) => `<div class="g-sw lv-${k}"><i><u style="background:var(--c)"></u></i><b>${n}</b><span><code>.lv-${k}</code></span></div>`).join('')}</div>
    <h3>테마</h3><div class="g-grid" style="--min:150px">${TB.THEMES.map((t) => { const v = TB.tokens(t[0], false); return `<button class="g-thm" type="button" data-theme="${t[0]}"><span style="background:${v.bg}"><i style="background:${v.acc};box-shadow:4px 4px 10px ${v['sh-d']},-4px -4px 10px ${v['sh-l']}"></i></span>${t[1]}</button>`; }).join('')}</div>
    <h3>포인트 색</h3><div class="g-grid" style="--min:190px">${TB.ACCENTS.map((a) => `<div class="g-sw"><i><u style="background:${a[2]}"></u><u style="background:${a[3]}"></u></i><b>${a[1]}</b><span>${a[2]}</span></div>`).join('')}</div>`);

  section('type', '글꼴', '기본은 Pretendard입니다. 한글과 숫자의 굵기가 고르고 작은 글씨도 잘 읽혀서 이 디자인에 가장 잘 맞습니다. 더 부드러운 느낌이 필요하면 나눔스퀘어라운드를 씁니다.', `
    <div class="g-grid" style="--min:250px;margin-top:24px">${[['sans', 'Pretendard', '기본. 모든 화면'], ['rounded', '나눔스퀘어라운드', '부드러운 화면'], ['serif', '본명조 + Pretendard', '제목만 명조로'], ['mono', '나눔고딕코딩', '코드, 표 숫자']].map(([k, n, d]) => `<div class="g-tile f-${k}" style="box-shadow:var(--up-s);font-family:var(--fb)"><b style="font-family:var(--fd);font-weight:var(--fdw);font-size:27px;line-height:1.3;letter-spacing:-.02em">봄 캠페인 D-24</b><span style="margin-bottom:14px">3월 15일 (월) 09:00 시작</span><b>${n}</b><span>${d}</span></div>`).join('')}</div>
    <h3>크기와 굵기</h3><div class="g-scroll"><table class="g-table"><thead><tr><th>예시</th><th>쓰는 곳</th><th>크기 / 굵기</th></tr></thead><tbody>${[['좋은 아침이에요', '페이지 제목', 34, 850], ['루미스킨 팝업스토어', '가장 중요한 일정', 32, 850], ['2027년', '큰 카드 제목', 26, 900], ['다가오는 일정', '카드 제목', 17, 800], ['성수 팝업홀, 담당 이서연', '본문', 15, 600], ['준비 8개 중 6개 완료', '라벨', 14, 750], ['예시 일정입니다', '작은 글씨 (이보다 작게 쓰지 않기)', 13, 600]].map(([t, u, s, w]) => `<tr><td style="font-size:${s}px;font-weight:${w};letter-spacing:${s > 20 ? '-.025em' : '-.01em'};line-height:1.2;white-space:nowrap">${t}</td><td>${u}</td><td><code>${s}px / ${w}</code></td></tr>`).join('')}</tbody></table></div>
    <h3>한글 규칙</h3><p>단어 중간에서 줄이 바뀌지 않게 <code>word-break: keep-all</code>을 씁니다. 숫자가 흔들리지 않게 <code>font-variant-numeric: tabular-nums</code>를 씁니다. 남은 날은 D-8처럼 적습니다.</p>`);

  const sh = (k, n, d, i) => `<div class="g-tile${i ? ' in' : ''}" style="box-shadow:var(--${k})"><b>${n}</b><span>${d}</span><code>--${k}</code></div>`;
  const surf = section('surface', '면과 그림자', '빛은 언제나 왼쪽 위에서 옵니다. 모든 면은 배경과 같은 색이고, 그림자만으로 떠오르거나 눌려 보입니다. 카드 한쪽에만 색 줄을 넣는 장식은 쓰지 않습니다. 구분이 필요하면 날짜 칸, 점, 굵은 숫자를 씁니다.', `
    <h3>볼록한 면: 누를 수 있거나 내용을 담는 것</h3><div class="g-grid" style="--min:200px">${[['up-xl', '아주 크게', '팝업'], ['up', '크게', '카드'], ['up-m', '보통', '마우스를 올렸을 때'], ['up-s', '작게', '버튼'], ['up-xs', '아주 작게', '아이콘 칸']].map((x) => sh(...x)).join('')}</div>
    <h3>오목한 면: 입력칸, 트랙, 선택된 항목</h3><div class="g-grid" style="--min:200px">${[['dn', '크게', '큰 홈'], ['dn-s', '보통', '입력칸, 트랙'], ['dn-xs', '작게', '진행 막대']].map((x) => sh(...x, 1)).join('')}</div>
    <h3>카드 종류</h3><div class="g-grid" id="cards"></div>
    <h3>배경 무늬</h3><div class="g-grid" style="--min:200px">${TB.BGS.map((b) => `<div><div class="sd g-bg bg-${b[0]}${look.dark ? ' dk' : ''}"><div class="main"></div></div><p class="g-cap"><b>${b[1]}</b><code>.bg-${b[0]}</code></p></div>`).join('')}</div>
    <h3>모서리</h3><div class="g-grid" style="--min:200px">${TB.CORNERS.map((c) => `<div class="g-tile r-${c[0]}" style="box-shadow:var(--up-s);border-radius:var(--r)"><b>${c[1]}</b><span>${{ round: '28 / 18 / 12px', soft: '18 / 12 / 9px', sharp: '6 / 4 / 3px' }[c[0]]}</span></div>`).join('')}</div>
    <h3>간격</h3><p>화면은 12칸 격자입니다. 카드 사이는 24px, 카드 안쪽은 20~28px입니다. 촘촘하게는 카드 사이 16px, 안쪽 15px입니다.</p>`);
  const box = (parent, cap, code, h) => { const f = document.createElement('div'); f.innerHTML = `<div class="g-box" style="height:${h}px"></div><p class="g-cap">${cap}<button class="g-copy" type="button" data-copy="${esc(code)}">코드 복사</button></p>`; parent.append(f); return f.firstChild; };
  TB.CARDS.filter((k) => k[0] !== 'auto').forEach(([k, n]) => { const code = `MWBoard.add(el, 'progress', { card: '${k}' })`; MWBoard.put(box($('cards'), `<b>${n}</b><code>.k-${k}</code>`, code, 176), 'progress', { card: k, c: { v: 3200 } }); });

  const ctl = section('control', '버튼과 입력', '', `<h3>버튼</h3><div class="g-row" id="btns"></div>
    <h3>선택</h3><div class="g-row"><div class="seg" role="radiogroup" aria-label="기간">${['주', '월', '년'].map((t, i) => `<button type="button" role="radio" aria-checked="${!i}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div><button class="sw2" type="button" role="switch" aria-checked="true" aria-label="켜고 끄기"><i></i></button><select class="pn-sel" style="width:auto" aria-label="고객사"><option>루미스킨</option><option>하버커피</option></select></div>
    <h3>입력칸</h3><div class="g-row"><input class="pn-in" style="width:260px" placeholder="일정 이름" aria-label="일정 이름"><input class="pn-in" style="width:180px" type="date" aria-label="날짜"></div>`);
  const b = TB.btn, bt = $('btns'); [b('pill pri', '일정 추가', 'plus', '일정 추가'), b('pill', '자세히 보기', null, '자세히 보기'), b('pill on', '눌린 상태', null, '눌린 상태'), b('pill ghost', '취소', null, '취소'), b('pill danger', '삭제', 'trash', '삭제'), b('ib', '이전', 'chevL'), b('ib', '다음', 'chevR')].forEach((x) => bt.append(x)); bt.children[1].style.paddingLeft = bt.children[2].style.paddingLeft = '17px';
  const seg = ctl.querySelector('.seg'); seg.classList.add('g-seg');
  ctl.addEventListener('click', (e) => { const s = e.target.closest('.sw2'), r = e.target.closest('.seg button'); if (s) s.setAttribute('aria-checked', s.getAttribute('aria-checked') !== 'true'); if (r) r.parentNode.querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x === r); x.setAttribute('aria-checked', x === r); }); });

  /* ---------- 지금 대시보드에 쓰는 부품 (src/style.css) ---------- */
  const tick = (n, lit) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return `<line class="${i < lit ? 'lit' : ''}" x1="${200 + 154 * c}" y1="${200 + 154 * s}" x2="${200 + 178 * c}" y2="${200 + 178 * s}"/>`; }).join('');
  const DIAL = tick(30, 8), row = (d, m, t, k, n, dd) => `<li><button class="row t-${k}" type="button">\n    <span class="date"><b>${d}</b><span>${m}월</span></span>\n    <span><strong>${t}</strong><small><span class="dot"></span>${n}</small></span>\n    <em>${dd}</em>\n  </button></li>`;
  const bar = (k, l, w, t) => `<button type="button" class="ev-b t-${k}" style="--w:${w}px;left:${l}%;top:calc(50% - 12px)"><i></i><span>${t}</span></button>`;
  const PARTS = [
    ['다음 일정 카드', '화면에서 가장 큰 카드. 다이얼 눈금은 남은 날 수만큼 켜집니다.', 720, `<section class="card next t-live">\n  <div class="dial"><svg viewBox="0 0 400 400">${DIAL}</svg><div class="knob"><b>D-8</b><span>8일 남음</span></div></div>\n  <div class="nx">\n    <p class="kind"><span class="dot"></span>행사 · 루미스킨</p>\n    <h2>루미스킨 팝업스토어</h2>\n    <p class="meta"><b>1월 8일 ~ 10일</b> 11:00<br>성수 팝업홀 · 담당 이서연</p>\n    <div class="ready"><p><span>준비 8개 중 6개 완료</span><span>다음 할 일: 현장 안내물 인쇄</span></p><div class="groove"><i style="width:75%"></i></div></div>\n    <button class="pill" type="button">자세히 보기</button>\n  </div>\n</section>`],
    ['일정 목록', '날짜 칸, 제목, 종류와 장소, 남은 날 순서입니다.', 460, `<section class="card soon">\n  <h2>다가오는 일정</h2>\n  <ul>${row(13, 1, '신년 킥오프', 'team', '사내 일정 · 본사', 'D-13')}\n  ${row(19, 1, '하버커피 겨울 촬영', 'shoot', '촬영 · 스튜디오 A', 'D-19')}\n  ${row(27, 1, '설날 캠페인', 'launch', '캠페인 · 온라인', 'D-27')}</ul>\n</section>`],
    ['타임라인', '한 줄이 일정 종류 하나입니다. 막대 길이가 기간입니다.', 980, `<section class="card year"><div class="tl" style="--lanes:2;--months:repeat(6,1fr)">\n  <div class="months"><span class="on">1월</span><span>2월</span><span>3월</span><span>4월</span><span>5월</span><span>6월</span></div>\n  <div class="lane t-launch"><p><span class="dot"></span>캠페인</p><div class="track">${bar('launch', 14, 70, '설날 캠페인')}${bar('launch', 41, 92, '오크하우스 봄 분양')}</div></div>\n  <div class="lane t-live"><p><span class="dot"></span>행사</p><div class="track">${bar('live', 3, 18, '루미스킨 팝업스토어')}${bar('live', 54, 12, '크리에이터 디너')}</div></div>\n  <div class="seams"><i></i><i></i><i></i><i></i><i></i><i></i></div>\n</div></section>`],
    ['종류 메뉴', '선택된 항목은 눌린 면으로 보여 줍니다.', 220, `<nav class="types">\n  <button type="button" class="t-all" aria-pressed="true"><i>${'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>'}</i><span>전체 일정</span><b>22</b></button>\n  <button type="button" class="t-live" aria-pressed="false"><i><span class="dot"></span></i><span>행사</span><b>7</b></button>\n</nav>`],
    ['작은 달력', '일정이 있는 날은 종류 색으로 채웁니다.', 230, `<section class="mini"><h2>2027년 1월</h2><div class="cal">${['일', '월', '화', '수', '목', '금', '토'].map((d) => `<span class="wd">${d}</span>`).join('')}${'<span></span>'.repeat(5)}${Array.from({ length: 31 }, (_, i) => { const d = i + 1, k = d > 7 && d < 11 ? 'live' : d === 13 ? 'team' : d === 19 || d === 20 ? 'shoot' : d > 26 ? 'launch' : ''; return k ? `<button type="button" class="ev t-${k}">${d}</button>` : `<span>${d}</span>`; }).join('')}</div></section>`],
    ['상세 패널', '일정을 누르면 오른쪽에서 열립니다. 실제로는 dialog 요소입니다.', 420, `<div class="detail t-live" style="height:auto;margin:0;width:100%">\n  <header><p class="kind"><span class="dot"></span>행사</p></header>\n  <h2>루미스킨 팝업스토어</h2>\n  <dl><div><dt>날짜</dt><dd>1월 8일 ~ 10일</dd></div><div><dt>장소</dt><dd>성수 팝업홀</dd></div><div><dt>담당</dt><dd>이서연</dd></div></dl>\n  <h3>준비 2개 중 1개 완료</h3>\n  <ul class="steps"><li class="ok"><i>✓</i>장소 계약</li><li><i></i>최종 리허설</li></ul>\n</div>`],
    ['버튼과 진행 막대', '주요 버튼(.go)은 화면에 하나만 둡니다.', 380, `<div class="t-launch" style="display:grid;gap:18px">\n  <button class="go" type="button">로그인</button>\n  <button class="pill" type="button" style="justify-self:start">자세히 보기</button>\n  <div class="groove"><i style="width:60%"></i></div>\n</div>`]
  ];
  const parts = section('parts', '대시보드 부품', '지금 대시보드(<code>index.html</code>)가 실제로 쓰는 부품입니다. 같은 HTML을 쓰면 똑같이 나옵니다. 모양은 <code>src/style.css</code>에 있습니다.');
  PARTS.forEach(([n, d, w, html]) => {
    const code = html.replace(DIAL, '<!-- 눈금 30개: src/app.js의 ticks() -->'), f = document.createElement('div'); f.className = 'g-part';
    f.innerHTML = `<div><h3>${n}</h3><p>${d}</p></div><div class="g-scroll" style="margin:-24px;padding:24px"><div class="g-live" style="width:${w}px;max-width:100%"></div></div><details><summary>HTML 보기</summary><pre></pre><button class="g-copy" type="button">코드 복사</button></details>`;
    f.querySelector('pre').textContent = code; f.querySelector('.g-copy').dataset.copy = code;
    f.querySelector('.g-live').attachShadow({ mode: 'open' }).innerHTML = `<link rel="stylesheet" href="src/tokens.css"><link rel="stylesheet" href="src/style.css"><style>:host{color:var(--ink);font:600 15px/1.45 var(--font);letter-spacing:-.01em;font-variant-numeric:tabular-nums}.tl{min-width:0}</style>${html}`;
    parts.append(f);
  });

  /* ---------- 위젯 18종 ---------- */
  const NOTE = { sticky: '촬영 전날 소품 목록 다시 확인하기.', plain: '팝업스토어 주차는 뒷문 이용.', lined: '1. 콘티 확정\n2. 모델 연락\n3. 샘플 받기', quote: '작은 디테일이 브랜드를 만든다.', poster: '봄은 밖에서.' };
  const FILL = {
    note: (f) => ({ text: NOTE[f] }), progress: () => ({ v: 3200 }), goal: () => ({ start: Date.now() - 30 * 864e5 }),
    todo: () => ({ items: [['장소 계약', 1], ['초대장 발송', 1], ['안내물 인쇄', 0], ['최종 리허설', 0]].map(([t, d], i) => ({ id: 't' + i, t, done: !!d })) }),
    links: () => ({ items: [['인스타그램', 'https://www.instagram.com'], ['유튜브', 'https://www.youtube.com'], ['드라이브', 'https://drive.google.com']].map(([t, u], i) => ({ id: 'l' + i, t, u })) })
  };
  const SIZE = { next: [6, 3], agenda: [6, 6], stats: [6, 2], timeline: [12, 6], modules: [12, 6], module: [4, 5], today: [6, 3], heading: [6, 1], todo: [4, 4], goal: [3, 3], progress: [3, 2], links: [4, 4] };
  const wsec = section('widgets', '위젯 18종', '참고 디자인인 The Board의 위젯을 모두 가져와 한국어와 MIXWITH 색으로 바꿨습니다. 아직 대시보드에는 들어 있지 않으니 필요한 것만 골라 쓰세요. 위쪽 막대에서 스타일을 바꾸면 모두 함께 바뀝니다.');
  const sub = [];
  Object.values(TB.W).forEach((spec) => {
    const [w, h] = SIZE[spec.type] || [spec.w, spec.h], s = document.createElement('article'); s.className = 'g-w'; s.id = 'w-' + spec.type; sub.push([s.id, spec.name]);
    s.innerHTML = `<header><h3>${spec.name}<code>${spec.type}</code></h3><p>${spec.desc}</p></header><div class="g-opts"></div><div class="g-grid${w > 8 ? ' wide' : ''}" style="--min:${w > 8 ? 900 : w > 5 ? 480 : w > 3 ? 330 : 250}px"></div>`;
    const shown = [], opts = s.querySelector('.g-opts');
    spec.faces.forEach((f) => { const el = box(s.lastChild, `<b>${f.name}</b><code>${f.id}</code>`, `MWBoard.add(el, '${spec.type}', { o: { face: '${f.id}' } })`, h * 76 + (h - 1) * 24); const it = MWBoard.put(el, spec.type, { o: f.set, c: FILL[spec.type] && FILL[spec.type](f.id) }); shown.push(it); cards.push(it); });
    [...(spec.parts || []).flatMap((p) => p.opts), ...(spec.opts || [])].forEach((op) => {
      const f = document.createElement('div'), v = spec.o[op.k], list = typeof op.choices === 'function' ? op.choices() : op.choices, set = (x) => shown.forEach((it) => it.set({ [op.k]: x }));
      let c;
      if (op.type === 'seg' || op.type === 'look') { c = TB.h('div', 'seg'); c.setAttribute('role', 'radiogroup'); list.forEach(([k, n]) => { const x = TB.h('button', k === v ? 'on' : '', n); x.type = 'button'; x.setAttribute('role', 'radio'); x.setAttribute('aria-checked', k === v); x.onclick = () => { [...c.children].forEach((y) => { y.classList.toggle('on', y === x); y.setAttribute('aria-checked', y === x); }); set(k); }; c.append(x); }); }
      else if (op.type === 'toggle') { c = TB.h('button', 'sw2'); c.type = 'button'; c.setAttribute('role', 'switch'); c.setAttribute('aria-checked', !!v); c.append(TB.h('i')); c.onclick = () => { const on = c.getAttribute('aria-checked') !== 'true'; c.setAttribute('aria-checked', on); set(on); }; }
      else if (op.type === 'select') { c = TB.h('select', 'pn-sel'); list.forEach(([k, n]) => c.append(new Option(n, k))); c.value = v; c.onchange = () => set(c.value); }
      else { c = TB.h('input', 'pn-in'); c.type = op.type; c.value = v; c.onchange = () => set(op.type === 'number' ? Math.max(1, +c.value || 1) : c.value); }
      c.setAttribute('aria-label', `${spec.name}, ${op.label}`); f.append(TB.h('span', null, op.label), c); opts.append(f);
    });
    if (!opts.children.length) opts.remove();
    wsec.append(s);
  });

  section('icons', '아이콘', '선 두께 1.7, 24px 격자입니다. 누르면 코드가 복사됩니다.', '<div class="g-icons" style="margin-top:24px"></div>');
  Object.keys(TB.ICONS).forEach((n) => { const x = document.createElement('button'); x.type = 'button'; x.dataset.copy = `TB.icon('${n}', 18)`; x.append(TB.icon(n, 24), n); $('icons').lastChild.append(x); });

  section('motion', '움직임', '무엇이 바뀌었는지 알려 줄 때만 짧게 씁니다. 화면 전환은 0.18초, 버튼 반응은 0.25초입니다. 기기에서 움직임 줄이기를 켜면 모두 꺼집니다.', `<div class="g-grid" style="--min:300px;margin-top:24px">${[['ease', '기본', '패널, 카드'], ['spring', '살짝 튕김', '버튼, 스위치']].map(([k, n, d]) => `<div><button class="g-ball" type="button" style="--e:var(--${k})" aria-label="${n} 움직임 보기"><i></i></button><p class="g-cap"><b>${n}</b>${d}<code>--${k}</code></p></div>`).join('')}</div>`);

  section('files', '파일 안내', '설치나 빌드가 필요 없습니다. <code>index.html</code>을 열면 바로 보입니다.', `<div class="g-scroll" style="margin-top:20px"><table class="g-table"><tbody>${[['src/events.js', '회사 일정. 일정은 이 파일만 고치면 됩니다'], ['src/tokens.css', '색, 그림자, 글꼴 값'], ['src/style.css', '대시보드 부품의 모양'], ['src/app.js', '로그인과 대시보드 화면'], ['src/logo.js', '로고 도형'], ['media/mixwith.mp4', '20초 회사 소개 영상. 왼쪽 위 로고를 누를 때만 불러오고, 닫으면 메모리에서 지워집니다'], ['film/', '소개 영상을 만든 원본. 영상을 다시 만들 때만 필요하고 대시보드는 쓰지 않습니다'], ['design/widgets.js', '위젯 18종'], ['design/core.js', '테마, 아이콘, 도우미 함수'], ['design/board.css', '위젯의 모양'], ['design/mount.js', '위젯을 화면에 올리는 함수'], ['design/data.js', '이 페이지의 예시 데이터']].map(([a, c]) => `<tr><td><code>${a}</code></td><td>${c}</td></tr>`).join('')}</tbody></table></div>
    <h3>위젯을 대시보드에 넣는 방법</h3><pre>&lt;div id="box" style="height:276px"&gt;&lt;/div&gt;

&lt;script src="design/data.js"&gt;&lt;/script&gt;   &lt;!-- 실제 데이터로 바꾸세요 --&gt;
&lt;script src="design/core.js"&gt;&lt;/script&gt;
&lt;script src="design/widgets.js"&gt;&lt;/script&gt;
&lt;script src="design/mount.js"&gt;&lt;/script&gt;
&lt;script&gt;
  MWBoard.add(document.getElementById('box'), 'countdown', { o: { face: 'ring' } });
&lt;/script&gt;</pre><p>대시보드와 위젯은 같은 클래스 이름을 쓰기 때문에 <code>index.html</code>에 <code>board.css</code>를 직접 연결하면 모양이 깨집니다. <code>MWBoard.add</code>가 위젯만 따로 감싸 줍니다.</p>`);

  /* ---------- 목차, 복사 ---------- */
  $('nav').innerHTML = `<a href="index.html" aria-label="대시보드로 가기">${MW.logo.full('')}</a><p>디자인 가이드</p><ul>${nav.map(([id, n]) => `<li><a href="#${id}">${n}</a>${id === 'widgets' ? `<ul>${sub.map(([i, x]) => `<li><a href="#${i}">${x}</a></li>`).join('')}</ul>` : ''}</li>`).join('')}</ul>`;
  const links = [...$('nav').querySelectorAll('li a')], marks = links.map((a) => $(a.hash.slice(1)));
  let queued = false;
  const spy = () => { queued = false; let at = 0; marks.forEach((m, i) => { if (m.getBoundingClientRect().top < 140) at = i; }); links.forEach((a, i) => a.classList.toggle('on', i === at)); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
  let t;
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-copy]'), th = e.target.closest('.g-thm');
    if (c) navigator.clipboard.writeText(c.dataset.copy).then(() => { $('copied').hidden = false; clearTimeout(t); t = setTimeout(() => { $('copied').hidden = true; }, 1400); });
    if (th) { look.theme = th.dataset.theme; apply(); }
    if (e.target.closest('[data-dark]')) { look.dark = !look.dark; document.querySelectorAll('.g-bg').forEach((x) => x.classList.toggle('dk', look.dark)); apply(); }
    if (e.target.closest('[data-reset]')) { Object.assign(look, { theme: 'mixwith', surface: 'soft', corners: 'round', font: 'sans', density: 'cozy' }); apply(); }
  });
  apply(); spy();
  if (location.hash) { const m = $(location.hash.slice(1)); if (m) m.scrollIntoView({ behavior: 'instant' }); }
})();
