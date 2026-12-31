/* 위젯을 화면에 올리는 도우미.
     MWBoard.add(el, 'countdown', { o: { face: 'ring' } })      // 대시보드에 넣을 때. el: 크기가 정해진 빈 요소
     MWBoard.put(el, 'countdown', { o: { face: 'ring' } })      // board.css만 쓰는 페이지에서
     MWBoard.look(root, { theme: 'mixwith', dark: false })      // root: class="sd"인 요소의 스타일 바꾸기
   src/style.css와 design/board.css는 같은 클래스 이름(.dial, .go 등)을 씁니다.
   그래서 add는 위젯을 shadow DOM 안에 넣어 두 스타일이 섞이지 않게 합니다.
   add와 put의 두 번째 값은 위젯 이름, o는 옵션, c는 내용, card는 카드 종류입니다. */
window.MWBoard = (() => {
  const css = new URL('board.css', document.currentScript.src).href;
  const base = { theme: 'mixwith', dark: false, surface: 'soft', font: 'sans', bg: 'plain', corners: 'round', density: 'cozy' };
  const live = new Set();
  function look(root, set) {
    const v = { ...base, ...set };
    [...root.classList].filter((c) => /^(s|f|bg|r|d)-/.test(c)).forEach((c) => root.classList.remove(c));
    root.classList.add('sd', 's-' + v.surface, 'f-' + v.font, 'bg-' + v.bg, 'r-' + v.corners, 'd-' + v.density);
    root.classList.toggle('dk', v.dark);
    Object.entries(TB.tokens(v.theme, v.dark)).forEach(([k, x]) => root.style.setProperty('--' + k, x));
  }
  function put(el, type, { o, c, card = 'soft', label } = {}) {
    const spec = TB.W[type], w = { type, w: spec.w, h: spec.h, o: { ...spec.o, ...o }, c: c || (spec.c ? spec.c() : {}) };
    const it = { el, seen: false, api: null, width: 0 };
    const text = label === undefined ? spec.label : label;
    it.draw = () => {
      el.className = `wg k-${spec.card || card} t-${type}`;
      const body = TB.h('div', 'wb'), box = TB.h('div', 'wc');
      if (text) { const l = TB.h('div', 'wl'); l.append(TB.h('span', null, text)); body.append(l); }
      body.append(box); el.replaceChildren(body);
      it.width = el.clientWidth;
      it.api = spec.render(box, w, { preview: false, now: Date.now(), save() {}, rerender: it.draw }) || null;
    };
    it.set = (opt) => { Object.assign(w.o, opt); if (it.width) it.draw(); };
    it.card = (k) => { card = k; if (it.width) it.draw(); };
    el.board = it; live.add(it); near.observe(el);
    return it;
  }
  function add(el, type, { look: set, ...opt } = {}) {
    const box = el.attachShadow({ mode: 'open' }), link = document.createElement('link'), root = document.createElement('div'), slot = document.createElement('div');
    link.rel = 'stylesheet'; link.href = css;
    root.style.cssText = "height:100%;background:none;color:var(--ink);--color-fg:var(--ink);font:550 15px/1.6 var(--fb);letter-spacing:-.01em;word-break:keep-all";
    slot.style.height = '100%';
    look(root, { dark: document.documentElement.dataset.theme === 'dark', ...set });
    root.append(slot); box.append(link, root);
    const it = put(slot, type, opt);
    it.look = (s) => look(root, s);
    link.onload = () => { if (it.width) it.draw(); };
    return it;
  }
  // 화면 근처에 왔을 때만 그리고, 보이는 위젯만 1초마다 갱신합니다.
  const near = new IntersectionObserver((list) => list.forEach((x) => { const it = x.target.board; it.seen = x.isIntersecting; if (it.seen && !it.width) it.draw(); }), { rootMargin: '500px' });
  setInterval(() => { if (!document.hidden) live.forEach((it) => { if (it.seen && it.api && it.api.tick) it.api.tick(Date.now()); }); }, 1000);
  let timer; addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => live.forEach((it) => { if (it.width && Math.abs(it.el.clientWidth - it.width) > 2) it.draw(); }), 150); });
  return { look, put, add, redraw: () => live.forEach((it) => { if (it.width) it.draw(); }) };
})();
