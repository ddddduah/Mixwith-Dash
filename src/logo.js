/* MIXWITH logo, rebuilt as geometry (fitted to the original PNG, same 1000x200 box).
   The mark is one ribbon drawn twice: the second copy is the first turned 180 degrees.
   Everything here is shared by the flat SVG logo and the 3D opening animation. */
(function () {
  const w = 34.3, h = w / 2;          // ribbon width, half width
  const phi = 0.334;                  // lean of the diagonal
  const A = [34.2, 44.22];            // centre of the top turn
  const B = [34.2, 155.66];           // centre of the bottom turn
  const k = 85.58;                    // straight length of the diagonal
  const gap = 7.23;                   // space between the interlocked ribbons
  const mid = [94.3, 99.886];         // centre of the mark
  const s = Math.sin(phi), c = Math.cos(phi);
  const nd = [c, -s], d = [s, c];     // diagonal: outward normal, direction
  const nb = [c, s], db = [s, -c];    // hook: outward normal, direction
  const at = (p, ...m) => m.reduce((q, [v, t]) => [q[0] + v[0] * t, q[1] + v[1] * t], p);
  const C = at(A, [nd, w], [d, k]);   // centre of the diagonal's round end

  const La = h * (Math.PI - phi), Ls = B[1] - A[1];
  // Where the diagonal ends, for a position v (-1 inner edge .. 1 outer edge) across the ribbon.
  const diagLen = (v) => { const q = w * (1 - v) / 2; return k + Math.sqrt(Math.max(0, w * w - q * q)); };
  // Where the hook ends: it stops `gap` away from the other end of the same ribbon.
  const hookLen = (v) => {
    const base = at(B, [nb, h + v * h]);
    const dist = (l) => {
      const p = at(base, [db, l]), r = [p[0] - A[0], p[1] - A[1]];
      return r[0] * d[0] + r[1] * d[1] < k ? -(r[0] * nd[0] + r[1] * nd[1]) : Math.hypot(p[0] - C[0], p[1] - C[1]) - w;
    };
    let lo = 0, hi = 90;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (dist(m) > gap) lo = m; else hi = m; }
    return lo;
  };

  // Two pieces per ribbon: the solid diagonal, and the turn + stem + hook that carries the fade.
  const pen = (turn) => {
    const f = (p) => (turn ? [2 * mid[0] - p[0], 2 * mid[1] - p[1]] : p).map((n) => n.toFixed(2)).join(' ');
    return { f, arc: (r, sweep, p) => `A${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${sweep} ${f(p)}` };
  };
  const diagonal = (turn) => {
    const { f, arc } = pen(turn);
    return 'M' + f(at(A, [d, -.6])) + 'L' + f(at(A, [d, k])) + arc(w, 0, at(C, [d, w])) + 'L' + f(at(A, [nd, w], [d, -.6])) + 'Z';
  };
  const stem = (turn) => {
    const { f, arc } = pen(turn);
    return ['M' + f(A), 'L' + f(at(A, [nd, w])), arc(w, 0, [A[0] - w, A[1]]),
      'L' + f([B[0] - w, B[1]]), arc(w, 0, at(B, [nb, w])),
      'L' + f(at(B, [nb, w], [db, hookLen(1)])), arc(w + gap, 1, at(A, [d, k], [nd, -gap])),
      'L' + f(at(B, [db, hookLen(-1)])), 'L' + f(B), 'Z'].join('');
  };

  // The wordmark is drawn as strokes, so each letter can write itself.
  const LETTERS = [
    'M250.35 137.85V72.55A10.6 10.6 0 0 1 268.45 65.05L303.9 100.6L339.35 65.05A10.6 10.6 0 0 1 357.45 72.55V137.85',
    'M398.9 137.85V61.95',
    'M439.5 61.95L529.15 137.85', 'M529.15 61.95L439.5 137.85',
    'M569.15 61.95V127.25A10.6 10.6 0 0 0 587.25 134.75L622.75 99.2L658.25 134.75A10.6 10.6 0 0 0 676.35 127.25V61.95',
    'M717.35 61.95V137.85',
    'M756.75 61.7H851.9', 'M804.6 61.7V137.85',
    'M890.85 61.95V137.85', 'M890.85 99.9H984.1', 'M984.1 61.95V137.85'
  ];

  let n = 0;
  const grad = (id) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="77" x2="0" y2="142.5"><stop offset="0" stop-color="#0086cd"/><stop offset="1" stop-color="#1b2d70"/></linearGradient>`;
  const markPaths = (fill, solid) => `<path d="${stem(false)}" fill="${fill}"/><path d="${diagonal(false)}" fill="${solid || '#0086cd'}"/><path d="${stem(true)}" fill="${fill}"/><path d="${diagonal(true)}" fill="${solid || '#1b2d70'}"/>`;
  const mark = (cls = '') => { const id = 'mwg' + (++n); return `<svg class="${cls}" viewBox="0 9 188.6 182" aria-hidden="true"><defs>${grad(id)}</defs>${markPaths(`url(#${id})`)}</svg>`; };
  const full = (cls = '') => { const id = 'mwg' + (++n); return `<svg class="${cls}" viewBox="0 0 1000 200" role="img" aria-label="MIXWITH"><defs>${grad(id)}</defs><g>${markPaths(`url(#${id})`)}</g><g fill="none" stroke="currentColor" stroke-width="30.7" stroke-linecap="round" stroke-linejoin="round">${LETTERS.map((p) => `<path d="${p}" pathLength="1"/>`).join('')}</g></svg>`; };
  const shape = (cls = '') => `<svg class="${cls}" viewBox="0 9 188.6 182" aria-hidden="true">${markPaths('currentColor', 'currentColor')}</svg>`;

  window.MW = { geo: { w, h, phi, A, B, k, gap, mid, La, Ls, diagLen, hookLen }, logo: { mark, full, shape, LETTERS } };
})();
