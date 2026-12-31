/* MIXWITH company film. Flat graphics on one 16 x 9 grid of 120 px cells, in the brand's own colours.
   draw(x, t) paints any moment t (seconds) on a 1920 x 1080 canvas. No words until the name at the end.
     0.0 mix: two blocks interlock, then become a crowd of dots     3.0 strategy: find the right people, draw the plan
     6.5 execution: one kit of parts, three events                 10.6 engagement: it spreads from one person to everyone
    13.5 results: the crowd becomes growth                         16.1 the last two bars become the logo                      */
(function () {
  const END = 20, U = 120, TAU = Math.PI * 2, G = MW.geo;
  const C = { bg: '#eceff4', white: '#ffffff', blue: '#0086cd', navy: '#1b2d70', deep: '#121e4f', sky: '#bfe2f5', coral: '#ff5c35', mute: '#b9c3d6', pale: '#dde3ec' };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, span = (t, a, b) => clamp((t - a) / (b - a));
  // one easing family for the whole film: fast, then a long settle
  const io = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? Math.pow(2, 16 * x - 8) / 2 : 1 - Math.pow(2, 8 - 16 * x) / 2, out = (x) => x >= 1 ? 1 : 1 - Math.pow(2, -9 * x), inn = (x) => x * x * x;
  const pop = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const E = (t, a, d) => io(span(t, a, a + d)), O = (t, a, d) => out(span(t, a, a + d)), P = (t, a, d) => pop(span(t, a, a + d));
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), tint = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k)))})`; };
  let x;
  const box = (l, t, w, h, r, c) => { if (w <= 0 || h <= 0) return; x.fillStyle = c; x.beginPath(); if (r) x.roundRect(l, t, w, h, r); else x.rect(l, t, w, h); x.fill(); };
  const dot = (cx, cy, r, c) => { if (r <= 0) return; x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); };
  const line = (pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); };

  /* symbols, drawn in a 120 box */
  const HEART = new Path2D('M60 94C24 72 18 52 24 40C31 26 50 26 60 42C70 26 89 26 96 40C102 52 96 72 60 94Z');
  const sign = { heart: (c) => { x.fillStyle = c; x.fill(HEART); }, talk: (c, b) => { box(22, 30, 76, 50, 25, c); x.fillStyle = c; x.beginPath(); x.moveTo(36, 70); x.lineTo(34, 98); x.lineTo(62, 76); x.fill(); [42, 60, 78].forEach((q) => dot(q, 55, 5, b)); }, play: (c) => { x.fillStyle = x.strokeStyle = c; x.lineWidth = 14; x.lineJoin = 'round'; x.beginPath(); x.moveTo(48, 40); x.lineTo(82, 60); x.lineTo(48, 80); x.closePath(); x.fill(); x.stroke(); }, sun: (c) => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line([[60 + Math.cos(a) * 27, 60 + Math.sin(a) * 27], [60 + Math.cos(a) * 38, 60 + Math.sin(a) * 38]], 10, c); } dot(60, 60, 16, c); } };

  /* ---------- 1. mix ---------- */
  function one(t) {
    const a = E(t, 0, .7), split = t > .8;
    box(0, 0, 1920, 1080, 0, C.bg);
    if (!split) { box(-960 + 960 * a, 0, 961, 1080, 0, C.blue); box(1920 - 960 * a, 0, 961, 1080, 0, C.navy); return; }
    const dots = t > 1.95;
    for (let j = 0; j < 9; j++) {
      const d = Math.abs(j - 4) * .035, f = 480 * E(t, .8 + d, .55) + 640 * E(t, 1.4 + d, .55), y = j * U, odd = j & 1;
      if (!dots) { box(0, y, 961, U + 1, 0, C.blue); box(960, y, 961, U + 1, 0, C.navy); if (odd) box(960 - f, y, 2200, U, [60, 0, 0, 60], C.navy), f > 1000 && box(0, y, 1920, U + 1, 0, C.navy); else box(-300, y, 1260 + f, U, [0, 60, 60, 0], C.blue), f > 1000 && box(0, y, 1920, U + 1, 0, C.blue); }
      else for (let i = 0; i < 16; i++) { const w = 1.98 + Math.hypot(i - 7.5, j - 4) * .045, r = E(t, w, .35), s = mix(U + 1, 28, E(t, w + .12, .55)); box((i + .5) * U - s / 2, (j + .5) * U - s / 2, s, s, r * s / 2, tint(odd ? C.navy : C.blue, C.mute, span(t, w + .45, w + .75))); }
    }
  }

  /* ---------- 2. strategy ---------- */
  const T = [[2, 6], [4, 4], [7, 6], [10, 3], [13, 1]].map(([c, r]) => [(c + .5) * U, (r + .5) * U]), HOP = [3.0, 3.5, 3.95, 4.4, 4.85];
  const way = [T[0], T[1], [T[1][0] + U, T[1][1]], T[2], T[3], [T[3][0] + U, T[3][1]], T[4]];
  const WAY = way.map((p, i) => { if (!i) return 'M' + p; if (i === way.length - 1) return 'L' + p; const to = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / l * 60, p[1] + (q[1] - p[1]) / l * 60]; }; return `L${to(way[i - 1])}Q${p} ${to(way[i + 1])}`; }).join('');
  const length = (d) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); return p.getTotalLength(); }, WL = length(WAY);
  function two(t) {
    box(0, 0, 1920, 1080, 0, C.bg);
    let q = [...T[0]]; HOP.forEach((h, i) => { if (i) { const e = E(t, h, .42); q = [mix(q[0], T[i][0], e), mix(q[1], T[i][1], e)]; } });
    const R = 280 * P(t, HOP[0], .45) * (1 - E(t, 5.3, .35)), quiet = E(t, 5.35, .5), found = T.map((_, i) => P(t, HOP[i] + (i ? .24 : .2), .4));
    const each = (fn) => { for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) { const px = (i + .5) * U, py = (j + .5) * U, k = T.findIndex((p) => p[0] === px && p[1] === py); fn(px, py, k); } };
    each((px, py, k) => { if (k < 0) dot(px, py, 14 * (1 - .6 * quiet), C.mute); });
    if (R > 1) { dot(...q, R, C.blue); x.save(); x.beginPath(); x.arc(...q, R, 0, TAU); x.clip(); // inside the circle the same dots are seen up close
      each((px, py) => { const dx = px - q[0], dy = py - q[1], n = 1 - clamp(Math.hypot(dx, dy) / 280), m = 1 + .3 * n; dot(q[0] + dx * m, q[1] + dy * m, 14 + 20 * n, C.white); }); x.restore(); }
    const e = E(t, 5.35, .95); if (e > 0) { x.strokeStyle = C.navy; x.lineWidth = 60; x.lineCap = x.lineJoin = 'round'; x.setLineDash([WL * e, 9999]); x.stroke(new Path2D(WAY)); x.setLineDash([]); }
    T.forEach((p, i) => { const on = found[i], st = P(t, 5.4 + i * .17, .35); dot(...p, 14 + 32 * on + 16 * st, on > 0 ? C.coral : C.mute); dot(...p, 26 * st, C.white); });
    dot(...T[4], 2100 * inn(span(t, 6.2, 6.62)), C.coral);
  }

  /* ---------- 3. execution: the same 15 pieces make a shop, a stage and a truck, each filling the frame ---------- */
  const K = [], add = (a, b, c, tag) => K.push({ a, b, c, tag, i: K.length }), W = C.white, B = C.blue, V = C.navy, Y = C.sky, H = C.coral;
  // each piece: left, top, width, height, corner radii, colour
  add([600, 480, 360, 360, 0, W], [390, 210, 1140, 540, 0, W], [-120, 120, 1320, 720, [0, 30, 0, 0], W], 'sign');
  add([0, 840, 1920, 260, 0, B], [270, 870, 1380, 230, 0, V], [-120, 690, 1320, 150, 0, B], 'base');
  add([210, 540, 300, 300, 150, B], [390, -90, 180, 180, 90, H], [630, 240, 480, 360, 0, V], 'item');
  add([1050, 480, 360, 360, [180, 180, 0, 0], V], [630, -90, 180, 180, 90, W], [1200, 330, 540, 510, [0, 255, 60, 0], B], 'item');
  add([1500, 390, 150, 450, 75, Y], [870, -90, 180, 180, 90, Y], [1290, 435, 330, 210, [0, 165, 0, 0], Y], 'item');
  for (let i = 0; i < 8; i++) add([i * 240, -20, 240.6, 380, [0, 0, 120, 120], i & 1 ? V : W], [i < 4 ? 0 : 1650, (i % 4) * 270, 270, 270, 135, [V, W, H, V, H, V, W, V][i]], [630 + i * 60, 210, 60.6, 150, [0, 0, 30, 30], i & 1 ? H : W], 'cone');
  add([60, 720, 120, 120, 60, W], [1110, -90, 180, 180, 90, W], [210, 660, 360, 360, 180, H], 'wheel');
  add([1740, 720, 120, 120, 60, V], [1350, -90, 180, 180, 90, H], [1290, 660, 360, 360, 180, H], 'wheel');
  const radii = (r) => Array.isArray(r) ? r : [r, r, r, r], M1 = 8.15, M2 = 9.45, GO = 10.45;
  function markOn(size, cx, cy) { x.save(); x.translate(cx, cy); x.scale(size / 182, size / 182); x.translate(-G.mid[0], -G.mid[1]); const g = x.createLinearGradient(0, 77, 0, 142.5); g.addColorStop(0, C.blue); g.addColorStop(1, C.navy); MARK.forEach((m, i) => { x.fillStyle = i & 1 ? (i === 1 ? C.blue : C.navy) : g; x.fill(m); }); x.restore(); }
  const MARK = [...MW.logo.mark().matchAll(/<path d="([^"]+)"/g)].map((m) => new Path2D(m[1]));
  const beat = (t) => { const f = (t * 2) % 1; return Math.pow(1 - f, 3); };
  function three(t) {
    box(0, 0, 1920, 1080, 0, C.coral);
    box(0, 0, 1920 * E(t, M1, .55), 1080, 0, C.blue); { const w = 1920 * E(t, M2, .55); box(1920 - w, 0, w, 1080, 0, C.navy); }
    const go = span(t, GO, GO + .8), dx = go < .28 ? -50 * Math.sin(Math.PI * go / .28) : 2300 * inn(span(go, .28, 1));
    K.forEach((q) => {
      const n = q.i, d1 = M1 + (n % 5) * .045, d2 = M2 + (n % 5) * .045; let from = q.a, to = q.b, t0 = d1, r;
      if (t >= M2) { from = q.b; to = q.c; t0 = d2; }
      const eh = io(span(t, t0, t0 + .5)), ev = io(span(t, t0 + .14, t0 + .64)), es = io(span(t, t0 + .05, t0 + .6)); // sideways first, then up or down
      let [l, y, w, h] = [mix(from[0], to[0], eh), mix(from[1], to[1], ev), mix(from[2], to[2], es), mix(from[3], to[3], es)];
      r = radii(from[4]).map((v, i) => mix(v, radii(to[4])[i], es));
      const c = t < t0 + .32 ? from[5] : to[5]; // flat colours switch, they never blend
      if (t < 7.8) { // the shop opens: the awning drops, the counter rises, the goods pop up from it
        if (q.tag === 'cone') y -= 400 * (1 - O(t, 6.62 + (n - 5) * .045, .6)); else if (q.tag === 'base') y += 280 * (1 - O(t, 6.6, .5));
        else { const k = P(t, 6.95 + [2, 0, 1, 3, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5][n] * .07, .5); h *= k; y = 840 - h; if (k <= 0) return; }
      }
      const g = q.tag === 'cone' && t > M1 + .75 && t < M2 ? 24 * (1 - beat(t + (n % 2) * .25)) : 0;
      if (t > M2 + .75) { l += dx; if (q.tag !== 'wheel') y -= 7 * Math.abs(Math.sin(t * 11)); }
      box(l + g, y + g, w - 2 * g, h - 2 * g, r, c);
      if (q.tag === 'sign') { const k = E(t, M2 + .1, .55); markOn(mix(Math.min(h * .62, 330), 330, k) * (t < M1 ? P(t, 7.3, .4) : 1) * (t > M1 + .75 && t < M2 ? 1 + .06 * beat(t) : 1), l + mix(w / 2, 450, k), y + mix(h / 2, 300, k)); }
      if (q.tag === 'wheel') { const k = E(t, M2 + .55, .3); if (k > 0) { const cx = l + w / 2, cy = y + h / 2, a = dx / 180 + .6; dot(cx, cy, 78 * k, W); line([[cx - Math.cos(a) * 42 * k, cy - Math.sin(a) * 42 * k], [cx + Math.cos(a) * 42 * k, cy + Math.sin(a) * 42 * k]], 24 * k, H); } }
    });
    if (dx > 0) { x.save(); x.beginPath(); x.rect(0, 0, Math.max(0, dx - 119), 1080); x.clip(); four(t); x.restore(); } // the truck pulls the next scene in behind it
  }

  /* ---------- 4. engagement ---------- */
  const PAIR = [[B, W], [V, Y], [H, W], [Y, V], [W, B], [V, H], [B, V], [Y, B]], HIT = 11.55, cells = [];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) { const n = j * 16 + i, d = Math.hypot(i - 8, j - 4), r = rnd(n + 3); cells.push({ i, j, d, on: HIT + (d ? .2 + .235 * Math.pow(d, .92) : 0), pair: d === 0 ? PAIR[2] : PAIR[(i * 3 + j * 5 + (rnd(n) > .6 ? 1 : 0)) % 8], kind: d === 0 || r < .68 ? 'man' : r < .79 ? 'heart' : r < .88 ? 'talk' : r < .95 ? 'play' : 'sun', ph: rnd(n + 50) }); }
  cells.find((c) => c.i === 9 && c.j === 4).kind = 'heart'; cells.find((c) => c.i === 7 && c.j === 3).kind = 'talk'; cells.find((c) => c.i === 7 && c.j === 4).kind = cells.find((c) => c.i === 8 && c.j === 3).kind = cells.find((c) => c.i === 8 && c.j === 5).kind = 'man';
  function man(c, up, hop) { // head, body and two arms, all from the logo's round-ended stroke
    const y = -hop; [-1, 1].forEach((s) => { const a = mix(1.25, -1.2, up) + (up ? .16 * Math.sin(hop * .5) : 0), sx = 60 + s * 29, sy = 86 + y; line([[sx, sy], [sx + s * Math.cos(a) * 30, sy + Math.sin(a) * 34]], 14, c); });
    dot(60, 48 + y, 18, c); box(24, 72 + y, 72, 90, 34, c);
  }
  function cell(c, t) {
    const e = O(t, c.on, .4), k = P(t, c.on + .06, .45), hop = t > c.on ? 9 * Math.abs(Math.sin((t - c.on) * TAU + c.ph)) : 0;
    x.save(); x.beginPath(); x.rect(-.4, -.4, 120.8, 120.8); x.clip();
    if (e < 1) { box(-1, -1, 122, 122, 0, (c.i + c.j) & 1 ? C.bg : '#e3e8f0'); if (c.kind === 'man') man(C.mute, 0, 0); else dot(60, 60, 14, C.mute); }
    if (e > 0) { const s = 122 * e; box(60 - s / 2, 60 - s / 2, s, s, 60 * (1 - e), c.pair[0]); x.translate(60, c.kind === 'man' ? 120 : 60); x.scale(k, k); x.translate(-60, c.kind === 'man' ? -120 : -60); if (c.kind === 'man') man(c.pair[1], k, hop); else sign[c.kind](c.pair[1], c.pair[0]); }
    x.restore();
  }
  const camera = (t) => { const a = E(t, 11.95, .6), b = E(t, 12.7, .65), z = Math.exp(mix(mix(Math.log(6.6), Math.log(3), a), 0, b)); return { z, fx: mix(1020, 960, b), fy: 540 }; };
  function four(t) {
    const m = camera(t); box(0, 0, 1920, 1080, 0, C.bg); x.save(); x.translate(960, 540); x.scale(m.z, m.z); x.translate(-m.fx, -m.fy);
    cells.forEach((c) => { const l = c.i * U, y = c.j * U; if ((Math.abs(l + 60 - m.fx) - 60) * m.z > 960 || (Math.abs(y + 60 - m.fy) - 60) * m.z > 540) return; x.save(); x.translate(l, y); cell(c, t); x.restore(); }); x.restore();
    const f = span(t, 11.1, HIT + .02); if (f > 0 && f < 1) { const e = f * f * (3 - 2 * f), px = mix(2150, 960, e), py = 660 - 420 * Math.sin(Math.PI * Math.pow(e, .8)), r = 118; dot(px, py, r, C.coral); x.save(); x.translate(px, py); x.rotate((1 - e) * -2.4); x.scale(1.5, 1.5); x.translate(-60, -60); sign.play(C.white); x.restore(); }
  }

  /* ---------- 5. results, and 6. the logo ---------- */
  const TOP = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6, 7], FALL = 13.75, FUSE = 14.5, HOPS = 14.65, STEP = .085, RISE = 16.0, LINK = 16.35, KL = U / G.w;
  const barColour = (i) => i & 1 ? C.blue : C.navy;
  const spine = (side) => { const p = [], s = Math.sin(G.phi), c = Math.cos(G.phi), { A, B: b, La, Ls, h } = G, L0 = -(G.k + G.w), L1 = 2 * La + Ls + 70; for (let i = 0; i <= 400; i++) { const l = mix(L0, L1, i / 400); let q; if (l < 0) q = [A[0] + c * h - s * l, A[1] - s * h - c * l]; else if (l < La) { const a = -G.phi - l / h; q = [A[0] + Math.cos(a) * h, A[1] + Math.sin(a) * h]; } else if (l < La + Ls) q = [A[0] - h, A[1] + l - La]; else if (l < 2 * La + Ls) { const a = Math.PI - (l - La - Ls) / h; q = [b[0] + Math.cos(a) * h, b[1] + Math.sin(a) * h]; } else { const v = l - 2 * La - Ls; q = [b[0] + c * h + s * v, b[1] + s * h - c * v]; } p.push(side ? [2 * G.mid[0] - q[0], 2 * G.mid[1] - q[1]] : q); } return { p, at: (l) => clamp((l - L0) / (L1 - L0)) * 400, mid: La + Ls / 2, L0, L1 }; };
  const SPINE = [spine(0), spine(1)], LEN = MW.logo.LETTERS.map((d) => length(d) + 1);
  const layer = document.createElement('canvas'); layer.width = 1920; layer.height = 1080; const lx = layer.getContext('2d');
  function five(t) {
    box(0, 0, 1920, 1080, 0, C.bg);
    const leave = E(t, LINK, .55);
    for (let i = 0; i < 16; i++) {
      const drop = E(t, FALL + (15 - i) * .022, .6), fuse = E(t, FUSE + i * .02, .4), top = TOP[i] * U * mix(1, 1.32, P(t, RISE - .1 + i * .008, .4)), keep = i === 7 || i === 8, y0 = 1080 - (9 * U + (TOP[i] - 9) * U * drop);
      if (fuse < 1) { x.save(); x.beginPath(); x.rect(i * U, 0, U, 1080); x.clip(); for (let j = 0; j < 9; j++) { x.save(); x.translate(i * U, y0 + j * U); cell(cells[j * 16 + i], t); x.restore(); } x.restore(); }
      if (fuse <= 0) continue; const squash = 10 * Math.exp(-Math.max(0, t - HOPS - i * STEP) * 9) * (t > HOPS + i * STEP ? 1 : 0);
      if (!keep) { const h = (fuse < 1 ? TOP[i] * U * fuse : top) * (1 - E(t, LINK - .05 + Math.abs(i - 7.5) * .015, .42)) - squash; if (fuse < 1) box(i * U, 1080 - h, U + .6, h, 0, barColour(i)); else { const w = mix(U + .6, 96, E(t, FUSE + .45, .4)); box(i * U + 60 - w / 2, 1080 - h, w, h + 60, 48 * E(t, FUSE + .45, .4), barColour(i)); } continue; }
      const s = i === 7 ? 0 : 1, h = (fuse < 1 ? TOP[i] * U * fuse : top) - squash, n = E(t, FUSE + .45, .4), w = mix(mix(U + .6, 96, n), U, leave), cx = mix(i * U + 60, s ? 960 + (G.mid[0] - G.A[0] + G.h) * KL : 960 - (G.mid[0] - G.A[0] + G.h) * KL, leave), half = G.Ls * KL / 2;
      if (t < LINK + .55) box(cx - w / 2, mix(1080 - h, 540 - half, leave), w, mix(h + 60 * n, half * 2, leave), mix(48 * n, 60, leave), barColour(i));
    }
    // the ball climbs the bars, one per step, then leaves over the top
    const b = (t - HOPS) / STEP + 1; if (b > 0 && t < RISE + .6) { const i = Math.min(15, Math.floor(b)) - 1, f = b >= 16 ? 0 : b % 1, yt = (n) => n < 0 ? 1080 - U : 1080 - TOP[n] * U; let bx = mix(i * U + 60, (i + 1) * U + 60, f), by = mix(yt(i), yt(i + 1), f) - 90 * 4 * f * (1 - f) - 34; if (b >= 16) { bx = 1860; by = yt(15) - 34 - 1200 * inn(span(t, RISE - .08, RISE + .3)) + 14 * Math.sin(Math.PI * span(t, HOPS + 15 * STEP, RISE - .1)); } dot(bx, by, 34, C.coral); }
    if (t >= LINK + .55) logo(t);
  }
  function logo(t) {
    const go = E(t, LINK + .5, .85), fade = span(t, LINK + 1.0, LINK + 1.35), mv = E(t, 17.85, .8), k = mix(KL, .98, mv), ax = mix(G.mid[0], 500, mv), place = (c) => { c.translate(960 - ax * k, 540 - G.mid[1] * k); c.scale(k, k); };
    for (let s = 0; s < 2; s++) {
      const sp = SPINE[s], half = G.Ls / 2 - G.h, a = sp.at(mix(sp.mid - half, sp.L0, go)), b = sp.at(mix(sp.mid + half, sp.L1, go));
      for (let part = 0; part < 2; part++) { // the turn and the diagonal are revealed separately, so neither shows early
        const from = part ? a : Math.max(a, sp.at(-8)), to = part ? sp.at(8) : b; if (from >= to) continue;
        lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, 1920, 1080); place(lx);
        const g = lx.createLinearGradient(0, 77, 0, 142.5), flat = s ? C.navy : C.blue; g.addColorStop(0, tint(flat, C.blue, fade)); g.addColorStop(1, tint(flat, C.navy, fade));
        lx.fillStyle = part ? flat : g; lx.fill(MARK[s * 2 + part]);
        if (go < 1) { lx.globalCompositeOperation = 'destination-in'; lx.lineWidth = G.w + .8; lx.lineCap = lx.lineJoin = 'round'; lx.beginPath(); const pt = (q) => { const i = Math.min(399, Math.floor(q)), f = q - i; return [mix(sp.p[i][0], sp.p[i + 1][0], f), mix(sp.p[i][1], sp.p[i + 1][1], f)]; }; lx.moveTo(...pt(from)); for (let i = Math.ceil(from); i < to; i++) lx.lineTo(...sp.p[i]); lx.lineTo(...pt(to)); lx.stroke(); }
        x.drawImage(layer, 0, 0);
      }
    }
    x.save(); place(x); x.strokeStyle = C.navy; x.lineWidth = 30.7; x.lineCap = x.lineJoin = 'round';
    MW.logo.LETTERS.forEach((d, i) => { const e = O(t, 18.1 + i * .05, .6); if (e <= 0) return; x.setLineDash([LEN[i] * e, 9999]); x.stroke(new Path2D(d)); }); x.setLineDash([]); x.restore();
  }

  MW.story = { END, draw(ctx, t) { x = ctx; x.save(); if (t < 3) one(t); else if (t < 6.62) two(t); else if (t < GO + .8) three(t); else if (t < FALL) four(t); else five(t); x.restore(); } };
})();
