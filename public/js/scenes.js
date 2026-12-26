// Figures and pictures that belong to the story: Ahi, her cage, the memory, the beach.
function makeAhi(x, y) {
  return {
    x, y, face: -1, mood: 'open', stroke: 0, pose: 'swim', to: null, speed: 150, tilt: 0,
    upd(dt) {
      let v = 0;
      if (this.to) {
        const dx = this.to.x - this.x;
        const dy = this.to.y - this.y;
        const d = Math.hypot(dx, dy);
        v = Math.min(this.speed, d * 3);
        if (d > 3) { this.x += (dx / d) * v * dt; this.y += (dy / d) * v * dt; }
      }
      this.stroke += dt * (3 + v * 0.032);
    },
    draw(c) {
      G.lights.push({x: this.x, y: this.y, r: 200, a: 0.9});
      c.save();
      c.translate(this.x, this.y + Math.sin(G.time * 1.9) * 4);
      c.scale(this.face, 1);
      c.scale(27, 27);
      if (this.pose === 'sit') drawSitting(c, PINK, this.mood, G.time);
      else drawSwimming(c, PINK, {mood: this.mood, stroke: this.stroke, t: G.time});
      c.restore();
    },
  };
}
/** The glass bubble that keeps Ahi */
function makeCage(x, y) {
  return {
    x, y, mood: 'sad', cracks: 0, broken: false,
    upd() {},
    draw(c) {
      if (this.broken) return;
      const by = this.y + Math.sin(G.time * 1.3) * 7;
      G.lights.push({x: this.x, y: by, r: 230});
      glow(c, this.x, by, 120, 'pink', 0.5);
      c.save();
      c.translate(this.x - 3, by + 4);
      c.scale(-25, 25);
      drawSitting(c, PINK, this.mood, G.time);
      c.restore();
      c.save();
      c.translate(this.x, by);
      const g = c.createRadialGradient(0, 0, 20, 0, 0, 56);
      g.addColorStop(0, 'rgb(255 255 255 / 0.02)');
      g.addColorStop(1, 'rgb(230 200 255 / 0.42)');
      c.fillStyle = g;
      c.strokeStyle = 'rgb(255 255 255 / 0.85)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(0, 0, 55, 0, TAU);
      c.fill();
      c.stroke();
      pen(c).oval(-24, -30, 13, 6, 'rgb(255 255 255 / 0.75)', -0.7);
      if (this.cracks > 0) pen(c).line('M-50 -20 L-28 -10 L-34 10 L-12 22 M-28 -10 L-8 -20', 2.5, '#fff');
      if (this.cracks > 1) pen(c).line('M52 10 L26 4 L30 -18 L8 -34 M26 4 L16 30 L-4 50 M16 30 L36 40', 2.5, '#fff');
      c.restore();
      drawArm(c, this.x + 10, this.y - 210, 170, 34, (p) => Math.PI / 2 + Math.sin(p * 4 + G.time) * 0.15, '#5b21b6');
    },
  };
}
const fishActor = (art, x, y, size = 24) => ({
  x, y, size, face: 1, to: null, t: rand(0, 5), speed: 200, leap: 0,
  upd(dt) {
    this.t += dt;
    if (!this.to) return;
    const dx = this.to.x - this.x;
    const dy = this.to.y - this.y;
    const d = Math.hypot(dx, dy);
    if (d > 3) { const v = Math.min(this.speed, d * 3); this.x += (dx / d) * v * dt; this.y += (dy / d) * v * dt; }
  },
  draw(c) { drawFishAt(c, fishArt[art], this.x, this.y + Math.sin(this.t * 2) * 6, this.size, this.face, this.t); G.lights.push({x: this.x, y: this.y, r: 110, a: 0.8}); },
});
const babyOcto = (x, y) => ({
  x, y, mood: 'cry', t: 0, crown: true,
  upd(dt) { this.t += dt; },
  draw(c) {
    const by = this.y + Math.sin(this.t * 2) * 6;
    G.lights.push({x: this.x, y: by, r: 170});
    for (let i = 0; i < 6; i++) drawArm(c, this.x + (i - 2.5) * 7, by + 12, 34, 10, (p) => Math.PI / 2 - (i - 2.5) * 0.3 - (i - 2.5) * p * 0.5 + Math.sin(this.t * 3 + i) * 0.3, '#d977d0', '#b558b8', '#ffe1f7');
    c.save();
    c.translate(this.x, by);
    c.scale(23, 23);
    drawOctopusHead(c, {t: this.t, mood: this.mood, baby: true, crown: this.crown});
    c.restore();
  },
});
const whaleActor = (x, y, size = 330) => ({
  x, y, size, t: 0, to: null, speed: 90, face: 1,
  upd(dt) {
    this.t += dt;
    if (this.to) { const d = this.to.x - this.x; const v = clamp(d * 1.2, -this.speed, this.speed); this.x += v * dt; this.y = glide(this.y, this.to.y, 0.8, dt); }
    if (Math.random() < dt * 3) part('glow', this.x + rand(-1, 1) * this.size, this.y + rand(-0.3, 0.3) * this.size, {color: 'blue', r: rand(8, 22), life: 2.2});
  },
  draw(c) {
    G.lights.push({x: this.x + this.size * 0.3, y: this.y, r: this.size * 1.5}, {x: this.x - this.size * 0.5, y: this.y, r: this.size, a: 0.8});
    glow(c, this.x, this.y, this.size * 1.3, 'blue', 0.35);
    c.save();
    c.translate(this.x, this.y + Math.sin(this.t * 0.8) * 8);
    c.scale(this.size * this.face, this.size);
    drawWhale(c, this.t, this.t % 5 > 4.8);
    c.restore();
  },
});

