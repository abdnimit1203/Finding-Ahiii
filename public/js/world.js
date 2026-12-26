// Water, hills, sand, plants and rocks. Still things are drawn once per theme and reused.
const THEMES = {
  garden: {
    sky: ['#6fdcec', '#2f9ccb', '#1d5a92'], far: '#2a83b8', mid: '#1f6aa3', nearHill: '#1a5688', sand: ['#f8dfa4', '#e9bd7b', '#c98f52'], rock: ['#b9a7c9', '#7f6f9c', '#4b4070', '#6fb37a'],
    corals: ['#ff7f6b', '#ff9dbb', '#f7b548', '#2fb5a5', '#c77dff'], plants: ['#4f9f52', '#5bab6b', '#2f9d93', '#7fbf4d'], tall: [60, 150], front: 'rgb(12 52 84 / 0.8)',
    decor: 'coral', tint: [1.03, 1, 0.98], ray: [0.7, 1, 1], rays: 1, kelp: 1,
  },
  kelp: {
    sky: ['#a6e3a1', '#2f9a83', '#0d4148'], far: '#2b8a78', mid: '#1b6a62', nearHill: '#124e4e', sand: ['#d9cf9a', '#a89c62', '#6d6a43'], rock: ['#a5b08f', '#66775e', '#36483f', '#7fae4a'],
    corals: ['#e9a34b', '#d96c5f', '#7cc36a', '#3fae9a'], plants: ['#5d8f2f', '#7a9b34', '#3f7f3f', '#8fae3f'], tall: [120, 330], front: 'rgb(5 40 38 / 0.86)',
    decor: 'kelp', tint: [1.02, 1.03, 0.92], ray: [0.85, 1, 0.6], rays: 1.25, kelp: 2,
  },
  storm: {
    sky: ['#ffb27a', '#a65580', '#2c2358'], far: '#8a4a7d', mid: '#5f3a72', nearHill: '#41295c', sand: ['#d9a08a', '#9a6a78', '#5b3f5c'], rock: ['#c08a94', '#7a4d72', '#3b2648', '#a8624f'],
    corals: ['#ff9a6b', '#e05f7e', '#b05fd0'], plants: ['#7a4d72', '#94576b', '#5b3f73'], tall: [50, 130], front: 'rgb(28 12 40 / 0.85)',
    decor: 'wreck', tint: [1.06, 0.96, 0.98], ray: [1, 0.7, 0.5], rays: 0.9, kelp: 0.6,
  },
  abyss: {
    sky: ['#24508f', '#0f2458', '#060b26'], far: '#173a74', mid: '#112a5c', nearHill: '#0b1c44', sand: ['#5a6a9a', '#33406f', '#171f42'], rock: ['#6c7bb0', '#38447a', '#171d42', '#2fa79b'],
    corals: ['#39d6d0', '#7d8bff', '#ff7ad1', '#53ffa8'], plants: ['#2f6f9d', '#2fa79b', '#4a5fc0'], tall: [40, 120], front: 'rgb(2 5 20 / 0.9)',
    decor: 'spire', tint: [0.95, 0.99, 1.12], ray: [0.4, 0.65, 1], rays: 0.35, kelp: 0.6, lit: true,
  },
  lair: {
    sky: ['#6a3a8f', '#331a5e', '#0f0726'], far: '#4b2a78', mid: '#35205f', nearHill: '#22123f', sand: ['#8f6a9d', '#56397a', '#261540'], rock: ['#8d6bb0', '#50357c', '#22123f', '#c04f9d'],
    corals: ['#ff5fa8', '#a86bff', '#ff8a5f'], plants: ['#6b3f94', '#8a3f84'], tall: [40, 100], front: 'rgb(10 3 24 / 0.9)',
    decor: 'spire', tint: [1.05, 0.95, 1.08], ray: [1, 0.55, 0.9], rays: 0.5, kelp: 0.5, lit: true,
  },
};
const TILE = 1600;
const LAYER_H = 620;
const sceneryCache = {};

