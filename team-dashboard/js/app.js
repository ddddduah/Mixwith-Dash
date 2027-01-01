{
  const $ = (i) => document.getElementById(i),
    esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const STATUS = ['시작전', '진행중', '완료', '확인필요'],
    STAGES = ['제안', '준비', '운영', '랩업'],
    KINDS = ['제안서', '운영', '랩업', '기타'];
  const TOY = {
    stage: '무대',
    podium: '세미나 연단',
    mail: '편지 봉투',
    gift: '선물 상자',
    clip: '체크리스트',
    book: '책자',
    chart: '보고서 차트',
    cup: '커피',
  };
  const mem = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem('team-' + k);
      localStorage.setItem('team-' + k, v);
    } catch (e) {}
    return null;
  };
  const TITLE = document.title,
    CL = self.claude && self.claude.use ? self.claude : null,
    local = !CL && !!(self.TeamStore || {}).local;
  let W = [],
    P = [],
    K = [],
    N = [],
    M = [],
    A = [],
    O = [],
    Q = [],
    own = {},
    uid = null,
    user = null,
    acct = {},
    db = null,
    got = {},
    sel = mem('sel') || '',
    view = mem('view') === 'due' ? 'due' : 'who',
    editing = null;
  const pad = (n) => String(n).padStart(2, '0'),
    iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
    day = (s) => {
      const [a, b, c] = String(s).split('-').map(Number);
      return new Date(a, b - 1, c);
    };
  const valid = (s) => /^\d{4}-\d\d-\d\d$/.test(s || ''),
    diff = (s) => Math.round((day(s) - day(iso(new Date()))) / 864e5),
    wd = (d) => '일월화수목금토'[d.getDay()];
  const when = (s) => {
    const d = day(s),
      y = d.getFullYear();
    return (
      (y === new Date().getFullYear() || Math.abs(diff(s)) < 200 ? '' : y + '년 ') +
      (d.getMonth() + 1) +
      '월 ' +
      d.getDate() +
      '일 ' +
      wd(d)
    );
  };
  const dueText = (s) => {
    if (!valid(s)) return '날짜 없음';
    const n = diff(s);
    return n < 0
      ? -n + '일 지남'
      : n === 0
        ? '오늘'
        : n === 1
          ? '내일'
          : n < 200
            ? day(s).getMonth() + 1 + '/' + day(s).getDate() + ' ' + wd(day(s))
            : when(s);
  };
  const proj = (id) => P.find((p) => p.id === id),
    tile = (t) => `<span class="tile"><img src="${Toys.thumbs[t] || Toys.thumbs.cup}" alt=""></span>`;
  const crew = () => [...W].sort((a, b) => (a.at || 0) - (b.at || 0)),
    keyOf = (p) => p.key || p.id,
    pers = (k) => W.find((p) => keyOf(p) === k),
    nameOf = (k) => (pers(k) || {}).name || '';
  const face = (k) => {
    const p = pers(k);
    return `<span class="who w${p ? (p.tone || 0) % 6 : 'x'}" title="${esc(p ? p.name : '담당 미정')}">${esc(p ? [...p.name][0] : '?')}</span>`;
  };
  const byDue = (a, b) =>
    (valid(a.due) ? a.due : '9') < (valid(b.due) ? b.due : '9')
      ? -1
      : (valid(a.due) ? a.due : '9') > (valid(b.due) ? b.due : '9')
        ? 1
        : (a.at || 0) - (b.at || 0);
  const opts = (a, v) =>
    a
      .map((x) => (Array.isArray(x) ? x : [x, x]))
      .map(([k, l]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(l)}</option>`)
      .join('');

  const LOCK =
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="7" width="10" height="7" rx="2" fill="currentColor"/></svg>',
    OPEN = LOCK.replace('M5 7V5a3 3 0 0 1 6 0v2', 'M5 7V4.6a3 3 0 0 1 5.8-1');
  const member = (i) => M.find((m) => m.id === i),
    whoOf = (i) => (member(i) || {}).who || '',
    me = () => {
      const k = uid ? whoOf(uid) : mem('me') || '';
      return pers(k) ? k : '';
    },
    nim = (k) => {
      const n = nameOf(k) || '팀원';
      return n.endsWith('님') ? n : n + '님';
    };
  /* 저장: 문서마다 한 번에 하나씩 */
  const line = {};
  const write = (path, data, msg, undo) => {
    if (!db) {
      toast('저장소에 연결되지 않아 저장할 수 없어요');
      return Promise.resolve(false);
    }
    const run = () => {
      const r = db.doc(path);
      return data ? r.set(data) : r.delete();
    };
    const p = (line[path] || Promise.resolve()).then(run).catch((e) => {
      if (e && e.code === 'unavailable') return new Promise((r) => setTimeout(r, 600 + Math.random() * 600)).then(run);
      throw e;
    });
    line[path] = p.catch(() => {});
    if (msg) toast(msg, undo);
    return p.then(
      () => true,
      (e) => {
        toast(
          e && e.code === 'quota_exceeded'
            ? '저장 공간이 가득 찼어요. 오래된 일을 지워 주세요'
            : '저장하지 못했어요. 이 대시보드의 편집 권한을 확인해 주세요',
        );
        return false;
      },
    );
  };
  const bare = (o) => {
      const { id, ...r } = o;
      return r;
    },
    newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  let tt;
  const toast = (m, undo) => {
    const b = $('toast');
    b.firstElementChild.textContent = m;
    b.lastElementChild.hidden = !undo;
    b.lastElementChild.onclick = () => {
      b.classList.remove('on');
      undo && undo();
    };
    b.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => b.classList.remove('on'), undo ? 7000 : 4500);
  };
  const setStatus = (t, s) => {
    const old = bare(t),
      n = { ...old, status: s };
    if (s === '완료') {
      n.doneAt = Date.now();
      n.was = t.status;
    } else delete n.doneAt;
    write(
      'tasks/' + t.id,
      n,
      s === '완료' ? '끝냈어요, 수고했어요' : s === '확인필요' ? '확인 필요에 올렸어요' : '‘' + s + '’으로 바꿨어요',
      () => write('tasks/' + t.id, old),
    );
    if (s === '완료') {
      if (proj(t.project)) {
        sel = t.project;
        hero();
      }
      Toys.cheer();
    }
  };

  /* 상세 메모
   원문은 쓴 사람의 비공개 공간(data/users/<내 id>)에만 저장한다.
   열람을 허용하면 요청한 사람의 공개키로 암호화한 사본을 opens에 두고, 그 사람의 개인키로만 푼다. */
  const mine = (k) => 'data/users/' + uid + '/' + k,
    note = (t) => (own['m-' + t] || {}).text || '',
    C = self.crypto && crypto.subtle,
    EC = { name: 'ECDH', namedCurve: 'P-256' },
    AES = { name: 'AES-GCM', length: 256 };
  const b64 = (b) => btoa(Array.from(new Uint8Array(b), (c) => String.fromCharCode(c)).join('')),
    un64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0)),
    utf = (x) => new TextEncoder().encode(x);
  const pubOf = (j) => JSON.stringify({ kty: j.kty, crv: j.crv, x: j.x, y: j.y }),
    oid = (t, by, to) => t + '~' + by + '~' + to;
  async function seal(text, pub, id) {
    const e = await C.generateKey(EC, true, ['deriveKey']),
      k = await C.deriveKey(
        { name: 'ECDH', public: await C.importKey('jwk', JSON.parse(pub), EC, false, []) },
        e.privateKey,
        AES,
        false,
        ['encrypt'],
      ),
      iv = crypto.getRandomValues(new Uint8Array(12));
    return {
      epk: pubOf(await C.exportKey('jwk', e.publicKey)),
      iv: b64(iv),
      ct: b64(await C.encrypt({ name: 'AES-GCM', iv, additionalData: utf(id) }, k, utf(text))),
    };
  }
  async function unseal(o) {
    const k = await C.deriveKey(
      { name: 'ECDH', public: await C.importKey('jwk', JSON.parse(o.epk), EC, false, []) },
      await C.importKey('jwk', JSON.parse(own.key.priv), EC, false, ['deriveKey']),
      AES,
      false,
      ['decrypt'],
    );
    return new TextDecoder().decode(
      await C.decrypt({ name: 'AES-GCM', iv: un64(o.iv), additionalData: utf(o.id) }, k, un64(o.ct)),
    );
  }
  const plain = {};
  const reveal = (o) => {
    const c = o.id + o.at;
    if (c in plain) return plain[c];
    if (!own.key || !C) return null;
    plain[c] = null;
    unseal(o)
      .then(
        (x) => (plain[c] = x),
        () => (plain[c] = false),
      )
      .then(() => memoUI());
    return null;
  };
  let making = false;
  async function ensureKey() {
    const m = member(uid);
    if (local || !m || !got.own || !C || making) return;
    if (own.key && m.pub === own.key.pub) return;
    making = true;
    try {
      const r = db.doc(mine('key'));
      let k = own.key;
      if (!k) {
        const s = await r.get();
        if (s.exists) k = s.data();
        else {
          const g = await C.generateKey(EC, true, ['deriveKey']);
          k = {
            priv: JSON.stringify(await C.exportKey('jwk', g.privateKey)),
            pub: pubOf(await C.exportKey('jwk', g.publicKey)),
          };
          await r.set(k);
        }
      }
      if (m.pub !== k.pub) await db.doc('members/' + uid).set({ who: m.who, pub: k.pub });
    } catch (e) {
    } finally {
      making = false;
    }
  }
  async function saveNote(t, text) {
    text = text.trim();
    if (text === note(t)) return true;
    const mk = 'marks/' + t + '~' + uid,
      to = Q.filter((o) => o.task === t && o.by === uid);
    if (!text) {
      if (!(await write(mine('m-' + t), null))) return false;
      await write(mk, null);
      for (const o of to) await write('opens/' + o.id, null);
      return true;
    }
    if (!(await write(mine('m-' + t), { text, at: Date.now() }))) return false;
    if (!A.some((x) => x.task === t && x.by === uid)) await write(mk, { task: t, by: uid });
    for (const o of to) {
      const m = member(o.to);
      if (m && m.pub)
        await write('opens/' + o.id, {
          task: t,
          by: uid,
          to: o.to,
          at: Date.now(),
          ...(await seal(text, m.pub, o.id)),
        });
    }
    return true;
  }
  async function allow(a) {
    const m = member(a.from),
      x = note(a.task),
      id = oid(a.task, uid, a.from),
      nm = nim(whoOf(a.from));
    if (!x) {
      toast('메모가 비어 있어서 열어 줄 내용이 없어요');
      return;
    }
    if (!C || !m || !m.pub) {
      toast(nm + '이 대시보드를 한 번 더 열어야 허용할 수 있어요');
      return;
    }
    if (
      await write('opens/' + id, { task: a.task, by: uid, to: a.from, at: Date.now(), ...(await seal(x, m.pub, id)) })
    ) {
      await write('asks/' + a.id, null);
      toast(nm + '에게 메모를 열어 줬어요', () => {
        write('opens/' + id, null);
        write('asks/' + a.id, bare(a));
      });
    }
  }
  const ask = (t, to) => {
    if (!me()) return join();
    write(
      'asks/' + oid(t, uid, to),
      { task: t, from: uid, to, at: Date.now(), state: 'wait' },
      nim(whoOf(to)) + '에게 열람을 요청했어요',
    );
  };
  const seen = (o) => (mem('seen-' + uid) || '').includes(o.id),
    look = (o) => {
      if (!seen(o)) mem('seen-' + uid, ((mem('seen-' + uid) || '') + ' ' + o.id).slice(-6000));
    };
  function memoUI() {
    if (!editing || editing.k !== 'T') {
      return;
    }
    const t = editing.id,
      T = $('t-note'),
      ready = !!(uid && me() && got.own);
    if (ready && T.dataset.fresh === '1') {
      T.value = note(t);
      T.dataset.fresh = '0';
    }
    T.disabled = !ready;
    document.querySelector('[for=t-note]').innerHTML = LOCK + '내 상세 메모';
    $('noteSub').textContent = !uid
      ? got.who
        ? '이 계정으로는 비공개 메모를 쓸 수 없어요.'
        : '불러오는 중이에요.'
      : !me()
        ? '오른쪽 위에서 이름을 정하면 쓸 수 있어요.'
        : local
          ? '이 브라우저에만 저장돼요.'
          : '나만 볼 수 있어요. 다른 팀원은 내가 허용해야 볼 수 있어요.';
    swapIn(
      $('others'),
      t
        ? A.filter((a) => a.task === t && a.by !== uid && member(a.by))
            .map((a) => {
              const w = nim(whoOf(a.by)),
                o = Q.find((o) => o.task === t && o.by === a.by && o.to === uid),
                q = O.find((q) => q.task === t && q.from === uid && q.to === a.by);
              let h;
              if (o) {
                const x = reveal(o);
                if (x) look(o);
                h =
                  x === false
                    ? `<p class="muted">메모를 열지 못했어요. 다시 요청해 주세요.</p><button type="button" class="btn go" data-ask="${esc(a.by)}">다시 요청하기</button>`
                    : `<blockquote>${x === null ? '여는 중이에요' : esc(x)}</blockquote><p class="muted">나에게만 열린 메모예요.</p>`;
              } else if (q && q.state === 'wait')
                h = `<p class="muted">열람을 요청했어요. ${esc(w)}이 허용하면 여기에 열려요.</p><button type="button" class="btn" data-unask="${esc(q.id)}">요청 취소</button>`;
              else
                h = `<p class="muted">${q ? '이번 요청은 거절됐어요.' : '요청을 허용받으면 볼 수 있어요.'}</p><button type="button" class="btn go" data-ask="${esc(a.by)}">${q ? '다시 요청하기' : '열람 요청하기'}</button>`;
              return `<div class="memo"><h3 class="lkh">${o ? OPEN : LOCK}${esc(w)}의 상세 메모</h3>${h}</div>`;
            })
            .join('')
        : '',
    );
    swapIn(
      $('shared'),
      t
        ? Q.filter((o) => o.task === t && o.by === uid)
            .map(
              (o) =>
                `<div><span>${esc(nim(whoOf(o.to)))}에게 열려 있어요</span><button type="button" class="btn" data-shut="${esc(o.id)}">열람 끊기</button></div>`,
            )
            .join('')
        : '',
    );
  }
  function inbox() {
    const ti = (i) => (K.find((t) => t.id === i) || {}).title,
      L = uid ? O.filter((a) => a.to === uid && a.state === 'wait' && ti(a.task) && note(a.task)) : [],
      G = uid ? Q.filter((o) => o.to === uid && !seen(o) && ti(o.task)) : [];
    swapIn(
      $('inbox'),
      (uid && got.members && W.length && !me()
        ? '<li><p><strong>이름을 정해 주세요.</strong> 그래야 메모를 쓰고 열람을 요청할 수 있어요.</p><button class="btn go" data-join="1">이름 정하기</button></li>'
        : '') +
        L.map(
          (a) =>
            `<li>${face(whoOf(a.from))}<p><strong>${esc(nim(whoOf(a.from)))}</strong>이 ‘${esc(ti(a.task))}’ 상세 메모를 보고 싶어 해요.${acct[a.from] ? ` <span class="muted">계정 이름 ${esc(acct[a.from])}</span>` : ''}</p><button class="btn" data-no="${esc(a.id)}">거절</button><button class="btn go" data-yes="${esc(a.id)}">허용하기</button></li>`,
        ).join('') +
        G.map(
          (o) =>
            `<li>${face(whoOf(o.by))}<p><strong>${esc(nim(whoOf(o.by)))}</strong>이 ‘${esc(ti(o.task))}’ 상세 메모를 열어 줬어요.</p><button class="btn go" data-t="${esc(o.task)}">메모 보기</button></li>`,
        ).join(''),
    );
    document.title = (L.length ? '(' + L.length + ') ' : '') + TITLE;
    const b = $('meBtn'),
      w = me();
    b.hidden = !db || !got.who;
    swapIn(b, w ? face(w) + esc(nameOf(w)) : got.people && !W.length ? '팀원 추가' : '이름 정하기');
  }
  function join() {
    $('names').innerHTML = crew()
      .map(keyOf)
      .map((w) => {
        const o = M.find((m) => m.who === w && m.id !== uid);
        return `<button data-name="${esc(w)}" aria-pressed="${me() === w}"${o ? ' disabled' : ''}>${face(w)}${esc(nameOf(w))}${o ? `<small>${esc(acct[o.id] || '다른 팀원')} 사용 중</small>` : ''}</button>`;
      })
      .join('');
    if (!$('dJ').open) $('dJ').showModal();
  }
  const badge = (t) => {
    const a = A.filter((a) => a.task === t.id);
    if (note(t.id)) return `<span class="lk" title="나만 볼 수 있는 메모">${LOCK}내 메모</span>`;
    const x = a.find((a) => a.by !== uid && member(a.by));
    if (!x) return '';
    const o = Q.some((o) => o.task === t.id && o.by === x.by && o.to === uid);
    return `<span class="lk" title="${o ? '나에게 열린 메모' : '요청하면 볼 수 있는 메모'}">${o ? OPEN + '열린 메모' : LOCK + '잠긴 메모'}</span>`;
  };

  /* 그리기 */
  const order = () =>
    [...P].sort((a, b) => {
      const r = (p) => (p.stage === '끝' ? 3 : valid(p.date) && diff(p.date) >= 0 ? 0 : p.stage === '랩업' ? 2 : 1);
      return r(a) - r(b) || (a.date || '9').localeCompare(b.date || '9') || (a.at || 0) - (b.at || 0);
    });
  const dday = (p) =>
    p.stage === '끝'
      ? '끝났어요'
      : p.stage === '랩업'
        ? '랩업 중'
        : valid(p.date)
          ? ((n) => (n > 0 ? 'D-' + n : n === 0 ? '오늘' : 'D+' + -n))(diff(p.date))
          : '날짜 미정';
  function hero() {
    const L = order();
    let p = proj(sel) || L[0];
    if (!p) {
      $('head').textContent = got.projects ? '첫 프로젝트를 추가해 주세요' : '불러오는 중이에요';
      $('facts').textContent = $('memo').textContent = '';
      $('steps').innerHTML = '';
      $('acts').hidden = true;
      Toys.show('cup');
    } else {
      sel = p.id;
      const n = valid(p.date) ? diff(p.date) : null;
      $('head').textContent =
        p.stage === '끝'
          ? p.name + ', 잘 끝났어요'
          : p.stage === '랩업'
            ? p.name + ' 랩업을 마무리하고 있어요'
            : n === null
              ? p.name + ' 날짜를 정해 주세요'
              : n > 0
                ? p.name + '까지 ' + n + '일 남았어요'
                : n === 0
                  ? '오늘은 ' + p.name + ' 날이에요'
                  : p.name + ', 이제 랩업할 차례예요';
      $('facts').innerHTML = [valid(p.date) && when(p.date), p.place, p.client]
        .filter(Boolean)
        .map((x) => `<span>${esc(x)}</span>`)
        .join('');
      $('memo').textContent = p.memo || '';
      const at = p.stage === '끝' ? 9 : STAGES.indexOf(p.stage);
      $('steps').innerHTML = STAGES.map(
        (s, i) =>
          `<button data-stage="${s}"${i === at ? ' aria-current="step"' : i < at ? ' class="past"' : ''}>${s}</button>`,
      ).join('');
      const left = K.filter((t) => t.project === p.id && t.status !== '완료' && t.status !== '확인필요').length;
      $('acts').hidden = false;
      $('only').textContent = left ? '남은 할 일 ' + left + '개 보기' : '할 일 추가하기';
      $('only').dataset.n = left;
      Toys.show(p.toy);
    }
    const h =
      L.map(
        (p) =>
          `<button data-p="${esc(p.id)}" aria-pressed="${p.id === sel}">${tile(p.toy)}<span><strong>${esc(p.short || p.name)}</strong><small>${dday(p)}</small></span></button>`,
      ).join('') + (got.projects ? '<button class="add" id="addP">새 프로젝트</button>' : '');
    if ($('shelf')._h !== h) {
      $('shelf').innerHTML = $('shelf')._h = h;
    }
  }
  const meta = (t, o = {}) =>
    `<div class="meta">${o.st ? `<select class="st${t.status === '진행중' ? ' ing' : ''}" data-st="${esc(t.id)}" id="st-${esc(t.id)}" aria-label="상태">${opts(STATUS, t.status)}</select>` : ''}${o.who ? `<span>${esc(nameOf(t.who) || '담당 미정')}</span>` : ''}${o.due === false ? '' : `<span class="${valid(t.due) && diff(t.due) < 0 && t.status !== '확인필요' ? 'late' : ''}">${dueText(t.due)}</span>`}<span>${esc((proj(t.project) || {}).short || (proj(t.project) || {}).name || '프로젝트 없음')}</span>${badge(t)}</div>`;
  const row = (t, who) =>
    `<li class="task"><button class="chk" data-chk="${esc(t.id)}" id="ck-${esc(t.id)}" aria-label="${esc(t.title)} 끝내기"><i></i></button><button class="name" data-t="${esc(t.id)}" id="nm-${esc(t.id)}">${esc(t.title)}</button>${meta(t, { st: 1, who })}</li>`;
  function board() {
    const f = $('pf').value,
      q = $('q').value.trim().toLowerCase(),
      open = K.filter((t) => t.status !== '완료' && t.status !== '확인필요'),
      L = open
        .filter(
          (t) =>
            (!f || (f === '-' ? !proj(t.project) : t.project === f)) &&
            (!q || (t.title + ' ' + (t.brief || '') + ' ' + note(t.id)).toLowerCase().includes(q)),
        )
        .sort(byDue);
    const late = open.filter((t) => valid(t.due) && diff(t.due) < 0).length,
      soon = open.filter((t) => valid(t.due) && diff(t.due) >= 0 && diff(t.due) <= 7).length;
    $('tHead').textContent = !got.tasks
      ? '할 일'
      : soon
        ? '일주일 안에 마감할 일이 ' + soon + '개예요'
        : '일주일 안에 마감할 일은 없어요';
    $('tSub').textContent = got.tasks
      ? '진행 중인 일은 모두 ' + open.length + '개' + (late ? ', 마감이 지난 일은 ' + late + '개예요.' : '예요.')
      : '';
    document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
    let h = '';
    if (view === 'who') {
      const G = !got.people
        ? []
        : [
            ...crew()
              .map(keyOf)
              .map((w) => [w, L.filter((t) => t.who === w)]),
            ['', L.filter((t) => !pers(t.who))],
          ].filter(([w, a]) => w || a.length);
      h =
        (got.people && !W.length
          ? `<div class="col all"><div class="empty">${tile('cup')}<p>팀원을 추가하면 사람별로 할 일이 모여요</p><button class="btn go" data-crew="1">팀원 추가</button></div></div>`
          : '') +
        G.map(
          ([w, a]) =>
            `<div class="col${a.length > 5 ? ' wide' : ''}"><header>${face(w)}<h3>${esc(nameOf(w) || '담당 미정')}</h3><span>${a.length}개</span></header>${a.length ? `<ul>${a.map((t) => row(t)).join('')}</ul>` : `<div class="empty">${tile('cup')}<p>${f || q ? '조건에 맞는 일이 없어요' : '아직 올린 일이 없어요'}</p>${f || q ? '' : `<button class="btn" data-for="${esc(w)}">할 일 올리기</button>`}</div>`}</div>`,
        ).join('');
    } else {
      const sun = 7 - (new Date().getDay() || 7),
        B = [
          ['마감 지남', (n) => n < 0],
          ['오늘', (n) => n === 0],
          ['이번 주', (n) => n > 0 && n <= sun],
          ['다음 주', (n) => n > sun && n <= sun + 7],
          ['그 이후', (n) => n > sun + 7],
        ];
      const G = [
        ...B.map(([l, c]) => [l, L.filter((t) => valid(t.due) && c(diff(t.due)))]),
        ['날짜 없음', L.filter((t) => !valid(t.due))],
      ].filter((x) => x[1].length);
      h =
        G.map(
          ([l, a]) =>
            `<div class="col ${a.length > 5 ? 'all' : 'wide'}"><header><h3>${l}</h3><span>${a.length}개</span></header><ul>${a.map((t) => row(t, 1)).join('')}</ul></div>`,
        ).join('') ||
        `<div class="col all"><div class="empty">${tile('cup')}<p>${f || q ? '조건에 맞는 일이 없어요' : '남은 일이 없어요'}</p></div></div>`;
    }
    swapIn($('board'), h);
  }
  const swapIn = (el, h) => {
    if (el._h === h) return;
    const a = document.activeElement,
      id = el.contains(a) ? a.id : '';
    el.innerHTML = el._h = h;
    if (id && $(id)) $(id).focus({ preventScroll: true });
  };
  function lists() {
    const R = K.filter((t) => t.status === '확인필요').sort(byDue);
    swapIn(
      $('review'),
      R.map(
        (t) =>
          `<li>${tile((proj(t.project) || {}).toy || 'cup')}<div class="t"><button class="name" data-t="${esc(t.id)}" id="rv-${esc(t.id)}">${esc(t.title)}</button><div class="meta"><span>${esc(nameOf(t.who) || '담당 미정')}</span><span>${esc((proj(t.project) || {}).short || '프로젝트 없음')}</span>${t.brief ? `<span>${esc(t.brief)}</span>` : ''}${badge(t)}</div></div>${/^https:\/\//.test(t.link || '') ? `<a class="btn" style="display:grid;place-items:center;text-decoration:none;color:inherit" href="${esc(t.link)}" target="_blank" rel="noopener">열기</a>` : ''}<button class="btn ok" data-chk="${esc(t.id)}">확인했어요</button></li>`,
      ).join('') ||
        `<li class="muted">${got.tasks ? '지금은 기다리는 일이 없어요. 할 일의 상태를 ‘확인필요’로 바꾸면 여기에 올라와요.' : '불러오는 중이에요'}</li>`,
    );
    swapIn(
      $('notes'),
      [...N]
        .sort((a, b) => b.at - a.at)
        .slice(0, 5)
        .map((n) => {
          const d = new Date(n.at);
          return `<li>${face(n.who)}<p>${esc(n.text)}<br><small class="muted" style="font-size:14px">${diff(iso(d)) === 0 ? '오늘' : d.getMonth() + 1 + '월 ' + d.getDate() + '일'} ${d.getHours()}:${pad(d.getMinutes())}</small></p><button class="x" data-n="${esc(n.id)}" aria-label="한마디 지우기">×</button></li>`;
        })
        .join('') || `<li class="muted">${got.notes ? '아직 남긴 말이 없어요.' : ''}</li>`,
    );
    const D = K.filter((t) => t.status === '완료').sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0)),
      wk = D.filter((t) => {
        const m = new Date();
        m.setHours(0, 0, 0, 0);
        m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
        return t.doneAt >= +m;
      }).length;
    $('dSub').textContent = got.tasks
      ? wk
        ? '이번 주에 ' + wk + '개를 끝냈어요.'
        : '이번 주에 끝낸 일은 아직 없어요.'
      : '';
    swapIn(
      $('doneList'),
      D.slice(0, 10)
        .map(
          (t) =>
            `<li><button class="chk on" data-back="${esc(t.id)}" id="bk-${esc(t.id)}" aria-label="${esc(t.title)} 다시 열기"><i></i></button><div><button class="name" data-t="${esc(t.id)}" id="dn-${esc(t.id)}">${esc(t.title)}</button>${meta(t, { who: 1, due: false })}</div>${/^https:\/\//.test(t.link || '') ? `<a href="${esc(t.link)}" target="_blank" rel="noopener">결과물</a>` : ''}</li>`,
        )
        .join(''),
    );
  }
  function plan() {
    const m = day(iso(new Date()));
    m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
    const s = iso(m),
      off = (x) => Math.round((day(x) - m) / 864e5),
      X = (n) => ((n + 0.5) / 56) * 100;
    let h =
      '<div class="row hd"><span></span><div class="track">' +
      [...Array(8)]
        .map((_, i) => {
          const d = new Date(m);
          d.setDate(d.getDate() + i * 7);
          return `<span style="left:${i * 12.5}%">${d.getMonth() + 1}/${d.getDate()}</span>`;
        })
        .join('') +
      '</div></div>';
    const inR = (x) => valid(x) && off(x) >= 0 && off(x) < 56;
    let next = null;
    h += [...order(), { id: '', short: '프로젝트 없음' }]
      .map((p) => {
        const t = K.filter(
            (t) =>
              t.status !== '완료' &&
              t.status !== '확인필요' &&
              inR(t.due) &&
              (p.id ? t.project === p.id : !proj(t.project)),
          ),
          ev = p.stage !== '끝' && inR(p.date);
        if (!t.length && !ev) return '';
        if (ev && diff(p.date) >= 0 && (!next || p.date < next.date)) next = p;
        const g = {};
        t.forEach((x) => (g[x.due] || (g[x.due] = [])).push(x));
        return `<div class="row">${p.id ? `<button data-p="${esc(p.id)}">${esc(p.short || p.name)}</button>` : `<span class="muted" style="font-size:15px">${p.short}</span>`}<div class="track"><i class="now" style="left:${X(off(iso(new Date())))}%"></i>${Object.entries(
          g,
        )
          .map(
            ([d, a]) =>
              `<button class="dot${a.length > 1 ? ' many' : ''}${diff(d) < 0 ? ' over' : ''}" style="left:${X(off(d))}%" ${a.length > 1 ? `data-pf="${esc(p.id || '-')}"` : `data-t="${esc(a[0].id)}"`} title="${esc(when(d) + ': ' + a.map((x) => x.title).join(', '))}" aria-label="${esc(when(d) + ': ' + a.map((x) => x.title).join(', '))}">${day(d).getDate()}</button>`,
          )
          .join(
            '',
          )}${ev ? `<span class="day" style="${off(p.date) > 50 ? `right:0;margin-left:0` : `left:${X(off(p.date))}%`}">${day(p.date).getMonth() + 1}/${day(p.date).getDate()} ${wd(day(p.date))}</span>` : ''}</div></div>`;
      })
      .join('');
    $('pHead').textContent = next ? '앞으로 8주, 가장 가까운 행사는 ' + (next.short || next.name) : '앞으로 8주';
    swapIn($('cal'), h);
  }
  /* 달력: 노란 것은 행사, 파란 글자는 그날 마감. 날짜를 누르면 아래에 그날 일이 펼쳐진다 */
  let cm = new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    cd = '';
  const endOf = (p) => (valid(p.to) && p.to > p.date ? p.to : p.date);
  function month() {
    const y = cm.getFullYear(),
      m = cm.getMonth(),
      now = iso(new Date()),
      z = iso(new Date(y, m + 1, 0)),
      a = iso(cm),
      evs = (d) => P.filter((p) => valid(p.date) && p.date <= d && endOf(p) >= d),
      tks = (d) => K.filter((t) => t.due === d && t.status !== '완료').sort(byDue);
    $('mName').textContent = y + '년 ' + (m + 1) + '월';
    $('mNow').hidden = a.slice(0, 7) === now.slice(0, 7);
    let h = [...'일월화수목금토'].map((d) => `<small>${d}</small>`).join('') + '<i></i>'.repeat(cm.getDay());
    for (let i = 1; i <= +z.slice(8); i++) {
      const d = iso(new Date(y, m, i)),
        e = evs(d),
        t = tks(d),
        l = [
          ...e.map((p) => p.name),
          ...(t.length ? ['마감 ' + t.length + '개: ' + t.map((x) => x.title).join(', ')] : []),
        ].join(', ');
      h += `<button data-day="${d}" id="d-${d}" aria-pressed="${d === cd}" class="${e.length || t.length ? 'has' : ''}${d === now ? ' td' : d < now ? ' past' : ''}" aria-label="${esc(when(d) + (l ? ', ' + l : ''))}"${l ? ` title="${esc(l)}"` : ''}><b>${i}</b>${e
        .slice(0, 2)
        .map(
          (p) =>
            `<span class="e">${esc(p.short || p.name)}${e.length > 2 && p === e[1] ? ' 외 ' + (e.length - 2) : ''}</span>`,
        )
        .join(
          '',
        )}${t.length ? `<span class="d${d < now && t.some((x) => x.status !== '확인필요') ? ' late' : ''}">마감 ${t.length}</span>` : ''}</button>`;
    }
    swapIn($('days'), h);
    if (cd) {
      const E = evs(cd),
        T = tks(cd);
      swapIn(
        $('dayList'),
        `<header><h3>${when(cd)}</h3><button class="btn" id="addDay">이날 할 일 추가</button></header>` +
          (E.length + T.length
            ? `<ul>${E.map((p) => `<li><button data-p="${esc(p.id)}"><em>행사</em>${esc(p.name)}</button></li>`).join('')}${T.map((t) => `<li><button data-t="${esc(t.id)}"><em>마감</em>${esc(t.title)}</button></li>`).join('')}</ul>`
            : '<p class="muted">일정도 마감도 없는 날이에요.</p>'),
      );
    } else {
      const E = P.filter((p) => valid(p.date) && p.date <= z && endOf(p) >= a).sort((a, b) =>
        a.date < b.date ? -1 : 1,
      );
      swapIn(
        $('dayList'),
        E.length && matchMedia('(max-width:640px)').matches
          ? `<ul class="mini">${E.map((p) => `<li><button data-p="${esc(p.id)}"><em>${m + 1}/${day(p.date).getDate()} ${wd(day(p.date))}</em>${esc(p.short || p.name)}</button></li>`).join('')}</ul>`
          : '',
      );
    }
  }
  function filters() {
    const v = $('pf').value,
      h = opts([['', '모든 프로젝트'], ...order().map((p) => [p.id, p.name]), ['-', '프로젝트 없음']], v);
    if ($('pf')._h !== h && document.activeElement !== $('pf')) {
      $('pf').innerHTML = h;
      $('pf')._h = h;
      $('pf').value = v;
    }
  }
  const draw = () => {
    frame = 0;
    hero();
    filters();
    board();
    lists();
    month();
    plan();
    inbox();
    memoUI();
  };
  let frame = 0;
  const all = () => {
    if (document.hidden) inbox();
    if (!frame) frame = requestAnimationFrame(draw);
  };

  /* 창 */
  const F = {
    T: ['title', 'who', 'due', 'project', 'status', 'kind', 'link', 'brief'],
    P: ['name', 'short', 'client', 'date', 'stage', 'place', 'memo'],
  };
  function open(k, id, vals, nt) {
    const o = k === 'T' ? K.find((t) => t.id === id) : proj(id),
      v = vals || o || {};
    editing = { k, id: o ? id : '' };
    if (k === 'T') {
      $('t-who').innerHTML = opts([...crew().map((p) => [keyOf(p), p.name]), ['', '담당 미정']]);
      $('t-status').innerHTML = opts(STATUS);
      $('t-kind').innerHTML = opts(KINDS);
      $('t-project').innerHTML = opts([...order().map((p) => [p.id, p.name]), ['', '프로젝트 없음']]);
    } else {
      $('p-stage').innerHTML = opts([...STAGES, '끝']);
      $('toys').innerHTML = Toys.names
        .map(
          (n) =>
            `<label title="${TOY[n]}"><input type="radio" name="toy" value="${n}" aria-label="${TOY[n]}"${n === (v.toy || 'stage') ? ' checked' : ''}>${tile(n)}</label>`,
        )
        .join('');
    }
    const D =
      k === 'T'
        ? { who: me() || crew().map(keyOf)[0] || '', status: '시작전', kind: '기타', project: '' }
        : { stage: '제안' };
    for (const f of F[k]) $(k.toLowerCase() + '-' + f).value = v[f] ?? D[f] ?? '';
    if (k === 'T' && !pers($('t-who').value)) $('t-who').value = '';
    const d = $('d' + k);
    $('d' + k + 'h').textContent = (k === 'T' ? '할 일' : '프로젝트') + (o ? ' 수정' : ' 추가');
    d.querySelector('.del').hidden = !o;
    if (k === 'T') {
      $('t-note').value = nt || '';
      $('t-note').dataset.fresh = nt === undefined ? '1' : '0';
      memoUI();
    }
    if (!d.open) d.showModal();
    if (!o) $(k === 'T' ? 't-title' : 'p-name').focus();
  }
  const vals = (k) => {
    const o = {};
    for (const f of F[k]) o[f] = $(k.toLowerCase() + '-' + f).value.trim();
    if (k === 'P') o.toy = (document.querySelector('#toys input:checked') || {}).value || 'stage';
    return o;
  };
  for (const k of ['T', 'P']) {
    const d = $('d' + k),
      col = k === 'T' ? 'tasks/' : 'projects/';
    d.addEventListener('close', () => (editing = null));
    d.querySelector('.shut').onclick = () => d.close();
    $('f' + k).addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = vals(k),
        id = editing.id,
        old = id && (k === 'T' ? K : P).find((x) => x.id === id),
        key = id || newId();
      if (!Object.values(v)[0]) return;
      const n = { ...(old ? bare(old) : { at: Date.now() }), ...v },
        nt = $('t-note');
      delete n.memo;
      if (k === 'T') {
        if (v.status === '완료') {
          if (!old || old.status !== '완료') n.doneAt = Date.now();
        } else delete n.doneAt;
      }
      const b = e.submitter;
      if (b) b.disabled = true;
      const same =
        old &&
        JSON.stringify(Object.entries({ ...bare(old), memo: undefined }).sort()) ===
          JSON.stringify(Object.entries({ ...n, memo: undefined }).sort());
      let ok = same || (await write(col + key, n));
      if (ok && k === 'T' && !nt.disabled) ok = await saveNote(key, nt.value);
      if (b) b.disabled = false;
      if (ok) {
        if (k === 'P') {
          sel = key;
          mem('sel', sel);
          all();
        }
        d.close();
        toast(
          id ? '저장했어요' : '추가했어요',
          same ? null : old ? () => write(col + key, bare(old)) : () => write(col + key, null),
        );
      }
    });
    d.querySelector('.del').onclick = () => {
      const o = (k === 'T' ? K : P).find((x) => x.id === editing.id);
      if (!o) return;
      d.close();
      write(
        col + o.id,
        null,
        (k === 'T' ? '할 일' : '프로젝트') + '을 지웠어요'.replace('을', k === 'T' ? '을' : '를'),
        () => write(col + o.id, bare(o)),
      );
    };
  }

  /* 팀원 관리: 이름은 people 문서에 있고, 할 일·한마디에는 바뀌지 않는 키만 적는다. 그래서 이름을 바꿔도 맡은 일이 그대로 이어진다 */
  const uRow = (p) =>
    `<li data-id="${esc(p ? p.id : '')}">${p ? face(keyOf(p)) : '<span class="who wx">＋</span>'}<input maxlength="12" value="${esc(p ? p.name : '')}" placeholder="이름" aria-label="팀원 이름"${p ? ' required' : ''}><button type="button" class="ib" data-udel="1" aria-label="${esc(p ? p.name : '새 팀원')} 빼기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>`;
  const uAdd = () => {
    $('uList').insertAdjacentHTML('beforeend', uRow());
    $('uList').lastElementChild.querySelector('input').focus();
  };
  const uNote = () => {
    const on = [...$('uList').children].map((l) => l.dataset.id),
      n = crew()
        .filter((p) => !on.includes(p.id))
        .reduce((s, p) => s + K.filter((t) => t.who === keyOf(p) && t.status !== '완료').length, 0);
    $('uNote').textContent = n ? '저장하면 뺀 팀원의 남은 할 일 ' + n + '개가 ‘담당 미정’으로 모여요.' : '';
  };
  function crewUI() {
    $('dJ').close();
    $('uList').innerHTML = crew().map(uRow).join('');
    uNote();
    if (!$('dU').open) $('dU').showModal();
    if (!W.length) uAdd();
  }
  $('fU').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    if (!e.isComposing && e.target.value.trim()) {
      const n = e.target.closest('li').nextElementSibling;
      n ? n.querySelector('input').focus() : uAdd();
    }
  });
  $('fU').addEventListener('submit', async (e) => {
    e.preventDefault();
    const L = [...$('uList').children].map((l) => ({ id: l.dataset.id, name: l.querySelector('input').value.trim() })),
      jobs = [],
      used = W.map((p) => p.tone || 0);
    if (L.some((x) => x.id && !x.name)) {
      $('uNote').textContent = '이름이 빈 팀원이 있어요. 이름을 적거나 빼 주세요.';
      return;
    }
    for (const p of W) {
      const x = L.find((x) => x.id === p.id);
      if (!x) jobs.push(['people/' + p.id, null, bare(p)]);
      else if (x.name !== p.name) jobs.push(['people/' + p.id, { ...bare(p), name: x.name }, bare(p)]);
    }
    L.filter((x) => !x.id && x.name).forEach((x, i) => {
      const tone = [0, 1, 2, 3, 4, 5].reduce((a, b) =>
        used.filter((u) => u === b).length < used.filter((u) => u === a).length ? b : a,
      );
      used.push(tone);
      jobs.push(['people/' + newId(), { name: x.name, tone, at: Date.now() + i }, null]);
    });
    e.submitter && (e.submitter.disabled = true);
    let ok = true;
    for (const [p, d] of jobs) ok = (await write(p, d)) && ok;
    e.submitter && (e.submitter.disabled = false);
    if (ok) {
      $('dU').close();
      if (jobs.length) toast('팀원을 저장했어요', () => jobs.forEach(([p, , o]) => write(p, o)));
    }
  });
  $('dU').querySelector('.shut').onclick = () => $('dU').close();

  /* 누르기 */
  const pick = (id) => {
      sel = id;
      mem('sel', id);
      hero();
    },
    toTasks = (f) => {
      $('pf').value = f;
      board();
      $('tasks').scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
      });
    };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset,
      t = (i) => K.find((x) => x.id === i);
    if (b.id === 'addTask') open('T');
    else if (b.id === 'addP') open('P');
    else if (b.id === 'editP') open('P', sel);
    else if (b.id === 'only') +d.n ? toTasks(sel) : open('T', '', { project: sel });
    else if (d.p) {
      pick(d.p);
      if (!$('shelf').contains(b)) scrollTo({ top: 0, behavior: 'smooth' });
    } else if (d.pf) toTasks(d.pf);
    else if (d.t) open('T', d.t);
    else if (d.for) open('T', '', { who: d.for });
    else if (d.day) {
      cd = cd === d.day ? '' : d.day;
      month();
    } else if (d.mon) {
      cm = new Date(cm.getFullYear(), cm.getMonth() + +d.mon, 1);
      cd = '';
      month();
    } else if (b.id === 'mNow') {
      cm = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      cd = '';
      month();
    } else if (b.id === 'addDay') open('T', '', { due: cd });
    else if (d.view) {
      view = d.view;
      mem('view', view);
      board();
    } else if (d.chk && t(d.chk)) {
      b.classList.add('on');
      setStatus(t(d.chk), '완료');
    } else if (d.back && t(d.back)) setStatus(t(d.back), t(d.back).was || '진행중');
    else if (d.stage) {
      const p = proj(sel),
        old = bare(p);
      if (p.stage !== d.stage)
        write('projects/' + p.id, { ...old, stage: d.stage }, '‘' + d.stage + '’ 단계로 바꿨어요', () =>
          write('projects/' + p.id, old),
        );
    } else if (d.crew || b.id === 'crewB' || b.id === 'crewJ' || (b.id === 'meBtn' && !W.length)) crewUI();
    else if (b.id === 'uAdd') uAdd();
    else if (d.udel) {
      b.closest('li').remove();
      uNote();
    } else if (b.id === 'meBtn' || d.join) join();
    else if (b.id === 'shutJ') $('dJ').close();
    else if (d.name) {
      $('dJ').close();
      if (!uid) {
        mem('me', d.name);
        all();
      } else {
        const m = member(uid);
        write('members/' + uid, { who: d.name, pub: (m && m.pub) || '' }, nim(d.name) + '으로 참여해요').then(
          ensureKey,
        );
      }
    } else if (d.ask) {
      const o = Q.find((o) => o.task === editing.id && o.by === d.ask && o.to === uid);
      if (o) write('opens/' + o.id, null);
      ask(editing.id, d.ask);
    } else if (d.unask) write('asks/' + d.unask, null, '요청을 취소했어요');
    else if (d.shut) write('opens/' + d.shut, null, '열람을 끊었어요');
    else if (d.yes) allow(O.find((x) => x.id === d.yes));
    else if (d.no) {
      const a = O.find((x) => x.id === d.no);
      write('asks/' + a.id, { ...bare(a), state: 'no' }, '요청을 거절했어요', () => write('asks/' + a.id, bare(a)));
    } else if (d.n && b.classList.contains('x')) {
      const n = N.find((x) => x.id === d.n);
      if (n) write('notes/' + n.id, null, '한마디를 지웠어요', () => write('notes/' + n.id, bare(n)));
    }
  });
  document.addEventListener('change', (e) => {
    const i = e.target.dataset.st;
    if (i) {
      const t = K.find((x) => x.id === i);
      t && setStatus(t, e.target.value);
    }
  });
  $('pf').onchange = board;
  $('q').oninput = board;
  $('say').addEventListener('submit', async (e) => {
    e.preventDefault();
    const x = $('sayText'),
      v = x.value.trim();
    if (!v) return x.focus();
    if (!me()) return W.length ? join() : crewUI();
    x.value = '';
    if (!(await write('notes/' + newId(), { text: v, who: me(), at: Date.now() }))) x.value = v;
  });

  /* 새 버전이 나와도 쓰던 내용 유지 */
  const hot = self.claude && self.claude.hot;
  hot?.snapshot?.(() => ({
    sel,
    view,
    say: $('sayText').value,
    q: $('q').value,
    pf: $('pf').value,
    ed: editing && {
      ...editing,
      v: vals(editing.k),
      nt: editing.k === 'T' && !$('t-note').disabled ? $('t-note').value : undefined,
    },
  }));
  let back = null;
  const restore = (d) => {
    if (!d || !d.view) return;
    sel = d.sel;
    view = d.view;
    $('sayText').value = d.say || '';
    $('q').value = d.q || '';
    back = d;
  };
  if (hot?.ready) hot.ready(restore);
  else restore(hot?.data);
  const resume = () => {
    if (back && got.projects && got.tasks && got.people) {
      const d = back;
      back = null;
      if (d.pf) {
        $('pf').value = d.pf;
        board();
      }
      if (d.ed) open(d.ed.k, d.ed.id, d.ed.v, d.ed.nt);
    }
  };
  draw();
  let shown = iso(new Date()),
    night;
  const turn = () => {
    const n = new Date(),
      d = iso(n);
    if (d !== shown) {
      shown = d;
      all();
    }
    clearTimeout(night);
    night = setTimeout(turn, new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 2) - n);
  };
  turn();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) turn();
  });
  const say = (m) => {
    $('bar').hidden = !m;
    $('bar').textContent = m || '';
  };
  (async () => {
    db = CL ? await CL.use('db') : (self.TeamStore || {}).db || null;
    if ($('foot')) $('foot').hidden = !local;
    if (!db) {
      say('팀 데이터에 연결하지 못했어요. 페이지를 다시 열어 주세요.');
      $('head').textContent = '팀 데이터를 불러올 수 없어요';
      return;
    }
    const slow = setTimeout(() => say('불러오는 데 시간이 걸리고 있어요. 보이는 내용이 최신이 아닐 수 있어요.'), 10000);
    const names = async () => {
      if (!user) return;
      const ps = await user.profiles(M.map((m) => m.id));
      let ch = false;
      for (const i in ps)
        if (acct[i] !== ps[i].name) {
          acct[i] = ps[i].name;
          ch = true;
        }
      if (ch) inbox();
    };
    for (const [c, f] of [
      ['people', (x) => (W = x)],
      ['projects', (x) => (P = x)],
      ['tasks', (x) => (K = x)],
      ['notes', (x) => (N = x)],
      [
        'members',
        (x) => {
          M = x;
          ensureKey();
          names();
        },
      ],
      ['marks', (x) => (A = x)],
      ['asks', (x) => (O = x)],
      ['opens', (x) => (Q = x)],
    ])
      db.collection(c).onSnapshot(
        (s) => {
          f(s.docs.map((d) => ({ ...d.data(), id: d.id })));
          if (!s.metadata.fromCache || s.docs.length) got[c] = 1;
          if (!s.metadata.fromCache && got.projects && got.tasks) {
            clearTimeout(slow);
            say('');
          }
          all();
          resume();
        },
        () => {
          clearTimeout(slow);
          say('팀 데이터 연결이 끊겼어요. 페이지를 다시 열어 주세요.');
        },
      );
    user = CL ? await CL.use('user') : self.TeamStore.user;
    uid = user ? await user.id() : null;
    got.who = 1;
    if (user && (await user.can('data.write')) === false)
      say('보기 권한이라 고치거나 메모를 요청할 수 없어요. 대시보드 주인에게 편집 가능한 권한을 요청해 주세요.');
    if (uid)
      db.collection('data/users/' + uid).onSnapshot(
        (s) => {
          own = {};
          for (const d of s.docs) own[d.id] = d.data();
          if (!s.metadata.fromCache) {
            got.own = 1;
            ensureKey();
          }
          all();
        },
        () => {},
      );
    names();
    all();
  })();
}