/* ---------- the beach ---------- */
const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const SKIES = [
  [[98, 172, 214], [255, 214, 150], [255, 186, 110]],
  [[84, 88, 160], [255, 140, 110], [255, 190, 92]],
  [[34, 28, 84], [140, 60, 120], [255, 120, 84]],
  [[10, 12, 44], [34, 30, 84], [96, 56, 118]],
];
const Beach = {
  t: 0, lift: 0, sun: 0, hero: {x: -80, pose: 'walk', face: 1, mood: 'open'}, ahi: {x: -170, pose: 'walk', face: 1, mood: 'happy'}, lean: 0, friends: 0, heart: 0, towel: 0, zoom: 1.12,
  stars: Array.from({length: 120}, () => [Math.random(), Math.random(), rand(0.5, 1.8), rand(0, 6)]),
  reset() {
    Object.assign(this, {t: 0, sun: 0, lean: 0, friends: 0, heart: 0, towel: 0, zoom: 1.12});
    this.hero = {x: -60, pose: 'walk', face: 1, mood: 'open'};
    this.ahi = {x: -150, pose: 'walk', face: 1, mood: 'happy'};
  },
  upd(dt) {
    this.t += dt;
    // Words cover the lower part, so the picture moves up
    this.lift = glide(this.lift, Talk.open ? Math.min(0.2, (Talk.height / cssH) * 0.6) : 0, 2.5, dt);
    if (Math.random() < dt * 0.28) sfx(['wave1', 'wave2', 'wave4'], {vol: 0.35, pan: rand(-0.5, 0.5)});
  },
  draw(c) {
    const w = cam.w;
    const h = cam.h;
    const {t} = this;
    c.save();
    c.translate(w / 2, h * 0.62);
    c.scale(this.zoom, this.zoom);
    c.translate(-w / 2, -h * 0.62 - this.lift * h);
    const k = clamp(this.sun, 0, 1) * 3;
    const i = Math.min(2, Math.floor(k));
    const sky = SKIES[i].map((col, j) => mix(col, SKIES[i + 1][j], k - i));
    const hz = h * 0.56;
    const rgb = (col, a = 1) => `rgb(${col.join(' ')} / ${a})`;
    let g = c.createLinearGradient(0, 0, 0, hz);
    sky.forEach((col, j) => g.addColorStop([0, 0.62, 1][j], rgb(col)));
    c.fillStyle = g;
    c.fillRect(-60, -60, w + 120, hz + 61);

    const dusk = clamp((this.sun - 0.6) / 0.4, 0, 1);
    if (dusk > 0) for (const [sx, sy, r, p] of this.stars) {
      c.globalAlpha = dusk * (0.55 + Math.sin(t * 2 + p) * 0.4) * (1 - sy * 0.6);
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(sx * w, sy * hz * 0.9, r, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
    // Stars that join into a heart
    if (this.heart > 0) {
      const cx = w * 0.5;
      const cy = hz * 0.36;
      const at = (a) => [cx + 5.2 * 16 * Math.sin(a) ** 3, cy - 5.2 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
      c.strokeStyle = `rgb(255 190 220 / ${0.45 * this.heart})`;
      c.lineWidth = 1.5;
      c.beginPath();
      for (let a = 0; a <= TAU * this.heart; a += 0.1) c.lineTo(...at(a));
      c.stroke();
      for (let n = 0; n < 16; n++) {
        const a = (n / 16) * TAU;
        if (a > TAU * this.heart) break;
        const [x, y] = at(a);
        glow(c, x, y, 20 + Math.sin(t * 3 + n) * 5, 'pink', 0.95);
        glow(c, x, y, 7, 'white', 1);
      }
    }

    const sx = w * 0.5;
    const sy = lerp(hz - 165, hz + 62, clamp(this.sun / 0.78, 0, 1));
    glow(c, sx, Math.min(sy, hz + 8), 330, 'gold', 0.75 * (1 - dusk));
    glow(c, sx, Math.min(sy, hz), 620, 'red', 0.3 * (1 - dusk));
    c.save();
    c.beginPath();
    c.rect(-60, -60, w + 120, hz + 60);
    c.clip();
    g = c.createLinearGradient(0, sy - 54, 0, sy + 54);
    g.addColorStop(0, '#fff3b8');
    g.addColorStop(1, '#ff7a4d');
    pen(c).oval(sx, sy, 54, 54, g);
    c.restore();
    // Clouds
    for (const [cx, cy, cw, v] of [[0.14, 0.2, 170, 5], [0.76, 0.12, 220, 4], [0.4, 0.34, 150, 7], [0.93, 0.4, 170, 6], [0.05, 0.47, 130, 5]]) {
      const x = ((cx * w + t * v + 260) % (w + 520)) - 260;
      c.fillStyle = rgb(mix(sky[1], [255, 236, 224], 0.55 * (1 - dusk * 0.8)), 0.6);
      for (const [ox, oy, r] of [[-0.5, 0, 0.12], [-0.2, -0.05, 0.17], [0.1, -0.03, 0.15], [0.42, 0.01, 0.1]]) {
        c.beginPath();
        c.ellipse(x + ox * cw, cy * hz + oy * cw, r * cw * 1.8, r * cw * 0.62, 0, 0, TAU);
        c.fill();
      }
    }
    // Gulls
    c.strokeStyle = rgb(mix(sky[0], [20, 16, 50], 0.6), 0.9 * (1 - dusk));
    c.lineWidth = 2.4;
    c.lineCap = 'round';
    for (let n = 0; n < 5; n++) {
      const x = ((n * 97 + t * (22 + n * 3)) % (w + 200)) - 100;
      const y = hz * (0.2 + n * 0.06) + Math.sin(t * 0.8 + n) * 14;
      const f = Math.sin(t * 5 + n * 1.7) * 6;
      c.beginPath();
      c.moveTo(x - 14, y - f);
      c.quadraticCurveTo(x - 6, y - 5, x, y);
      c.quadraticCurveTo(x + 6, y - 5, x + 14, y - f);
      c.stroke();
    }

    // Sea
    g = c.createLinearGradient(0, hz, 0, h * 0.8);
    g.addColorStop(0, rgb(mix(sky[2], [40, 60, 130], 0.35)));
    g.addColorStop(0.3, rgb(mix(sky[1], [24, 60, 120], 0.55)));
    g.addColorStop(1, rgb(mix(sky[0], [30, 130, 160], 0.45)));
    c.fillStyle = g;
    c.fillRect(-60, hz, w + 120, h);
    for (let n = 0; n < 34; n++) {
      const d = n / 34;
      const y = hz + 3 + d * d * h * 0.24;
      const spread = 40 + d * 170;
      const x = sx + Math.sin(n * 12.9 + t * (0.7 + (n % 5) * 0.12)) * spread * 0.6;
      const len = (14 + d * 60) * (0.6 + 0.4 * Math.sin(t * 2.3 + n * 2));
      c.fillStyle = `rgb(255 ${Math.round(226 - dusk * 40)} ${Math.round(170 + dusk * 60)} / ${(0.62 - d * 0.35) * (1 - dusk * 0.55)})`;
      c.beginPath();
      c.ellipse(x, y, Math.max(3, len), 1.2 + d * 2, 0, 0, TAU);
      c.fill();
    }
    if (this.friends > 0) this.drawSeaFriends(c, w, hz);

    // Sand, with waves that come and go
    const shore = (x, lag) => h * 0.735 + Math.sin(x / 150 + lag) * 9 + Math.sin(t * 0.62 - lag) * 13;
    const strip = (lag, color, extra = 0) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(-60, h + 300);
      for (let x = -60; x <= w + 60; x += 20) c.lineTo(x, shore(x, lag) + extra);
      c.lineTo(w + 60, h + 300);
      c.fill();
    };
    strip(0, `rgb(255 246 235 / ${0.85 - dusk * 0.4})`);
    const wet = mix([176, 124, 96], [52, 36, 74], dusk);
    const dry = mix([250, 206, 146], [94, 66, 104], dusk);
    strip(0, rgb(wet), 6);
    c.fillStyle = rgb(dry);
    c.beginPath();
    c.moveTo(-60, h + 300);
    for (let x = -60; x <= w + 60; x += 20) c.lineTo(x, h * 0.79 + Math.sin(x / 210 + 1) * 7);
    c.lineTo(w + 60, h + 300);
    c.fill();
    const rnd = seeded(5);
    for (let n = 0; n < 70; n++) {
      c.fillStyle = n % 3 ? 'rgb(120 70 60 / 0.25)' : 'rgb(255 240 215 / 0.35)';
      c.beginPath();
      c.ellipse(rnd(0, w), rnd(h * 0.82, h), rnd(1.5, 5), rnd(1, 2.4), 0, 0, TAU);
      c.fill();
    }
    starfish(c, w * 0.2, h * 0.93, 13, '#e8694a', '#fbbf9a', 0.3);
    shell(c, w * 0.72, h * 0.95, 11);

    const shade = `rgb(${mix([255, 170, 120], [70, 50, 130], dusk).join(' ')} / ${0.14 + dusk * 0.2})`;
    const figure = (o, colors) => {
      const y = h * 0.86;
      c.save();
      c.translate(o.x, y);
      const s = 39;
      if (o.pose === 'walk') {
        const step = Math.abs(Math.sin(t * 5 + o.x * 0.02));
        c.translate(0, -8 - step * 3);
        c.scale(s * o.face, s);
        pen(c).oval(0, 0.98, 1, 0.1, 'rgb(60 20 40 / 0.3)');
        c.rotate(Math.sin(t * 5) * 0.03);
        drawSwimming(c, colors, {mood: o.mood, stroke: t * 5, t, crawl: true});
      } else if (o.pose === 'front') {
        c.translate(0, -s * 0.72);
        c.scale(s * o.face, s);
        drawSitting(c, colors, o.mood, t);
      } else {
        c.translate(0, -s * 0.72);
        c.scale(s, s);
        drawFromBehind(c, colors, o === this.hero ? this.lean : -this.lean, t);
      }
      c.restore();
    };
    figure(this.hero, this.towel ? GREEN_BARE : GREEN);
    figure(this.ahi, PINK);
    if (this.towel) {
      // One towel around both of them
      const x0 = this.hero.x - 36;
      const x1 = this.ahi.x + 36;
      const y = h * 0.86;
      c.globalAlpha = this.towel;
      const cloth = new Path2D(`M${x0} ${y - 30} Q${(x0 + x1) / 2} ${y - 46} ${x1} ${y - 30} L${x1 + 5} ${y + 2} Q${(x0 + x1) / 2} ${y + 14} ${x0 - 5} ${y + 2} Z`);
      c.fillStyle = '#f8fafc';
      c.fill(cloth);
      c.strokeStyle = '#7d8fa3';
      c.lineWidth = 2;
      c.stroke(cloth);
      c.strokeStyle = '#6f9fcb';
      c.lineWidth = 2.6;
      for (const d of [-8, -2]) { c.beginPath(); c.moveTo(x0 - 4, y + d); c.quadraticCurveTo((x0 + x1) / 2, y + d + 13, x1 + 4, y + d); c.stroke(); }
      c.globalAlpha = 1;
    }
    if (this.friends > 0) this.drawSandFriends(c, w, h);
    // Palm in the corner
    const sway = Math.sin(t * 0.7) * 0.03;
    c.save();
    c.translate(-14, h + 20);
    c.rotate(sway * 0.4);
    const dark = rgb(mix([74, 38, 48], [18, 10, 36], dusk));
    c.strokeStyle = c.fillStyle = dark;
    c.lineWidth = 24;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(40, -h * 0.45, 96, -h * 0.76);
    c.stroke();
    c.translate(96, -h * 0.76);
    for (let n = 0; n < 8; n++) {
      c.save();
      c.rotate(-2.9 + n * 0.52 + sway * (2 + n * 0.3));
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(90, -42, 178, 34);
      for (let q = 8; q >= 0; q--) { c.lineTo(q * 21 + 8, 24 - Math.sin((q / 8) * Math.PI) * 26 + q * 1.4 + 17); c.lineTo(q * 21, -Math.sin((q / 8) * Math.PI) * 25 + q * 3.6); }
      c.fill();
      c.restore();
    }
    c.restore();
    c.fillStyle = shade;
    c.fillRect(-60, -60, w + 120, h + 360);
    c.restore();
  },
  drawSeaFriends(c, w, hz) {
    const {t} = this;
    c.save();
    c.globalAlpha = this.friends;
    // Whale far out, with her fountain
    const wx = w * 0.77;
    const wy = hz + 12 + Math.sin(t * 0.5) * 4;
    c.save();
    c.beginPath();
    c.rect(-60, -60, w + 120, wy + 62);
    c.clip();
    c.translate(wx, wy + 8);
    c.scale(-94, 94);
    c.beginPath();
    c.rect(-1.2, -1, 2.4, 1.04);
    c.clip();
    drawWhale(c, t, false);
    c.restore();
    for (let i = 0; i < 12; i++) {
      const p = (t * 0.6 + i / 12) % 1;
      c.fillStyle = `rgb(235 248 255 / ${0.8 * (1 - p)})`;
      c.beginPath();
      c.arc(wx - 32 + (i % 2 ? 1 : -1) * p * 20, wy - 22 - Math.sin(p * Math.PI) * 44, 3.2, 0, TAU);
      c.fill();
    }
    // The lonely shark, not lonely any more
    const fx = w * 0.27 + Math.sin(t * 0.35) * 40;
    c.save();
    c.beginPath();
    c.rect(-60, 0, w + 120, hz + 52);
    c.clip();
    c.translate(fx, hz + 62 + Math.sin(t * 1.2) * 4);
    c.rotate(-0.9);
    c.scale(54, 54);
    drawShark(c, {t: t * 4, jaw: 0.25, dark: '#3a4a68', mid: '#5a6d92', scar: true});
    c.restore();
    // Lalu jumps
    const j = (t * 0.42) % 1;
    if (j < 0.5) {
      const p = j * 2;
      drawFishAt(c, fishArt.lalu, w * 0.6 + p * 90, hz + 66 - Math.sin(p * Math.PI) * 78, 15, 1, t, lerp(-0.9, 0.9, p));
    }
    c.restore();
  },
  drawSandFriends(c, w, h) {
    const {t} = this;
    c.save();
    c.globalAlpha = this.friends;
    c.save();
    c.translate(w * 0.83, h * 0.885);
    c.scale(25, 25);
    drawCrabBoss(c, t * 0.6);
    c.restore();
    const x = w * 0.25;
    const y = h * 0.85;
    for (let i = 0; i < 6; i++) drawArm(c, x + (i - 2.5) * 7, y + 9, 28, 10, (p) => Math.PI / 2 - (i - 2.5) * 0.42 - (i - 2.5) * p * 0.5, '#d977d0', '#b558b8', '#ffe1f7');
    c.translate(x, y - 3 + Math.sin(t * 3) * 2);
    c.scale(20, 20);
    drawOctopusHead(c, {t, mood: 'happy', baby: true});
    c.restore();
  },
};