function hills(c, base, swings, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, LAYER_H);
  for (let x = 0; x <= TILE; x += 10) {
    let y = base;
    // Whole numbers of waves, so the picture repeats without a seam
    swings.forEach(([n, a, s]) => { y += Math.sin((x / TILE) * TAU * n + s) * a; });
    c.lineTo(x, y);
  }
  c.lineTo(TILE, LAYER_H);
  c.fill();
}
function paintDecor(c, kind, color, rnd, size) {
  c.fillStyle = c.strokeStyle = color;
  if (kind === 'coral') for (let i = 0; i < 7; i++) coral(c, 130 + i * 205 + rnd(-40, 40), LAYER_H - 130 * size, rnd(90, 170) * size, color, rnd);
  else if (kind === 'kelp') {
    for (let i = 0; i < 26; i++) {
      const x = 40 + i * 59 + rnd(-14, 14);
      const tall = rnd(300, 590) * size;
      c.beginPath();
      c.moveTo(x - 9, LAYER_H);
      for (let k = 0; k <= 12; k++) c.lineTo(x - 9 * (1 - k / 13) + Math.sin(k * 0.8 + i) * 12, LAYER_H - (tall * k) / 12);
      for (let k = 12; k >= 0; k--) c.lineTo(x + 9 * (1 - k / 13) + Math.sin(k * 0.8 + i) * 12, LAYER_H - (tall * k) / 12);
      c.fill();
      for (let k = 2; k < 12; k++) {
        const s = k % 2 ? 1 : -1;
        c.beginPath();
        c.ellipse(x + Math.sin(k * 0.8 + i) * 12 + s * 15, LAYER_H - (tall * k) / 12, 17, 6, s * -0.5, 0, TAU);
        c.fill();
      }
    }
  } else if (kind === 'spire') {
    for (let i = 0; i < 11; i++) {
      const x = 80 + i * 142 + rnd(-30, 30);
      const w = rnd(36, 80);
      const h = rnd(150, 420) * size;
      c.beginPath();
      c.moveTo(x - w, LAYER_H);
      c.quadraticCurveTo(x - w * 0.25, LAYER_H - h * 0.55, x + rnd(-14, 14), LAYER_H - h);
      c.quadraticCurveTo(x + w * 0.35, LAYER_H - h * 0.5, x + w, LAYER_H);
      c.fill();
    }
  } else if (kind === 'wreck') {
    for (const [x, turn, s] of [[330, -0.14, 1.1], [1120, 0.2, 0.85]]) {
      c.save();
      c.translate(x, LAYER_H - 120 * size);
      c.rotate(turn);
      c.scale(s * size, s * size);
      c.fill(new Path2D('M-230 -70 L-190 40 L170 40 L250 -110 L190 -78 L120 -70 L120 -96 L60 -96 L60 -64 Z'));
      c.lineWidth = 11;
      c.stroke(new Path2D('M-70 -60 L-70 -300 M60 -70 L60 -250 M-140 -230 L0 -240 M-120 -160 L-10 -166 M10 -190 L115 -186 M-70 -290 L-200 -70 M60 -240 L200 -90'));
      c.restore();
    }
    for (let i = 0; i < 4; i++) coral(c, 160 + i * 400, LAYER_H - 120 * size, 110 * size, color, rnd);
  }
}
/** Everything a theme needs: three far layers, a dark layer near the glass, sprites */
function scenery(name) {
  if (sceneryCache[name]) return sceneryCache[name];
  const T = THEMES[name];
  const rnd = seeded(name.length * 97 + 5);
  const layer = (paint, h = LAYER_H, ratio = 1) => {
    const [canvas, c] = sheet(TILE, h, ratio);
    c.lineCap = c.lineJoin = 'round';
    paint(c);
    return canvas;
  };
  const far = layer((c) => {
    paintDecor(c, T.decor, T.far, rnd, 0.95);
    hills(c, 450, [[2, 34, 1], [5, 13, 2]], T.far);
  });
  const mid = layer((c) => {
    paintDecor(c, T.decor === 'wreck' ? 'coral' : T.decor, T.mid, rnd, 0.72);
    hills(c, 510, [[3, 26, 0.4], [7, 10, 1]], T.mid);
  });
  const nearHill = layer((c) => {
    hills(c, 548, [[4, 18, 2.4], [9, 8, 0]], T.nearHill);
    if (T.lit) for (let i = 0; i < 40; i++) {
      c.fillStyle = pick(T.corals);
      c.globalAlpha = 0.8;
      c.beginPath();
      c.arc(rnd(10, TILE - 10), rnd(560, 612), rnd(1.5, 4), 0, TAU);
      c.fill();
    }
  });
  // Out of focus shapes close to the camera
  const front = layer((c) => {
    if ('filter' in c) c.filter = 'blur(7px)';
    c.fillStyle = T.front;
    for (const x of [180, 830, 1290]) {
      if (T.kelp >= 1) for (let i = 0; i < 4; i++) {
        const bx = x + i * 26;
        const tall = rnd(200, 420) * (T.kelp > 1 ? 1.2 : 0.7);
        c.beginPath();
        c.moveTo(bx - 15, LAYER_H);
        for (let k = 0; k <= 10; k++) c.lineTo(bx - 15 * (1 - k / 10.5) + Math.sin(k * 0.7 + i) * 22, LAYER_H - (tall * k) / 10);
        for (let k = 10; k >= 0; k--) c.lineTo(bx + 15 * (1 - k / 10.5) + Math.sin(k * 0.7 + i) * 22, LAYER_H - (tall * k) / 10);
        c.fill();
      }
      c.beginPath();
      c.ellipse(x + 40, LAYER_H + 14, 170, 76, 0, 0, TAU);
      c.fill();
    }
  }, LAYER_H, 0.6);
  const corals = T.corals.flatMap((color, i) => [90, 130].map((tall) => {
    const [canvas, c] = sheet(170, 160, 1.6);
    if (T.lit) { c.shadowColor = color; c.shadowBlur = 14; }
    coral(c, 85, 152, tall, color, seeded(11 + i * 7 + tall));
    c.shadowBlur = 0;
    c.globalCompositeOperation = 'source-atop';
    const g = c.createLinearGradient(0, 20, 0, 160);
    g.addColorStop(0, 'rgb(255 255 255 / 0.25)');
    g.addColorStop(1, 'rgb(20 10 60 / 0.35)');
    c.fillStyle = g;
    c.fillRect(0, 0, 170, 160);
    return canvas;
  }));
  const small = [
    (c) => shell(c, 30, 48, 13), (c) => snail(c, 30, 48, 10),
    (c) => starfish(c, 30, 36, 15, '#e8694a', '#fbbf9a', 0.3), (c) => starfish(c, 30, 36, 11, '#f59e4c', '#fde0b8', 0.9), (c) => rock(c, 30, 48, 30, '#a8a29e', '#78716c'),
  ].map((paint) => { const [canvas, c] = sheet(60, 60, 2); paint(c); return canvas; });
  return (sceneryCache[name] = {T, far, mid, nearHill, front, corals, small, rocks: makeRocks(...T.rock)});
}

