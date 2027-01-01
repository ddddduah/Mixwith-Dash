/* ---------- 3D 장난감: 프로젝트마다 하나씩 ----------
   평소에는 같은 장면을 미리 그려 둔 그림이라 메모리와 CPU를 쓰지 않는다.
   마우스를 올리거나 끌 때, 할 일을 끝냈을 때만 실제 3D로 바뀌어 움직이고, 멈추면 그래픽 자원을 모두 돌려준다. */
const Toys = (() => {
  const names = ['stage', 'podium', 'mail', 'gift', 'clip', 'book', 'chart', 'cup'],
    thumbs = Object.fromEntries(names.map((n) => [n, 'toys/t-' + n + '.webp'])),
    host = document.getElementById('scene'),
    img = host.querySelector('img');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let now = '',
    live = null,
    wait = null,
    seen = true,
    hover = false,
    down = null,
    px = 0,
    drag = 0,
    vel = 0,
    nap = 0,
    hint = 0;
  /* 실제 3D. 그림과 같은 자세에서 시작해 같은 자세로 돌아온 뒤 끝난다 */
  const make3 = (T) => {
    T.ColorManagement.enabled = true;
    const R = new T.WebGLRenderer({ antialias: true, alpha: true });
    R.outputEncoding = T.sRGBEncoding;
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    const W = 0xffffff,
      ICE = 0xbcd3ff,
      SKY = 0x6fa2ff,
      DEEP = 0x14306e,
      SUN = 0xffcb3d,
      CORAL = 0xff7466,
      PINK = 0xffb0c2,
      SKIN = 0xffdcc2,
      mats = {};
    const M = (c) => mats[c] || (mats[c] = new T.MeshStandardMaterial({ color: c, roughness: 0.48 }));
    const put = (g, geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      const m = new T.Mesh(geo, M(c));
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      return m;
    };
    const box = (w, h, d, r = 0.09) => {
      r = Math.min(r, w / 2.1, h / 2.1, d / 2.1);
      const a = w / 2 - r,
        b = h / 2 - r,
        k = Math.min(r, a, b) * 0.6,
        s = new T.Shape();
      s.moveTo(-a + k, -b);
      s.lineTo(a - k, -b);
      s.quadraticCurveTo(a, -b, a, -b + k);
      s.lineTo(a, b - k);
      s.quadraticCurveTo(a, b, a - k, b);
      s.lineTo(-a + k, b);
      s.quadraticCurveTo(-a, b, -a, b - k);
      s.lineTo(-a, -b + k);
      s.quadraticCurveTo(-a, -b, -a + k, -b);
      const g = new T.ExtrudeGeometry(s, {
        depth: d - 2 * r,
        bevelEnabled: true,
        bevelSize: r,
        bevelThickness: r,
        bevelSegments: 4,
        curveSegments: 6,
      });
      g.center();
      return g;
    };
    const cyl = (a, b, h) => new T.CylinderGeometry(a, b, h, 40),
      ball = (r) => new T.SphereGeometry(r, 28, 20);
    const buddy = (g, c, x, y, z, s = 1, ry = 0) => {
      const b = new T.Group();
      put(b, new T.CapsuleGeometry(0.2, 0.2, 8, 20), c, 0, 0.3, 0);
      put(b, ball(0.25), SKIN, 0, 0.76, 0);
      for (const e of [-0.085, 0.085]) put(b, ball(0.03), DEEP, e, 0.79, 0.232);
      for (const e of [-0.15, 0.15]) put(b, ball(0.035), PINK, e, 0.71, 0.19).scale.z = 0.4;
      b.position.set(x, y, z);
      b.scale.setScalar(s);
      b.rotation.y = ry;
      b.userData = { y, p: x * 2 + z * 3 };
      g.add(b);
      (g.userData.b || (g.userData.b = [])).push(b);
    };
    const make = {
      stage(g) {
        put(g, box(3.3, 0.3, 2), W, 0, 0.15, -0.35);
        put(g, box(0.9, 0.15, 0.36), ICE, -0.9, 0.075, 0.8);
        put(g, box(3, 1.75, 0.16), DEEP, 0, 1.32, -1.05);
        put(g, box(2.76, 1.5, 0.08, 0.04), SKY, 0, 1.32, -0.96);
        put(g, box(1.3, 0.16, 0.05, 0.02), W, -0.5, 1.62, -0.9);
        put(g, box(0.9, 0.16, 0.05, 0.02), ICE, -0.7, 1.34, -0.9);
        put(g, ball(0.27), SUN, 0.8, 1.42, -0.9).scale.z = 0.3;
        put(g, box(0.5, 0.55, 0.36), SUN, 0.85, 0.58, -0.15);
        put(g, cyl(0.02, 0.02, 0.3), DEEP, 0.8, 0.95, -0.12, 0.3);
        put(g, ball(0.055), DEEP, 0.8, 1.1, -0.07);
        buddy(g, CORAL, 0.2, 0.3, -0.2, 0.95);
        for (const s of [-1, 1]) {
          put(g, cyl(0.05, 0.05, 2.4), ICE, s * 1.68, 1.2, -1);
          put(g, cyl(0.11, 0.19, 0.3), SUN, s * 1.6, 2.42, -0.86, 0.8, 0, s * 0.3);
        }
        [W, PINK, SUN].forEach((c, i) => {
          put(g, box(0.5, 0.1, 0.42, 0.04), DEEP, -0.75 + i * 0.75, 0.2, 1.3);
          buddy(g, c, -0.75 + i * 0.75, 0.2, 1.3, 0.68, Math.PI);
        });
      },
      podium(g) {
        put(g, box(2.9, 0.22, 1.9), W, 0, 0.11, 0);
        put(g, box(1.75, 1.2, 0.12), DEEP, -0.45, 1.35, -0.62);
        put(g, box(1.57, 1.02, 0.08, 0.03), W, -0.45, 1.35, -0.55);
        [0.35, 0.62, 0.5, 0.8].forEach((h, i) =>
          put(g, box(0.2, h, 0.08, 0.03), i % 2 ? SUN : SKY, -1 + i * 0.36, 0.92 + h / 2, -0.48),
        );
        for (const x of [-1.1, 0.2]) put(g, cyl(0.04, 0.05, 0.7), ICE, x, 0.5, -0.62);
        put(g, box(0.72, 0.95, 0.5), CORAL, 0.72, 0.68, 0.15);
        put(g, box(0.9, 0.1, 0.64, 0.04), W, 0.72, 1.2, 0.15, 0.18);
        put(g, cyl(0.02, 0.02, 0.34), DEEP, 0.95, 1.4, 0.1, 0.25);
        put(g, ball(0.07), DEEP, 0.95, 1.57, 0.15);
        buddy(g, SUN, 0.72, 0.42, -0.35, 1.12);
        put(g, cyl(0.24, 0.24, 0.24), SKY, -0.75, 0.34, 0.5);
        buddy(g, PINK, -0.75, 0.46, 0.5, 0.72, 2.7);
      },
      mail(g) {
        const e = new T.Group();
        put(e, box(1.95, 1.3, 0.07, 0.03), W, 0, 0.5, -0.02);
        put(e, box(1.2, 0.11, 0.05, 0.02), SKY, -0.15, 0.92, 0.03);
        put(e, box(0.7, 0.11, 0.05, 0.02), ICE, -0.4, 0.72, 0.03);
        put(e, box(2.4, 1.5, 0.34), ICE, 0, 0, 0.06);
        const s = new T.Shape();
        s.moveTo(-1.12, 0.68);
        s.lineTo(1.12, 0.68);
        s.quadraticCurveTo(0.2, -0.12, 0, -0.16);
        s.quadraticCurveTo(-0.2, -0.12, -1.12, 0.68);
        put(
          e,
          new T.ExtrudeGeometry(s, { depth: 0.03, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }),
          W,
          0,
          0,
          0.24,
        );
        put(e, cyl(0.2, 0.2, 0.1), CORAL, 0, -0.06, 0.33, Math.PI / 2);
        e.position.set(-0.1, 1, -0.1);
        e.rotation.set(-0.12, 0.12, 0.07);
        g.add(e);
        buddy(g, SUN, 0.98, 0, 0.75, 1.1, -0.3);
        put(g, box(0.44, 0.32, 0.08, 0.03), CORAL, 0.72, 0.5, 1.05, 0, -0.2, 0.2);
      },
      gift(g) {
        put(g, box(1.7, 1.25, 1.7), W, -0.15, 0.63, -0.1);
        put(g, box(1.88, 0.34, 1.88), SKY, -0.15, 1.38, -0.1);
        put(g, box(0.32, 1.27, 1.74, 0.03), CORAL, -0.15, 0.63, -0.1);
        put(g, box(1.74, 1.27, 0.32, 0.03), CORAL, -0.15, 0.63, -0.1);
        put(g, box(0.34, 0.37, 1.92, 0.03), CORAL, -0.15, 1.38, -0.1);
        put(g, box(1.92, 0.37, 0.34, 0.03), CORAL, -0.15, 1.38, -0.1);
        for (const s of [-1, 1]) {
          const t = put(
            g,
            new T.TorusGeometry(0.26, 0.09, 14, 30),
            SUN,
            -0.15 + s * 0.27,
            1.78,
            -0.1,
            0,
            0.3 * s,
            s * 0.5,
          );
          t.scale.y = 0.75;
        }
        put(g, ball(0.14), SUN, -0.15, 1.68, -0.08);
        buddy(g, PINK, 1.12, 0, 0.6, 1.15, -0.3);
      },
      clip(g) {
        const e = new T.Group();
        put(e, box(1.75, 2.3, 0.16), SUN);
        put(e, box(1.5, 1.95, 0.08, 0.03), W, 0, -0.08, 0.1);
        put(e, box(0.75, 0.26, 0.2), DEEP, 0, 1.12, 0.1);
        [0.5, 0.05, -0.4].forEach((y, i) => {
          put(e, box(0.24, 0.24, 0.08, 0.03), i < 2 ? SKY : ICE, -0.48, y, 0.15);
          put(e, box(0.75 - i * 0.1, 0.11, 0.06, 0.02), ICE, 0.16 - i * 0.05, y, 0.15);
        });
        e.position.set(-0.2, 1.18, -0.15);
        e.rotation.set(-0.16, 0.15, 0);
        g.add(e);
        buddy(g, CORAL, 0.95, 0, 0.6, 1.15, -0.3);
        const p = new T.Group();
        put(p, cyl(0.07, 0.07, 0.9), SKY);
        put(p, cyl(0.07, 0.005, 0.2), SKIN, 0, -0.55);
        put(p, cyl(0.075, 0.075, 0.12), PINK, 0, 0.5);
        p.position.set(1.42, 0.66, 0.6);
        p.rotation.z = -0.15;
        g.add(p);
      },
      book(g) {
        [
          [CORAL, 0, 0.12, 2.1],
          [SKY, 0.05, -0.18, 2],
          [SUN, -0.05, 0.1, 1.8],
        ].forEach(([c, x, r, w], i) => {
          const y = 0.24 + i * 0.44;
          put(g, box(w - 0.12, 0.28, 1.3, 0.03), W, x + 0.05, y, 0, 0, r);
          put(g, box(w, 0.09, 1.45, 0.04), c, x, y + 0.17, 0, 0, r);
          put(g, box(w, 0.09, 1.45, 0.04), c, x, y - 0.17, 0, 0, r);
          put(g, box(0.1, 0.42, 1.45, 0.04), c, x - (Math.cos(r) * w) / 2, y, (Math.sin(r) * w) / 2, 0, r);
        });
        buddy(g, PINK, 0, 1.32, 0, 1.1);
        put(g, box(0.42, 0.5, 0.07, 0.03), W, 0, 1.62, 0.36, -0.3);
      },
      chart(g) {
        put(g, box(2.9, 0.22, 1.5), W, 0, 0.11, 0);
        [
          [0.7, ICE],
          [1.15, SKY],
          [1.6, SUN],
        ].forEach(([h, c], i) => put(g, box(0.62, h, 0.62), c, -0.9 + i * 0.82, 0.2 + h / 2, -0.12));
        buddy(g, CORAL, 0.74, 1.8, -0.12, 0.95);
        put(g, cyl(0.02, 0.02, 0.7), DEEP, 1.02, 2.3, -0.05);
        put(g, box(0.42, 0.28, 0.04, 0.015), CORAL, 1.23, 2.5, -0.05);
        buddy(g, PINK, -0.55, 0.22, 0.52, 0.75);
      },
      cup(g) {
        put(g, cyl(0.72, 0.54, 1.45), W, 0, 0.73, 0);
        put(g, cyl(0.695, 0.61, 0.6), SKY, 0, 0.78, 0);
        put(g, cyl(0.78, 0.78, 0.14), CORAL, 0, 1.5, 0);
        put(g, cyl(0.64, 0.7, 0.14), CORAL, 0, 1.62, 0);
        buddy(g, SUN, 1.05, 0, 0.4, 1.1, -0.35);
      },
    };
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(30, 1, 0.1, 50);
    scene.add(new T.HemisphereLight(0xffffff, 0x86adff, 0.72));
    const sun = new T.DirectionalLight(0xfff4e6, 0.85);
    sun.position.set(-3.5, 6, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3 });
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);
    const pivot = new T.Group();
    scene.add(pivot);
    const base = new T.Group();
    scene.add(base);
    put(base, cyl(2.35, 2.45, 0.26), 0x4f88fb, 0, -0.14, 0);
    put(base, cyl(2.6, 2.66, 0.12), 0x3c78f5, 0, -0.3, 0);
    const cache = {},
      get = (n) => {
        if (!cache[n]) {
          const g = new T.Group();
          make[n](g);
          cache[n] = g;
        }
        return cache[n];
      };
    const bits = [...Array(44)].map((_, i) => {
      const m = new T.Mesh(box(0.13, 0.13, 0.05, 0.02), M([W, SUN, PINK, CORAL, ICE][i % 5]));
      m.visible = false;
      scene.add(m);
      return m;
    });
    let cur = null,
      curN = '',
      next = '',
      pop = 1,
      party = -9,
      raf = 0,
      last = performance.now(),
      a = 0,
      rest = false,
      on = true;
    const swap = (n) => {
      if (cur) pivot.remove(cur);
      cur = get(n);
      curN = n;
      pivot.add(cur);
    };
    const size = () => {
      const w = host.clientWidth,
        h = host.clientHeight;
      if (!w || !on) return;
      R.setSize(w, h, false);
      cam.aspect = w / h;
      cam.position.set(0, 3.1, Math.max(10.2, 11.2 / Math.min(1.1, w / h)));
      cam.lookAt(0, 1.02, 0);
      cam.updateProjectionMatrix();
      draw(last / 1000);
    };
    function draw(t) {
      if (!cur) return;
      const since = t - party,
        hop = since < 1.7 && since >= 0,
        m = a * a * (3 - 2 * a);
      pivot.rotation.y = -0.2 * (1 - m) + m * (Math.sin(t * 0.55) * 0.24 + drag + px * 0.18);
      const k = pop < 0.5 ? 1 - pop * 2 : 1 + Math.sin((pop - 0.5) * 2 * Math.PI * 1.5) * 0.16 * (1 - pop);
      pivot.scale.setScalar(Math.max(0.001, pop < 0.5 ? k : k * Math.min(1, (pop - 0.5) * 5)));
      for (const b of cur.userData.b || []) {
        const u = b.userData;
        b.position.y =
          u.y +
          m *
            (hop
              ? Math.abs(Math.sin(since * 7.4 + u.p)) * 0.5 * (1 - since / 1.7)
              : Math.max(0, Math.sin(t * 2.1 + u.p)) * 0.045);
        b.rotation.z = m * Math.sin(t * 1.7 + u.p) * 0.05;
      }
      bits.forEach((c, i) => {
        c.visible = hop;
        if (!hop) return;
        const q = i * 2.4,
          s = 1 + (i % 7) * 0.28;
        c.position.set(
          Math.cos(q) * s * since * 1.25,
          1.4 + (3.3 + (i % 5) * 0.5) * since - 3.6 * since * since,
          Math.sin(q) * s * since * 0.9,
        );
        c.rotation.set(since * (5 + (i % 4)), since * 6, i);
      });
      R.render(scene, cam);
    }
    function loop(ms) {
      raf = 0;
      if (!on) return;
      const dt = Math.min(0.05, Math.max(0, (ms - last) / 1000));
      last = ms;
      if (next) {
        pop += dt * 2.6;
        if (pop >= 0.5 && curN !== next) swap(next);
        if (pop >= 1) {
          pop = 1;
          next = '';
        }
      }
      a = rest && !next && ms / 1000 - party > 1.7 ? Math.max(0, a - dt * 2.2) : Math.min(1, a + dt * 2.2);
      if (down === null) {
        drag += vel;
        vel *= 0.93;
        drag *= 0.985;
      }
      draw(ms / 1000);
      if (rest && !a) return end();
      raf = requestAnimationFrame(loop);
    }
    const ro = new ResizeObserver(size);
    const end = () => {
      if (!on) return;
      on = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.classList.remove('live');
      const all = new Set();
      for (const g of [scene, ...Object.values(cache)])
        g.traverse((o) => {
          if (o.geometry) all.add(o.geometry);
        });
      all.forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      sun.shadow.map && sun.shadow.map.dispose();
      R.dispose();
      R.forceContextLoss();
      R.domElement.remove();
      live = null;
      drag = vel = 0;
    };
    swap(now);
    host.append(R.domElement);
    size();
    host.classList.add('live');
    ro.observe(host);
    raf = requestAnimationFrame(loop);
    return {
      show(n) {
        if ((next || curN) === n) return;
        next = n;
        pop = 0;
      },
      cheer() {
        party = last / 1000;
      },
      rest(v) {
        rest = v;
      },
      end,
    };
  };
  const wake = () => {
    clearTimeout(nap);
    if (still || !seen || document.hidden || !now) return Promise.resolve(null);
    if (live) {
      live.rest(false);
      return Promise.resolve(live);
    }
    return (
      wait ||
      (wait = self.THREE
        ? Promise.resolve()
        : new Promise((ok, no) => {
            const e = document.createElement('script');
            e.src = 'https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js';
            e.onload = ok;
            e.onerror = no;
            document.head.append(e);
          }))
    )
      .then(
        () => {
          if (!live && seen && !document.hidden) live = make3(THREE);
          return live;
        },
        () => {
          wait = null;
          return null;
        },
      )
      .catch(() => null);
  };
  const sleep = (ms) => {
    clearTimeout(nap);
    nap = setTimeout(() => {
      if (!hover && down === null && live) live.rest(true);
    }, ms);
  };
  new IntersectionObserver((e) => {
    seen = e[0].isIntersecting;
    if (!seen && live) live.end();
  }).observe(host);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && live) live.end();
  });
  host.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    hover = true;
    hint = setTimeout(wake, 140);
  });
  host.addEventListener('pointerleave', () => {
    hover = false;
    clearTimeout(hint);
    sleep(1200);
  });
  host.addEventListener('pointerdown', (e) => {
    down = e.clientX;
    host.setPointerCapture(e.pointerId);
    wake();
  });
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    if (e.pointerType === 'mouse') px = ((e.clientX - r.left) / r.width) * 2 - 1;
    if (down !== null) {
      vel = (e.clientX - down) * 0.011;
      drag += vel;
      down = e.clientX;
    }
  });
  for (const x of ['pointerup', 'pointercancel', 'lostpointercapture'])
    host.addEventListener(x, () => {
      if (down !== null) {
        down = null;
        sleep(2600);
      }
    });
  img.addEventListener('animationend', () => img.classList.remove('pop'));
  return {
    names,
    thumbs,
    show(n) {
      if (!names.includes(n)) n = 'cup';
      if (n === now) return;
      const first = !now;
      now = n;
      const src = 'toys/' + n + '.webp';
      if (live) {
        live.show(n);
        img.src = src;
        return;
      }
      img.onload = () => {
        img.hidden = false;
        if (!first && !still) {
          img.classList.remove('pop');
          void img.offsetWidth;
          img.classList.add('pop');
        }
      };
      img.src = src;
    },
    cheer() {
      wake().then((l) => {
        if (l) {
          l.cheer();
          sleep(2000);
        }
      });
    },
  };
})();
