/* MIXWITH dashboard: sign-in, the three panels, and the hand-off from the opening animation. */
(function () {
  const $ = (id) => document.getElementById(id), root = document.documentElement;
  const DAY = 864e5, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = (box, k, v) => { try { if (v === undefined) return box.getItem(k); v === null ? box.removeItem(k) : box.setItem(k, v); } catch (e) { return null; } };

  /* ---------- dates (all local, whole days) ---------- */
  const day = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const gap = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const F = { dm: (d) => `${d.getMonth() + 1}월 ${d.getDate()}일`, mon: (d) => `${d.getMonth() + 1}월`, my: (d) => `${d.getFullYear()}년 ${d.getMonth() + 1}월`,
    wdm: (d) => `${F.dm(d)} (${WD[d.getDay()]})`, full: (d) => `${d.getFullYear()}년 ${F.dm(d)} ${WD[d.getDay()]}요일` };
  let today = new Date();
  const EV = MW.EVENTS.map((e, id) => ({ ...e, id, a: day(e.from), b: day(e.to || e.from) })).sort((x, y) => x.a - y.a);
  const when = (e) => +e.a === +e.b ? F.wdm(e.a) : e.a.getMonth() === e.b.getMonth() ? `${F.dm(e.a)} ~ ${e.b.getDate()}일` : `${F.dm(e.a)} ~ ${F.dm(e.b)}`;
  const away = (e) => { const n = gap(today, e.a); return n > 0 ? `D-${n}` : n === 0 ? 'D-DAY' : '진행 중'; };
  const steps = (e) => (e.steps || []).map((s) => ({ ok: s.startsWith('x '), text: s.replace(/^x /, '') }));

  /* ---------- icons ---------- */
  const IC = { all: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', launch: 'M20.5 3.5L3.5 10.5l7 2.5 2.5 7zM20.5 3.5l-10 9.5', live: 'M12 4l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.8l5.4-.8z', shoot: 'M4 8h3.5l1.8-2.5h5.4L16.5 8H20v11H4zM8.7 13a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0-6.6 0', team: 'M3.5 8h17v11h-17zM8.5 8V5.5h7V8M3.5 13h17', L: 'M15 5l-7 7 7 7', R: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.5 4.5L19 7', theme: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z' };
  const icon = (n, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${n === 'check' ? 3 : 1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
  const ticks = (n, r1, r2, cls) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return `<line style="--i:${i}" class="${cls(i)}" x1="${200 + r1 * c}" y1="${200 + r1 * s}" x2="${200 + r2 * c}" y2="${200 + r2 * s}"/>`; }).join('');

  /* ---------- dashboard ---------- */
  let type = 'all', year = 0;
  const shown = () => EV.filter((e) => type === 'all' || e.type === type);
  const ahead = () => shown().filter((e) => gap(today, e.b) >= 0);

  function drawTypes() {
    const n = (k) => EV.filter((e) => (k === 'all' || e.type === k) && gap(today, e.b) >= 0).length;
    $('types').innerHTML = [['all', '전체 일정'], ...Object.entries(MW.TYPES).map(([k, v]) => [k, v.name])]
      .map(([k, name]) => `<button type="button" data-type="${k}" class="t-${k}" aria-pressed="${k === type}"><i>${icon(k, 17)}</i><span>${name}</span><b title="남은 일정">${n(k)}</b></button>`).join('');
  }

  function drawNext() {
    const e = ahead()[0], el = $('next');
    if (!e) { el.innerHTML = '<p class="none">아직 등록된 일정이 없어요.</p>'; return; }
    const n = Math.max(0, gap(today, e.a)), st = steps(e), ok = st.filter((s) => s.ok).length, todo = st.find((s) => !s.ok);
    el.className = `card next t-${e.type}`;
    el.innerHTML = `<div class="dial"><svg viewBox="0 0 400 400" aria-hidden="true">${ticks(30, 154, 178, (i) => i < (n || 30) ? 'lit' : '')}</svg><div class="knob"><b>${n ? 'D-' + n : e.a < today && gap(today, e.a) < 0 ? '진행 중' : 'D-DAY'}</b><span>${n ? n + '일 남음' : '오늘'}</span></div></div>
      <div class="nx"><p class="kind"><span class="dot"></span>${MW.TYPES[e.type].name} · ${esc(e.client)}</p><h2>${esc(e.title)}</h2>
      <p class="meta"><b>${when(e)}</b> ${esc(e.time)}<br>${esc(e.place)} · 담당 ${esc(e.lead)}</p>
      ${st.length ? `<div class="ready"><p><span>준비 ${st.length}개 중 ${ok}개 완료</span><span>${todo ? '다음 할 일: ' + esc(todo.text) : '준비 끝'}</span></p><div class="groove"><i style="width:${ok / st.length * 100}%"></i></div></div>` : ''}
      <button class="pill" type="button" data-ev="${e.id}">자세히 보기</button></div>`;
  }

  function drawSoon() {
    const list = ahead().slice(1, 6);
    $('soon').innerHTML = '<h2>다가오는 일정</h2>' + (list.length ? `<ul>${list.map((e) => `<li><button class="row t-${e.type}" type="button" data-ev="${e.id}"><span class="date"><b>${e.a.getDate()}</b><span>${F.mon(e.a)}</span></span><span><strong>${esc(e.title)}</strong><small><span class="dot"></span>${MW.TYPES[e.type].name} · ${esc(e.place)}</small></span><em>${away(e)}</em></button></li>`).join('')}</ul>` : '<p class="none">이후 일정이 없어요.</p>');
  }

  function drawMini() {
    const e = ahead()[0], m = e && e.a > today ? e.a : today, y = m.getFullYear(), mo = m.getMonth(), lead = new Date(y, mo, 1).getDay();
    let h = WD.map((d) => `<span class="wd">${d}</span>`).join('') + '<span></span>'.repeat(lead);
    for (let d = 1; d <= new Date(y, mo + 1, 0).getDate(); d++) {
      const t = new Date(y, mo, d), hit = shown().find((x) => x.a <= t && x.b >= t), now = gap(today, t);
      h += hit ? `<button type="button" class="ev t-${hit.type}${now === 0 ? ' now' : ''}" data-ev="${hit.id}" aria-label="${F.dm(t)}, ${esc(hit.title)}">${d}</button>` : `<span class="${now === 0 ? 'now' : now < 0 ? 'past' : ''}">${d}</span>`;
    }
    $('mini').innerHTML = `<h2>${F.my(m)}</h2><div class="cal">${h}</div>`;
  }

  const ruler = document.createElement('canvas').getContext('2d');
  function drawYear() {
    const years = EV.map((e) => e.a.getFullYear()), lo = Math.min(...years), hi = Math.max(...years);
    if (!year) year = (EV.find((e) => gap(today, e.b) >= 0) || EV[EV.length - 1]).a.getFullYear();
    const start = new Date(year, 0, 1), days = gap(start, new Date(year + 1, 0, 1)), all = EV.filter((e) => e.a.getFullYear() === year), list = all.filter((e) => type === 'all' || e.type === type);
    const left = list.filter((e) => gap(today, e.b) >= 0).length, lanes = Object.keys(MW.TYPES);
    const months = Array.from({ length: 12 }, (_, m) => new Date(year, m, 1));
    const old = $('year').querySelector('.scroll'), keep = old && +old.dataset.year === year ? old.scrollLeft : null;
    $('year').innerHTML = `<div class="yh"><h2>${year}년</h2><p>${!list.length ? '일정 없음' : left === list.length ? `예정된 일정 ${left}개` : left ? `일정 ${list.length}개 중 ${left}개 남음` : `일정 ${list.length}개 모두 완료`}</p>
      <button class="ib" type="button" data-year="-1" aria-label="이전 해" ${year <= lo ? 'disabled' : ''}>${icon('L')}</button><button class="ib" type="button" data-year="1" aria-label="다음 해" ${year >= hi ? 'disabled' : ''}>${icon('R')}</button></div>
      <div class="scroll" data-year="${year}"><div class="tl" style="--lanes:${lanes.length};--months:${months.map((m) => gap(m, new Date(year, m.getMonth() + 1, 1)) + 'fr').join(' ')}">
      <div class="months">${months.map((m) => `<span class="${m.getMonth() === today.getMonth() && year === today.getFullYear() ? 'on' : ''}">${F.mon(m)}</span>`).join('')}</div>
      ${lanes.map((k) => `<div class="lane t-${k}${type === 'all' || type === k ? '' : ' off'}"><p><span class="dot"></span>${MW.TYPES[k].name}</p><div class="track" data-lane="${k}"></div></div>`).join('')}
      <div class="seams">${'<i></i>'.repeat(12)}</div></div></div>`;
    const tl = $('year').querySelector('.tl'), box = $('year').querySelector('.scroll');
    ruler.font = `700 13px ${getComputedStyle(document.body).fontFamily}`;
    // each lane packs its events into two rows; a name shows only where it has clear space
    tl.querySelectorAll('.track').forEach((tr) => {
      const W = tr.clientWidth, px = W / days, ends = [-9, -9], evs = all.filter((e) => e.type === tr.dataset.lane);
      const pos = evs.map((e) => ({ e, x: gap(start, e.a) * px + 1, w: Math.max(12, Math.min((gap(e.a, e.b) + 1) * px - 2, W - gap(start, e.a) * px - 2)), t: ruler.measureText(e.title).width + 14 }));
      tr.innerHTML = pos.map((p) => {
        const fits = p.x + p.w + p.t < W, room = (r) => p.x > ends[r] + 8;
        let r = [0, 1].find(room), flip = false, name = fits;
        if (!fits) { const back = [0, 1].find((q) => p.x - p.t > ends[q] + 8); if (back !== undefined) { r = back; flip = name = true; } }
        if (r === undefined) { r = ends[0] <= ends[1] ? 0 : 1; }
        ends[r] = p.x + p.w + (name && !flip ? p.t : 0);
        const past = gap(today, p.e.b) < 0;
        return `<button type="button" class="ev-b t-${p.e.type}${past ? ' past' : ''}${flip ? ' flip' : ''}" data-ev="${p.e.id}" data-tip aria-label="${esc(p.e.title)}, ${when(p.e)}" style="--w:${p.w.toFixed(1)}px;--x:${(p.x / W).toFixed(3)};${flip ? `right:${(W - p.x - p.w).toFixed(1)}px` : `left:${p.x.toFixed(1)}px`};top:calc(${r ? 72 : 28}% - 12px)"><i></i>${name ? `<span>${esc(p.e.title)}</span>` : ''}</button>`;
      }).join('');
    });
    const tr = tl.querySelector('.track');
    if (year === today.getFullYear()) { const n = document.createElement('div'); const at = (gap(start, today) + .5) / days; n.className = 'now' + (at > .97 ? ' end' : at < .03 ? ' start' : ''); n.style.left = tr.offsetLeft + at * tr.clientWidth - 1.25 + 'px'; tl.append(n); }
    const first = list.find((e) => gap(today, e.b) >= 0);
    box.scrollLeft = keep !== null ? keep : first ? Math.max(0, gap(start, first.a) / days * tr.clientWidth - 60) : 0;
  }

  function greet() {
    const h = today.getHours(), user = store(sessionStorage, 'mw-user') || '', name = user.includes('@') ? user.split('@')[0] : '';
    $('hello').textContent = `${name ? name + '님, ' : ''}${h < 5 ? '늦게까지 고생 많으세요' : h < 12 ? '좋은 아침이에요' : h < 18 ? '좋은 오후예요' : '좋은 저녁이에요'}`;
    $('today').textContent = F.full(today);
  }
  function draw() { today = new Date(); greet(); drawTypes(); drawNext(); drawSoon(); drawMini(); drawYear(); }

  function open(id) {
    const e = EV.find((x) => x.id === id), st = steps(e), d = $('detail');
    d.className = `detail t-${e.type}`;
    d.innerHTML = `<header><p class="kind"><span class="dot"></span>${MW.TYPES[e.type].name}</p><button class="ib" type="button" data-close aria-label="닫기">${icon('x')}</button></header>
      <h2 id="d-title">${esc(e.title)}</h2>
      <dl>${[['날짜', when(e)], ['시작', e.time], ['장소', e.place], ['고객사', e.client], ['담당', e.lead], ['상태', gap(today, e.b) < 0 ? '완료' : away(e)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${st.length ? `<h3>준비 ${st.length}개 중 ${st.filter((s) => s.ok).length}개 완료</h3><ul class="steps">${st.map((s) => `<li class="${s.ok ? 'ok' : ''}"><i>${s.ok ? icon('check', 14) : ''}</i>${esc(s.text)}<span hidden>${s.ok ? '완료' : '할 일'}</span></li>`).join('')}</ul>` : gap(today, e.b) >= 0 ? '<h3>준비 목록이 아직 없어요</h3>' : ''}`;
    d.showModal();
  }

  /* one listener for the whole board */
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ev],[data-type],[data-year],[data-close]');
    if (ev.target === $('detail') || (b && 'close' in b.dataset)) return $('detail').close();
    if (!b || b.classList.contains('scroll')) return;
    $('tip').hidden = true;
    if (b.dataset.ev) open(+b.dataset.ev);
    else if (b.dataset.type) { type = b.dataset.type; $('app').classList.remove('rise'); draw(); $('types').querySelector(`[data-type=${type}]`).focus({ preventScroll: true }); }
    else if (b.dataset.year) { year += +b.dataset.year; $('app').classList.remove('rise'); drawYear(); }
  });
  const tip = (ev) => {
    const b = ev.target.closest && ev.target.closest('[data-tip]'), t = $('tip');
    if (!b) { t.hidden = true; return; }
    const e = EV.find((x) => x.id === +b.dataset.ev), r = b.querySelector('i').getBoundingClientRect();
    t.innerHTML = `<strong>${esc(e.title)}</strong><span>${when(e)}<br>${esc(e.place)} · ${esc(e.client)}</span>`; t.hidden = false;
    const w = t.offsetWidth, h = t.offsetHeight;
    t.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px'; t.style.top = (r.top - h - 12 < 8 ? r.bottom + 12 : r.top - h - 12) + 'px';
  };
  document.addEventListener('pointerover', tip); document.addEventListener('focusin', tip);
  let rz = 0, lastW = innerWidth; addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(() => { if (!$('app').hidden) drawYear(); }, 120); });
  setInterval(() => { if (!$('app').hidden && !MW.intro.playing && gap(today, new Date())) draw(); }, 6e4);

  $('theme').innerHTML = icon('theme');
  $('theme').onclick = () => { const v = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = v; store(localStorage, 'mw-theme', v); };

  /* ---------- sign-in ---------- */
  $('brand').innerHTML = MW.logo.full(); $('lock').innerHTML = MW.logo.full(); $('loginword').innerHTML = MW.logo.full();
  $('float').innerHTML = MW.logo.shape('shade') + MW.logo.mark('still');
  const flat = !MW.intro.init($('fx')); root.classList.toggle('no3d', flat);
  const dish = $('dish').querySelector('.ticks');
  dish.innerHTML = ticks(72, 184, 172, () => '');
  function showLogin() {
    $('app').hidden = true; $('login').hidden = false; $('login').classList.remove('out'); $('signin').reset();
    if (!flat && !calm.matches) MW.intro.rest($('float')); else root.classList.add('no3d');
  }
  const showBoard = () => { $('login').hidden = true; $('app').hidden = false; draw(); };

  function opening(from, origin) {
    const app = $('app');
    if (calm.matches) { showBoard(); app.className = 'app'; return; }
    $('skip').hidden = false; $('skip').classList.remove('day'); $('skip').focus({ preventScroll: true });
    MW.intro.play({
      from, origin, lock: $('lock'), home: () => $('brand').firstChild.getBoundingClientRect(),
      covered() { showBoard(); scrollTo(0, 0); app.className = 'app pre'; },
      day() { $('skip').classList.add('day'); },
      board() { app.className = 'app pre rise'; void app.offsetWidth; $('skip').hidden = true; },
      done() { app.classList.remove('pre'); setTimeout(() => app.classList.remove('rise'), 2600); }
    });
  }
  $('signin').addEventListener('submit', (e) => {
    e.preventDefault();
    store(sessionStorage, 'mw-user', $('email').value.trim() || 'guest'); $('pass').value = '';   // test build: nothing is checked, the password is never stored
    document.activeElement.blur();
    const from = MW.intro.markBox($('float')), app = $('app'), login = $('login');
    if (calm.matches) { MW.intro.stop(); showBoard(); app.className = 'app'; return; }
    login.classList.add('out'); app.hidden = false; app.className = 'app pre rise quick'; draw(); scrollTo(0, 0);
    MW.intro.quick({ from, lock: $('lock'), home: () => $('brand').firstChild.getBoundingClientRect(),
      done() { login.hidden = true; app.classList.remove('pre'); setTimeout(() => app.classList.remove('rise', 'quick'), 1200); } });
  });
  $('skip').onclick = () => MW.intro.skip();
  addEventListener('keydown', (e) => { if (MW.intro.playing && e.key === 'Escape') MW.intro.skip(); });
  $('brand').onclick = () => { if (MW.intro.playing) return; const r = $('brand').firstChild.getBoundingClientRect(), k = r.width / 1000; const c = [r.left + 94.3 * k, r.top + 99.9 * k]; opening({ c, s: 100 * k }, c); };
  $('signout').onclick = () => { store(sessionStorage, 'mw-user', null); type = 'all'; year = 0; showLogin(); };

  if (store(sessionStorage, 'mw-user')) showBoard(); else showLogin();
  if (document.fonts) document.fonts.ready.then(() => { if (!$('app').hidden) drawYear(); });
})();