const floorY = (x) => 700 + 9 * Math.sin(x / 170 + 1) + 5 * Math.sin(x / 63);

/** Corals, plants and small things along the floor of a level */
function plantFloor(L) {
  const T = THEMES[L.theme];
  const rnd = seeded(L.seed || 77);
  L.decos = [];
  L.plants = [];
  for (let x = 30; x < L.length + 400; x += rnd(60, 130)) {
    const roll = rnd(0, 1);
    if (roll < 0.34) L.decos.push({kind: 'coral', x, i: Math.floor(rnd(0, T.corals.length * 2 - 0.01)), s: rnd(0.7, 1.35), down: rnd(4, 20)});
    else if (roll < 0.62) L.decos.push({kind: 'small', x, i: Math.floor(rnd(0, 4.99)), s: rnd(0.7, 1.2), down: rnd(14, 40)});
    if (roll > 0.42) {
      const n = Math.round(rnd(2, 4));
      const color = T.plants[Math.floor(rnd(0, T.plants.length - 0.01))];
      const leafy = rnd(0, 1) > 0.6;
      for (let i = 0; i < n; i++) L.plants.push({x: x + i * (leafy ? 20 : 13), tall: rnd(...T.tall), wide: 6, color, phase: x + i, leafy});
    }
  }
  // Hiding places are thick kelp
  for (const h of L.hides) for (let x = h.x0; x < h.x1; x += 21) L.plants.push({x, tall: rnd(330, 520), wide: 9, color: x % 2 > 1 ? '#6f9a2c' : '#4f7f2f', phase: x * 0.3, leafy: rnd(0, 1) > 0.5, hide: true});
  L.plants.sort((a, b) => a.x - b.x);
}
function drawPlant(c, p) {
  const base = floorY(p.x) + 12;
  // Swimming past bends the plant
  const d = p.x - P.x;
  const push = Math.abs(d) < 60 && P.y > base - p.tall ? Math.sign(d || 1) * (1 - Math.abs(d) / 60) * 26 : 0;
  p.push = (p.push || 0) + (push - (p.push || 0)) * 0.12;
  const steps = p.tall > 200 ? 12 : 8;
  const bend = (k) => Math.sin(G.time * 1.1 + p.phase + k * 2.6) * (9 + p.tall * 0.03) * k + Math.sin(k * 9 + p.phase) * 4 * k + p.push * k;
  c.fillStyle = c.strokeStyle = p.color;
  if (p.leafy) {
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(p.x, base);
    for (let i = 1; i <= steps; i++) c.lineTo(p.x + bend(i / steps), base - (p.tall * i) / steps);
    c.stroke();
    c.beginPath();
    const leaves = Math.round(p.tall / 15);
    for (let i = 2; i <= leaves; i++) {
      const k = i / leaves;
      const x = p.x + bend(k);
      const y = base - p.tall * k;
      const long = 14 * (1.15 - k * 0.6);
      for (const s of [-1, 1]) {
        c.moveTo(x, y);
        c.quadraticCurveTo(x + s * long * 0.4, y - long, x + s * long * 1.1, y - long * 0.75);
        c.quadraticCurveTo(x + s * long * 0.9, y + long * 0.1, x, y);
      }
    }
    c.fill();
    return;
  }
  const half = (k) => p.wide * Math.sin(Math.PI * Math.min(1, 0.22 + k * 0.78));
  c.beginPath();
  c.moveTo(p.x - half(0), base);
  for (let i = 1; i <= steps; i++) c.lineTo(p.x + bend(i / steps) - half(i / steps), base - (p.tall * i) / steps);
  for (let i = steps - 1; i >= 0; i--) c.lineTo(p.x + bend(i / steps) + half(i / steps), base - (p.tall * i) / steps);
  c.fill();
  c.strokeStyle = 'rgb(255 255 255 / 0.2)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(p.x, base);
  for (let i = 1; i < steps; i++) c.lineTo(p.x + bend(i / steps), base - (p.tall * i) / steps);
  c.stroke();
}

function tileLayer(c, image, f, vw, vh, lift = 0) {
  const off = -((cam.x * f) % TILE);
  const y = vh - LAYER_H + (WH - (cam.y + vh)) * f + lift;
  for (let x = off; x < vw; x += TILE) c.drawImage(image, x, y, TILE + 1, LAYER_H);
}
/** Little far-away fish that only make the sea feel alive */
const school = Array.from({length: 26}, (_, i) => ({x: rand(0, 1700), y: rand(60, 420), v: rand(12, 34), s: rand(3, 7), p: i}));

function drawBack(c) {
  const S = scenery(G.level.theme);
  const vw = cam.w / cam.z;
  const vh = cam.h / cam.z;
  const g = c.createLinearGradient(0, 0, 0, vh);
  S.T.sky.forEach((color, i) => g.addColorStop(i / 2, color));
  c.fillStyle = g;
  c.fillRect(-20, -20, vw + 40, vh + 40);
  tileLayer(c, S.far, 0.18, vw, vh);
  c.fillStyle = S.T.nearHill;
  c.globalAlpha = 0.5;
  for (const f of school) {
    const x = ((f.x + G.time * f.v - cam.x * 0.28) % 1700 + 1700) % 1700 - 60;
    const y = f.y + Math.sin(G.time + f.p) * 8;
    c.beginPath();
    c.ellipse(x, y, f.s * 1.8, f.s * 0.8, 0, 0, TAU);
    c.moveTo(x - f.s * 1.4, y);
    c.lineTo(x - f.s * 2.8, y - f.s);
    c.lineTo(x - f.s * 2.8, y + f.s);
    c.fill();
  }
  c.globalAlpha = 1;
  tileLayer(c, S.mid, 0.36, vw, vh);
  tileLayer(c, S.nearHill, 0.6, vw, vh);
}
function drawFloor(c) {
  const T = THEMES[G.level.theme];
  const x0 = Math.floor((cam.x - 30) / 20) * 20;
  const x1 = cam.x + cam.w / cam.z + 40;
  for (const [drop, i] of [[0, 0], [26, 1]]) {
    const g = c.createLinearGradient(0, 690 + drop, 0, 770);
    g.addColorStop(0, T.sand[i]);
    g.addColorStop(1, T.sand[i + 1]);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x0, WH + 300);
    for (let x = x0; x <= x1; x += 20) c.lineTo(x, floorY(x) + drop + (drop ? Math.sin(x / 90 + 2) * 7 : 0));
    c.lineTo(x1, WH + 300);
    c.fill();
  }
}
const inView = (x, extra = 120) => x > cam.x - extra && x < cam.x + cam.w / cam.z + extra;
function drawDecos(c) {
  const S = scenery(G.level.theme);
  for (const d of G.level.decos) {
    if (!inView(d.x)) continue;
    const y = floorY(d.x) + d.down;
    if (d.kind === 'coral') c.drawImage(S.corals[d.i], d.x - 85 * d.s, y - 152 * d.s, 170 * d.s, 160 * d.s);
    else c.drawImage(S.small[d.i], d.x - 30 * d.s, y - 48 * d.s, 60 * d.s, 60 * d.s);
  }
}
function drawRocksOf(c) {
  const {rocks} = scenery(G.level.theme);
  for (const s of G.level.solids) {
    if (!inView(s.x, 160)) continue;
    const r = s.r * (s.crack ? 1.16 : 1.34);
    const wob = s.wob > 0 ? Math.sin(s.wob * 60) * 4 : 0;
    c.save();
    c.translate(s.x + wob, s.y);
    if (s.flip) c.scale(-1, 1);
    c.drawImage(rocks[s.crack ? 6 : s.v], -r, -r, r * 2, r * 2);
    c.restore();
  }
}
function drawFront(c) {
  const S = scenery(G.level.theme);
  tileLayer(c, S.front, 1.45, cam.w / cam.z, cam.h / cam.z, 40);
}

/* ---------- darkness ---------- */
const night = document.createElement('canvas');
const nightCtx = night.getContext('2d');
function drawDark(c, amount) {
  const w = Math.ceil(cam.w / 4);
  const h = Math.ceil(cam.h / 4);
  if (night.width !== w || night.height !== h) { night.width = w; night.height = h; }
  const n = nightCtx;
  n.setTransform(1, 0, 0, 1, 0, 0);
  n.globalCompositeOperation = 'copy';
  n.fillStyle = `rgb(2 4 18 / ${amount})`;
  n.fillRect(0, 0, w, h);
  n.globalCompositeOperation = 'destination-out';
  const k = (cam.z * w) / cam.w;
  for (const l of G.lights) {
    const x = (l.x - cam.x) * k;
    const y = (l.y - cam.y) * k;
    const r = l.r * k;
    n.globalAlpha = l.a || 1;
    n.drawImage(GLOWS.white, x - r, y - r, r * 2, r * 2);
    n.drawImage(GLOWS.white, x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4);
  }
  n.globalAlpha = 1;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(night, 0, 0, c.canvas.width, c.canvas.height);
  c.restore();
}
