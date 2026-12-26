// The turtle, his helper, what he throws, and everybody he meets on the way.
const fishArt = {
  lalu: makeFish(CLOWN, 1, 3), neela: makeFish(BETTA, 1.1, 3), holdi: makeFish(FISH_KINDS[2], 1, 3), nilu: makeFish(FISH_KINDS[3], 1, 3), dora: makeFish(FISH_KINDS[5], 1, 3), rani: makeFish(FISH_KINDS[6], 1, 3), papri: makeFish(FISH_KINDS[7], 1, 3),
};
/** One fish, facing right; `size` is half its length */
function drawFishAt(c, art, x, y, size, face = 1, t = 0, tilt = 0) {
  const {body, tail, flow = 1} = art;
  const wag = Math.sin(t * 9);
  c.save();
  c.translate(x, y);
  c.scale(Math.abs(face) < 0.15 ? 0.15 : face, 1);
  c.rotate(tilt);
  const long = size * (0.82 + (wag * 0.24) / flow) * flow;
  c.drawImage(tail, -size * 0.86 - long, -size + wag * size * 0.05, long, size * 2);
  c.drawImage(body, -size * 2, -size * 2, size * 4, size * 4);
  c.restore();
}

/** Who speaks: name, voice and portrait (220 × 220, middle at 0,0) */
const fishFace = (art, s = 62) => (c, mood, t) => drawFishAt(c, fishArt[art], art === 'neela' ? 18 : 6, 6, s, 1, t * 0.5);
const turtleFace = (colors) => (c, mood, t) => {
  c.scale(92, 92);
  c.translate(-0.2, 0.36);
  c.save();
  c.translate(0, 0.1);
  drawSitting(c, colors, mood || 'open', t);
  c.restore();
};
const CAST = {
  hero: {get name() { return G.named ? 'টিফ্ফি' : 'কচ্ছপ'; }, pitch: 0.75, face: (c, m, t) => turtleFace(P.wear)(c, m, t)},
  ahi: {name: 'আহি', pitch: 1.55, face: turtleFace(PINK)},
  lalu: {name: 'লালু', pitch: 1.3, start: ['cute3', 'cute5'], face: fishFace('lalu')},
  neela: {name: 'নীলা', pitch: 1.1, start: 'cute2', face: fishFace('neela', 44)},
  holdi: {name: 'হলদে খালা', pitch: 1.15, start: 'cute8', face: fishFace('holdi')},
  dora: {name: 'ডোরা', pitch: 1.4, start: 'cute7', face: fishFace('dora')},
  rani: {name: 'রানি মাছ', pitch: 1, start: 'cute1', face: fishFace('rani')},
  whale: {name: 'তিমি দাদি', pitch: 0.5, echo: 0.3, face: (c, m, t) => { c.scale(170, 170); c.translate(-0.62, 0); drawWhale(c, t, t % 4 > 3.8); }},
  crab: {name: 'কাঁকড়া সর্দার', villain: true, pitch: 0.7, start: ['crab1', 'crab2', 'crab3'], face: (c, m, t) => { c.scale(70, 70); c.translate(0, 0.15); drawCrabBoss(c, t, m === 'hurt'); }},
  shark: {name: 'দাঁতাল', villain: true, pitch: 0.5, start: ['shark2', 'shark3'], rate: 0.7, face: (c, m, t) => { c.scale(130, 130); c.translate(-0.45, 0.05); drawShark(c, {t: t * 3, jaw: m === 'soft' ? 0 : 0.4 + Math.sin(t * 9) * 0.3, angry: m !== 'soft', dark: '#3a4a68', mid: '#5a6d92', scar: true}); }},
  octo: {name: 'অক্টোরাজ', villain: true, pitch: 0.4, echo: 0.22, start: ['octo1', 'octo4', 'octo5'], face: (c, m, t) => { c.scale(62, 62); c.translate(0, 0.55); drawOctopusHead(c, {t, mood: m || 'angry'}); }},
  baby: {name: 'ছোট্ট অক্টো', pitch: 1.7, start: 'sad', face: (c, m, t) => { c.scale(62, 62); c.translate(0, 0.5); drawOctopusHead(c, {t, mood: m || 'cry', baby: true}); }},
};

/* ---------- the turtle ---------- */
const P = {
  x: 0, y: 0, vx: 0, vy: 0, r: 19, face: 1, look: 1, hp: 5, max: 5, inv: 0, ghost: 0, dash: 0, dashWait: 0, cool: 0, stroke: 0, tilt: 0, throwing: 0, angry: 0, idle: 0, blink: 0,
  pose: 'swim', wear: GREEN, mood: null, go: null, dead: 0, hidden: false, show: true,
  place(x, y) {
    Object.assign(this, {x, y, vx: 0, vy: 0, dead: 0, inv: 1.5, ghost: 0, dash: 0, tilt: 0, pose: 'swim', mood: null, go: null, face: 1, look: 1, show: true});
  },
};
const SPEED = 238;

function movePlayer(dt) {
  const L = G.level;
  for (const k of ['inv', 'ghost', 'dash', 'dashWait', 'cool', 'angry']) P[k] = Math.max(0, P[k] - dt);
  P.throwing = Math.max(0, P.throwing - dt * 4.5);
  P.blink -= dt;
  if (P.blink < -rand(2, 6)) P.blink = 0.14;
  if (P.dead) return moveShell(dt);
  let ix = 0;
  let iy = 0;
  let speed = SPEED;
  if (G.cine) {
    if (P.go) {
      const dx = P.go.x - P.x;
      const dy = P.go.y - P.y;
      const d = Math.hypot(dx, dy);
      if (d < 8) P.go = null;
      else {
        ix = dx / d;
        iy = dy / d;
        speed = Math.min(P.goSpeed || SPEED, d * 3 + 20);
      }
    }
  } else {
    ix = input.x;
    iy = input.y;
    if (input.dash && P.dashWait <= 0) {
      P.dash = 0.24;
      P.dashWait = 0.85;
      const n = Math.hypot(ix, iy);
      P.dx = n > 0.2 ? ix / n : P.face;
      P.dy = n > 0.2 ? iy / n : 0;
      sfx(['dash1', 'dash2', 'dash3'], {vol: 0.55, rate: 1.2});
      J.dash();
      bubbles(P.x, P.y, 9);
      buzz(12);
      P.idle = 0;
    }
    if (input.fire && P.cool <= 0) throwStone();
  }
  input.dash = false;
  $('btn-dash').classList.toggle('wait', P.dashWait > 0);

  const rate = ix || iy ? 5.5 : 2.6;
  P.vx = glide(P.vx, ix * speed, rate, dt);
  P.vy = glide(P.vy, iy * speed, rate, dt);
  if (P.dash > 0) {
    P.vx = P.dx * 660;
    P.vy = P.dy * 660;
    if (Math.random() < dt * 60) part('bubble', P.x - P.dx * 26, P.y + rand(-10, 10), {r: rand(2, 6), life: 0.8});
  } else if (Math.hypot(P.vx, P.vy) > speed * 1.4) {
    P.vx = glide(P.vx, ix * speed, 7, dt);
    P.vy = glide(P.vy, iy * speed, 7, dt);
  }
  let px = 0;
  let py = Math.sin(G.time * 1.8) * 5;
  if (P.pose === 'sit') py = 0;
  if (!G.cine) {
    for (const z of L.currents) if (P.x > z.x0 && P.x < z.x1 && P.y > z.y0 && P.y < z.y1) { px += z.vx; py += z.vy; }
    if (L.scroll !== undefined) px += L.speed;
  }
  P.x += (P.vx + px) * dt;
  P.y += (P.vy + py) * dt;
  if (P.pose !== 'sit') collide();

  if (Math.abs(ix) > 0.25 && P.throwing <= 0.2) P.look = Math.sign(ix);
  if (L.scroll !== undefined && !G.cine) P.look = 1;
  P.face = glide(P.face, P.look, 12, dt);
  const v = Math.hypot(P.vx, P.vy);
  P.stroke += dt * (3 + v * 0.032);
  P.tilt = glide(P.tilt, clamp(Math.atan2(P.vy, Math.abs(P.vx) + 90), -0.7, 0.7), 8, dt);
  P.idle = v < 25 && !G.cine ? P.idle + dt : 0;
  P.hidden = L.hides.some((h) => P.x > h.x0 && P.x < h.x1 && P.y > WH - 470);
  if (Math.random() < dt * 0.5) bubbles(P.x + P.face * 34, P.y - 14, 1, 2, [2, 4]);
}
function collide() {
  const L = G.level;
  if (P.ghost <= 0 && !G.cine) for (const s of L.solids) {
    const dx = P.x - s.x;
    const dy = P.y - s.y;
    const reach = s.r + P.r;
    if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
    const d = Math.hypot(dx, dy) || 1;
    if (d >= reach) continue;
    if (s.crack && P.dash > 0) { breakRock(s); continue; }
    P.x = s.x + (dx / d) * reach;
    P.y = s.y + (dy / d) * reach;
    const into = (P.vx * dx + P.vy * dy) / d;
    if (into < 0) { P.vx -= (into * dx) / d; P.vy -= (into * dy) / d; }
  }
  P.x = clamp(P.x, (L.minX || 0) + 30, (L.maxX || L.length) - 30);
  P.y = clamp(P.y, 40, floorY(P.x) - 14);
}
function breakRock(s) {
  const L = G.level;
  L.solids.splice(L.solids.indexOf(s), 1);
  sfx(['break1', 'break2'], {vol: 0.7, pan: panOf(s.x)});
  sfx(['hit1', 'hit2'], {vol: 0.6, rate: 0.6});
  J.hit();
  shake(5);
  burst('chip', s.x, s.y, 12, 260, {color: '#b98d63', life: 0.9});
  bubbles(s.x, s.y, 7, 30);
}

function throwStone() {
  P.cool = 0.27;
  P.throwing = 1;
  P.angry = 1.4;
  P.idle = 0;
  let a;
  const from = {x: P.x + P.look * 24, y: P.y - 4};
  if (input.mouse && input.aim) {
    const to = toWorld(input.aim);
    a = Math.atan2(to.y - from.y, to.x - from.x);
    P.look = to.x < P.x ? -1 : 1;
  } else {
    // Helps a thumb: picks the best target ahead
    let best = null;
    let score = 1e9;
    for (const e of targets()) {
      const dx = e.x - from.x;
      const dy = e.y - from.y;
      const d = Math.hypot(dx, dy);
      if (d > 560 || dx * P.look < -10) continue;
      const s = d + Math.abs(dy) * 0.8;
      if (s < score) { score = s; best = {e, d}; }
    }
    if (best) {
      const lead = best.d / 640;
      a = Math.atan2(best.e.y + (best.e.vy || 0) * lead - from.y - 20 * lead, best.e.x + (best.e.vx || 0) * lead - from.x);
    } else a = Math.atan2(input.y * 0.7, P.look);
  }
  G.shots.push({kind: 'stone', own: true, x: from.x, y: from.y, vx: Math.cos(a) * 640 + (G.level.scroll !== undefined ? G.level.speed * 0.5 : 0), vy: Math.sin(a) * 640, r: 9, life: 1.15, dmg: 1, turn: 0});
  sfx('throw1', {vol: 0.5, rate: 1.1});
  J.throw();
}
const targets = () => {
  const list = G.ents.filter((e) => e.hp > 0 && !e.out && onView(e, 0));
  if (G.boss && G.boss.hp > 0 && G.boss.open !== false) list.push(G.boss);
  for (const s of G.shots) if (s.kind === 'ink') list.push(s);
  if (!list.length) for (const s of G.level.solids) if (s.crack && onView(s, 0)) list.push(s);
  return list;
};

function hurt(fromX = P.x, n = 1) {
  if (P.inv > 0 || P.dash > 0 || P.dead || G.cine || G.mode !== 'play') return false;
  P.hp -= n;
  P.inv = 1.6;
  P.vx = (Math.sign(P.x - fromX) || 1) * 330;
  P.vy = -120;
  post.chroma = 1;
  shake(9);
  sfx(['hurt1', 'hurt2'], {vol: 0.7});
  J.hurt();
  buzz(60);
  burst('star', P.x, P.y - 10, 6, 200, {r: 6});
  UI.hearts();
  if (P.hp <= 0) die();
  return true;
}
function heal(n = 1) {
  if (P.hp >= P.max) return;
  P.hp = Math.min(P.max, P.hp + n);
  UI.hearts();
  J.heart();
  burst('heart', P.x, P.y, 5, 80);
}
/** Only the shell stays, upside down */
function die() {
  G.mode = 'dead';
  P.dead = 0.001;
  P.vx = -60 * P.look;
  P.vy = -160;
  G.slow = 0.35;
  post.flash = 0.5;
  Sound.music(); // `song` still knows what to play after a new try
  bubbles(P.x, P.y, 20, 24);
  buzz([80, 60, 140]);
}
function moveShell(dt) {
  P.dead += dt;
  G.slow = Math.min(1, G.slow + dt * 0.8);
  P.vy = Math.min(110, P.vy + 190 * dt);
  P.vx *= Math.exp(-dt);
  P.x += P.vx * dt;
  P.y += P.vy * dt;
  const floor = floorY(P.x) - 8;
  if (P.y > floor) {
    if (P.vy > 40) { sfx('hit1', {rate: 0.7, vol: 0.6}); burst('ink', P.x, floor + 10, 6, 60, {color: 'rgb(230 200 150 / 0.4)', r: 12}); }
    P.y = floor;
    P.vy = P.vy > 40 ? -P.vy * 0.35 : 0;
    P.vx *= 0.5;
  }
  if (Math.random() < dt * 5) bubbles(P.x, P.y - 12, 1, 5);
}

function drawPlayer(c) {
  if (!P.show) return;
  if (P.dead) {
    c.save();
    c.translate(P.x, P.y);
    c.rotate(Math.PI * Math.min(1, P.dead * 1.3) + Math.sin(P.dead * 3) * 0.14 * Math.exp(-P.dead * 0.25));
    c.scale(31, 31);
    const {shape, line, oval} = pen(c);
    c.translate(0.1, 0.3);
    shape('M-0.94 0.06 C-0.8 0.44 0.36 0.5 0.74 0.08 Z', GREEN.belly, GREEN.ink);
    shape('M-1 0.1 C-1 -0.5 -0.45 -0.82 0 -0.78 C0.45 -0.74 0.78 -0.36 0.78 0.1 Z', GREEN.shell, GREEN.ink);
    line('M-0.34 -0.7 L-0.24 -0.44 L-0.52 -0.1 L-0.46 0 M-0.24 -0.44 L0.2 -0.42 L0.34 -0.62 M0.2 -0.42 L0.44 -0.1 L0.4 0 M0.44 -0.1 L0.7 -0.16 M-0.52 -0.1 L-0.92 -0.18', 0.05, GREEN.ink);
    line('M-1 0.1 C-0.5 0.2 0.4 0.2 0.78 0.1', 0.15, GREEN.ink);
    line('M-1 0.1 C-0.5 0.2 0.4 0.2 0.78 0.1', 0.085, GREEN.rim);
    oval(0.72, -0.12, 0.09, 0.2, '#22351d');
    c.restore();
    return;
  }
  if (P.inv > 0 && !G.cine && Math.sin(G.time * 34) > 0.35) return;
  const mood = P.mood || (P.inv > 0.9 && !G.cine ? 'hurt' : P.angry > 0 || P.dash > 0 ? 'angry' : P.idle > 4 ? 'bored' : P.blink > 0 ? 'blink' : 'open');
  c.save();
  c.translate(P.x, P.y);
  if (P.pose === 'sit') {
    const breath = Math.sin(G.time * 1.4) * 0.018;
    c.translate(0, 26);
    c.scale(28 * P.look * (1 - breath), 28 * (1 + breath));
    c.translate(0, -0.95);
    drawSitting(c, P.wear, P.mood || 'bored', G.time);
  } else {
    c.scale(P.face < 0 ? Math.min(-0.2, P.face) : Math.max(0.2, P.face), 1);
    c.rotate(P.tilt);
    if (P.dash > 0) c.scale(1.14, 0.9);
    if (P.hidden) c.globalAlpha = 0.72;
    c.scale(27, 27);
    drawSwimming(c, P.wear, {mood, stroke: P.stroke, tuck: P.dash > 0 ? 1 : 0, throwing: P.throwing, t: G.time});
  }
  c.restore();
}

/* ---------- Lalu, the helper ---------- */
const Lalu = {
  on: false, x: 0, y: 0, face: 1, wait: 2, gift: 18, says: '', sayTime: 0,
  tell(text, s = 3) { this.says = text; this.sayTime = s; Sound.speak(VOICE[text]); },
  upd(dt) {
    if (!this.on) return;
    const tx = this.to ? this.to.x : P.x - P.look * 58;
    const ty = this.to ? this.to.y : P.y - 40 + Math.sin(G.time * 2.1) * 9;
    const vx = (tx - this.x) * 3.2;
    this.x += vx * dt + (G.level.scroll !== undefined && !G.cine ? G.level.speed * dt : 0);
    this.y = glide(this.y, ty, 3.2, dt);
    this.face = glide(this.face, this.to?.face || (Math.abs(vx) > 40 ? Math.sign(vx) : P.look), 8, dt);
    this.sayTime -= dt;
    if (G.cine || P.dead) return;
    this.wait -= dt;
    this.gift -= dt;
    if (this.wait <= 0) {
      const foe = targets().filter((e) => !e.crack && near(e, this, 340)).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0];
      if (foe) {
        const a = Math.atan2(foe.y - this.y, foe.x - this.x);
        G.shots.push({kind: 'bubble', own: true, x: this.x, y: this.y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, r: 11, life: 1.1, dmg: 1, turn: 0});
        sfx(['blip1', 'blip2'], {vol: 0.7, rate: 1.4});
        this.wait = 1.9;
      }
    }
    if (this.gift <= 0 && P.hp < P.max) {
      this.gift = P.hp <= 2 ? 13 : 24;
      heal();
      this.tell(pick(['এই নে, একটু জোর পা!', 'আমি আছি তো!', 'হার মানিস না দোস্ত!']));
    }
  },
  draw(c) {
    if (!this.on) return;
    drawFishAt(c, fishArt.lalu, this.x, this.y, 17, this.face, G.time);
    if (this.sayTime > 0 && !G.cine) balloon(c, this.x, this.y - 26, this.says, Math.min(1, this.sayTime * 3), 15);
  },
};

/* ---------- stones and other things in flight ---------- */
function moveShots(dt) {
  const L = G.level;
  for (const s of G.shots) {
    s.life -= dt;
    s.turn += dt * 9;
    if (s.g) s.vy += s.g * dt;
    else if (s.kind === 'stone') s.vy += 90 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.kind === 'stone' && Math.random() < dt * 22) part('bubble', s.x, s.y, {r: rand(1.5, 3.5), life: 0.6});
    if (s.y > floorY(s.x) - 4) { s.life = 0; if (s.kind === 'ink') inkPuff(s); else hitDust(s); }
    if (s.life <= 0) continue;
    if (s.own) {
      for (const e of G.ents) if (e.hp > 0 && !e.out && near(s, e, s.r + e.r)) { hitEnemy(e, s); break; }
      const B = G.boss;
      if (s.life > 0 && B && B.hp > 0 && B.open !== false && B.hits(s)) {
        s.life = 0;
        B.hit(s.dmg, s);
      }
      if (s.life > 0) for (const o of G.shots) if (!o.own && o.life > 0 && near(s, o, s.r + o.r)) {
        s.life = o.life = 0;
        if (o.kind === 'ink') inkPuff(o, false);
        hitDust(s);
      }
      if (s.life > 0) for (const r of L.solids) if (near(s, r, r.r)) {
        s.life = 0;
        hitDust(s);
        if (r.crack) {
          r.wob = 0.25;
          if (--r.hp <= 0) breakRock(r);
        }
        break;
      }
    } else if (near(s, P, s.r + P.r)) {
      s.life = 0;
      if (hurt(s.x) && s.kind === 'ink') G.ink = 1;
      if (s.kind === 'ink') inkPuff(s);
    }
  }
  G.shots = G.shots.filter((s) => s.life > 0);
  for (const r of L.solids) if (r.wob > 0) r.wob -= dt;
}
function hitDust(s) {
  sfx(['hit1', 'hit2', 'hit3'], {vol: 0.5, pan: panOf(s.x)});
  burst('chip', s.x, s.y, 4, 140, {r: 3, life: 0.4});
}
function inkPuff(s, loud = true) {
  if (loud) sfx(['ink1', 'ink2'], {vol: 0.6, pan: panOf(s.x)});
  burst('ink', s.x, s.y, 7, 90, {r: 12, life: 0.9, alpha: 0.75});
}
function drawShots(c) {
  for (const s of G.shots) {
    c.save();
    c.translate(s.x, s.y);
    if (s.kind === 'bubble') c.drawImage(bubbleArt, -s.r, -s.r, s.r * 2, s.r * 2);
    else if (s.kind === 'heart') {
      glow(c, 0, 0, 34, 'pink', 0.8);
      heartPath(c, 11);
      c.fillStyle = '#ff4f86';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = '#fff';
      c.stroke();
    } else if (s.kind === 'ink') {
      const p = pen(c);
      glow(c, 0, 0, s.r * 2.6, 'purple', 0.7);
      p.oval(0, 0, s.r, s.r, '#1c0b33');
      p.oval(-s.r * 0.3, -s.r * 0.35, s.r * 0.3, s.r * 0.2, 'rgb(200 150 255 / 0.8)', -0.6);
    } else {
      c.rotate(s.turn);
      c.scale(s.r / 9, s.r / 9);
      pen(c).shape('M-9 1 C-9 -7 -2 -9 4 -7 C10 -5 10 3 6 7 C0 10 -8 8 -9 1 Z', s.own ? '#d8cfc4' : '#d98a5f', '#3d3530', 2);
      pen(c).oval(-2, -3, 3.5, 2, 'rgb(255 255 255 / 0.6)', -0.5);
    }
    c.restore();
  }
}
function hitEnemy(e, s) {
  s.life = 0;
  e.hp -= s.dmg;
  e.flash = 0.12;
  if (!e.still) { e.vx = (e.vx || 0) + s.vx * 0.12; }
  hitDust(s);
  J.hit();
  burst('star', s.x, s.y, 3, 150, {r: 5, life: 0.4});
  if (e.wake) e.wake();
  if (e.hp <= 0) defeat(e);
}
/** Nobody dies here: they get dizzy and drift away */
function defeat(e) {
  e.out = 0.001;
  shake(4);
  G.slow = Math.min(G.slow, 0.55);
  sfx(['blip1', 'blip3'], {rate: 0.7});
  sfx(e.cry || ['cute1', 'cute7'], {vol: 0.6, rate: 0.9, pan: panOf(e.x)});
  burst('star', e.x, e.y, 8, 220, {r: 7});
  bubbles(e.x, e.y, 10, e.r);
  for (let i = 0; i < (e.gems || 2); i++) G.ents.push(pearl(e.x + rand(-26, 26), e.y + rand(-26, 26), true));
}

/* ---------- makers: each returns something with upd(dt) and draw(ctx) ---------- */
function foe(o) {
  const e = {vx: 0, vy: 0, t: rand(0, 9), face: -1, flash: 0, home: {x: o.x, y: o.y}, foe: true, ...o};
  e.full = e.hp;
  const {move, paint} = o;
  e.upd = (dt) => {
    e.t += dt;
    e.flash = Math.max(0, e.flash - dt);
    if (e.out) {
      e.out += dt;
      e.y -= 70 * dt * e.out;
      e.x += e.face * -40 * dt;
      if (e.out > 1.8) e.gone = true;
      return;
    }
    move(e, dt);
    if (near(e, P, e.r * 0.86 + P.r) && !e.calm) hurt(e.x);
  };
  e.draw = (c) => {
    c.save();
    c.translate(e.x, e.y);
    if (e.out) {
      c.globalAlpha = clamp(1.8 - e.out, 0, 1);
      c.rotate(Math.sin(e.out * 5) * 0.4 + e.out * 0.6);
    }
    if (e.flash > 0) c.scale(1.12, 1.12);
    paint(e, c);
    c.restore();
    if (e.out) for (let i = 0; i < 3; i++) {
      const a = e.out * 6 + (i * TAU) / 3;
      c.save();
      c.translate(e.x + Math.cos(a) * e.r, e.y - e.r - 6 + Math.sin(a) * 7);
      c.scale(6, 6);
      c.fillStyle = '#ffd35c';
      c.fill(starPath);
      c.restore();
    }
  };
  return e;
}
const jelly = (x, y, swing = 90, color) => foe({
  type: 'jelly', x, y, r: 24, hp: 2, still: true,
  move(e) {
    e.y = e.home.y + Math.sin(e.t * 0.9) * swing;
    e.x = e.home.x + Math.sin(e.t * 0.5) * 16;
  },
  paint(e, c) {
    if (G.dark > 0.2) G.lights.push({x: e.x, y: e.y, r: 130, a: 0.8});
    glow(c, 0, -6, 62, 'pink', 0.35 + G.dark * 0.4);
    c.scale(26, 26);
    drawJelly(c, e.t, color);
  },
});
const puffer = (x, y) => foe({
  type: 'puffer', x, y, r: 22, hp: 3, puff: 0,
  move(e, dt) {
    const close = near(e, P, 190) && !P.hidden;
    if (close && e.puff < 0.05 && !e.big) { e.big = true; sfx('cute5', {rate: 0.6, vol: 0.5, pan: panOf(e.x)}); }
    if (!close) e.big = false;
    e.puff = glide(e.puff, close ? 1 : 0, 5, dt);
    e.r = 22 + e.puff * 14;
    e.vx = glide(e.vx, close ? Math.sign(P.x - e.x) * 34 : Math.sin(e.t * 0.6) * 42, 2, dt);
    e.vy = glide(e.vy, close ? Math.sign(P.y - e.y) * 30 : Math.cos(e.t * 0.9) * 22, 2, dt);
    e.x += e.vx * dt;
    e.y = clamp(e.y + e.vy * dt, 70, 650);
    e.face = glide(e.face, Math.sign(close ? P.x - e.x : e.vx) || 1, 6, dt);
  },
  paint(e, c) {
    c.scale(26 * (e.face || 1), 26);
    drawPuffer(c, e.t, e.puff, e.out);
  },
});
const crab = (x) => foe({
  type: 'crab', x, y: floorY(x) - 12, r: 22, hp: 2, wait: 2, cry: ['crab2', 'crab3'],
  move(e, dt) {
    e.x = e.home.x + Math.sin(e.t * 0.7) * 80;
    e.y = floorY(e.x) - 12;
    e.wait -= dt;
    if (e.wait < 0 && near(e, P, 340)) {
      e.wait = 2.6;
      const t = 0.9;
      G.shots.push({kind: 'stone', x: e.x, y: e.y - 20, vx: (P.x - e.x) / t, vy: (P.y - e.y) / t - 0.5 * 420 * t, g: 420, r: 8, life: 2.5, turn: 0});
      sfx('throw1', {vol: 0.4, rate: 0.8, pan: panOf(e.x)});
    }
  },
  paint(e, c) { c.scale(24, 24); drawCrab(c, e.t, e.out); },
});
const urchin = (x, y, swing = 0) => foe({
  type: 'urchin', x, y, r: 25, hp: -1,
  move(e) { if (swing) e.y = e.home.y + Math.sin(e.t * 1.2) * swing; },
  paint(e, c) { c.scale(25, 25); drawUrchin(c, e.t); if (G.dark > 0.2) G.lights.push({x: e.x, y: e.y, r: 70, a: 0.5}); },
});
const shark = (x, y, range = 260) => foe({
  type: 'shark', x, y, r: 30, hp: 5, gems: 4, state: 'swim', wait: 0, jaw: 0, dir: -1, cry: 'shark3',
  wake() { if (this.state === 'swim') { this.state = 'warn'; this.wait = 0.55; } },
  move(e, dt) {
    e.wait -= dt;
    const dx = P.x - e.x;
    const dy = P.y - e.y;
    if (e.state === 'swim') {
      if (Math.abs(e.x - e.home.x) > range) e.dir = Math.sign(e.home.x - e.x);
      e.vx = glide(e.vx, e.dir * 95, 3, dt);
      e.vy = glide(e.vy, (e.home.y - e.y) * 0.8 + Math.sin(e.t) * 14, 3, dt);
      e.jaw = glide(e.jaw, 0, 6, dt);
      if (e.wait < 0 && !P.hidden && !P.dead && Math.abs(dx) < 400 && Math.abs(dy) < 170) {
        e.state = 'warn';
        e.wait = 0.7;
        sfx('shark3', {vol: 0.6, rate: 0.8, pan: panOf(e.x)});
        J.warn();
      }
    } else if (e.state === 'warn') {
      e.vx = glide(e.vx, -Math.sign(dx) * 40, 5, dt);
      e.vy = glide(e.vy, dy * 1.4, 4, dt);
      e.dir = Math.sign(dx) || 1;
      e.jaw = glide(e.jaw, 1, 6, dt);
      if (P.hidden) { e.state = 'swim'; e.wait = 1.5; e.lost = 1.6; } else if (e.wait < 0) {
        e.state = 'rush';
        e.wait = 0.75;
        const d = Math.hypot(dx, dy) || 1;
        e.vx = (dx / d) * 560;
        e.vy = (dy / d) * 560;
        bubbles(e.x - e.dir * 40, e.y, 8, 20);
        sfx('dash2', {vol: 0.5, rate: 0.7, pan: panOf(e.x)});
      }
    } else if (e.wait < 0) { e.state = 'swim'; e.wait = 1.5; }
    e.lost = Math.max(0, (e.lost || 0) - dt);
    e.x += e.vx * dt;
    e.y = clamp(e.y + e.vy * dt, 60, 660);
    e.face = glide(e.face, e.dir, 9, dt);
  },
  paint(e, c) {
    const a = e.state === 'rush' ? Math.atan2(e.vy, Math.abs(e.vx)) : clamp(e.vy * 0.004, -0.4, 0.4);
    c.save();
    c.scale(e.face < 0 ? Math.min(-0.2, e.face) : Math.max(0.2, e.face), 1);
    c.rotate(a);
    if (e.state === 'warn') c.translate(rand(-2, 2), rand(-2, 2));
    c.scale(72, 72);
    drawShark(c, {t: e.t * (e.state === 'rush' ? 16 : 5), jaw: e.jaw, angry: e.state !== 'swim', dizzy: e.out});
    c.restore();
    if (e.state === 'warn') mark(c, '!', '#ff3b4e');
    else if (e.lost > 0) mark(c, '?', '#ffd35c');
  },
});
function mark(c, text, color) {
  c.font = '800 44px Baloo, sans-serif';
  c.textAlign = 'center';
  c.lineWidth = 8;
  c.strokeStyle = '#10243f';
  c.strokeText(text, 0, -48);
  c.fillStyle = color;
  c.fillText(text, 0, -48);
  c.textAlign = 'left';
}
const angler = (x, y) => foe({
  type: 'angler', x, y, r: 30, hp: 4, gems: 4, jaw: 0, state: 'lurk', wait: 0, cry: 'octo5',
  wake() { if (this.state === 'lurk') { this.state = 'warn'; this.wait = 0.4; } },
  move(e, dt) {
    e.wait -= dt;
    const dx = P.x - e.x;
    const dy = P.y - e.y;
    if (e.state === 'lurk') {
      e.vx = glide(e.vx, clamp((e.home.x - e.x) * 0.6, -70, 70), 2, dt);
      e.vy = glide(e.vy, (e.home.y + Math.sin(e.t) * 24 - e.y) * 1.2, 2, dt);
      e.jaw = glide(e.jaw, 0, 4, dt);
      if (e.wait < 0 && Math.hypot(dx, dy) < 250) { e.state = 'warn'; e.wait = 0.6; sfx('octo5', {vol: 0.6, rate: 1.2, pan: panOf(e.x)}); J.warn(); }
    } else if (e.state === 'warn') {
      e.vx *= 0.9;
      e.vy *= 0.9;
      e.jaw = glide(e.jaw, 1, 8, dt);
      if (e.wait < 0) {
        const d = Math.hypot(dx, dy) || 1;
        e.vx = (dx / d) * 480;
        e.vy = (dy / d) * 480;
        e.state = 'rush';
        e.wait = 0.6;
      }
    } else if (e.wait < 0) { e.state = 'lurk'; e.wait = 1.8; }
    e.x += e.vx * dt;
    e.y = clamp(e.y + e.vy * dt, 60, 660);
    e.face = glide(e.face, Math.sign(dx) || 1, 5, dt);
  },
  paint(e, c) {
    const f = e.face < 0 ? Math.min(-0.2, e.face) : Math.max(0.2, e.face);
    c.save();
    c.scale(34 * f, 34);
    const [lx, ly] = drawAngler(c, {t: e.t * 5, jaw: e.jaw, dizzy: e.out});
    c.restore();
    glow(c, lx * 34 * f, ly * 34, 60, e.state === 'warn' ? 'red' : 'green', 0.9);
    G.lights.push({x: e.x + lx * 34 * f, y: e.y + ly * 34, r: 150});
    if (e.state === 'warn') mark(c, '!', '#ff3b4e');
  },
});
/** Falls when the turtle swims below */
const dropRock = (x) => foe({
  type: 'drop', x, y: 30, r: 30, hp: -1, state: 0,
  move(e, dt) {
    if (!e.state && Math.abs(P.x + P.vx * 0.5 - e.x) < 100) { e.state = 1; e.wait = 0.55; sfx('hit3', {rate: 0.5, pan: panOf(e.x)}); }
    if (e.state === 1 && (e.wait -= dt) < 0) e.state = 2;
    if (e.state === 1 && Math.random() < 0.3) part('chip', e.x + rand(-20, 20), e.y + 26, {r: 3, vy: 60});
    if (e.state === 2) {
      e.vy += 560 * dt;
      e.y += e.vy * dt;
      if (e.y > floorY(e.x) - 16) {
        e.gone = true;
        shake(7);
        sfx('slam2', {vol: 0.8, pan: panOf(e.x)});
        burst('chip', e.x, e.y, 14, 260, {r: 7});
        bubbles(e.x, e.y, 8, 30);
      }
    }
  },
  paint(e, c) {
    if (e.state === 1) c.translate(rand(-2, 2), 0);
    c.drawImage(scenery(G.level.theme).rocks[2], -36, -36, 72, 72);
  },
});

/* ---------- good things ---------- */
const pearl = (x, y, loose) => ({
  x, y, t: rand(0, 6), vy: 0, vx: 0,
  upd(dt) {
    this.t += dt;
    const d = Math.hypot(P.x - this.x, P.y - this.y);
    if (d < (loose && this.t > 0.6 ? 260 : 95) && !P.dead) {
      this.x += ((P.x - this.x) / d) * Math.min(d, (520 - d) * dt * 1.2);
      this.y += ((P.y - this.y) / d) * Math.min(d, (520 - d) * dt * 1.2);
    }
    if (d < 32 && !P.dead) {
      this.gone = true;
      G.pearls++;
      UI.count('pearls', G.pearls);
      J.pearl();
      sfx(['pearl1', 'pearl2', 'pearl3'], {vol: 0.3, rate: 1.3});
      burst('glow', this.x, this.y, 5, 120, {color: 'pink', r: 14, life: 0.5});
      if (G.pearls % 25 === 0) { heal(); if (Lalu.on) Lalu.tell('২৫টা মুক্তা! একটা হার্ট!'); }
    }
  },
  draw(c) {
    const y = this.y + Math.sin(this.t * 2.4) * 4;
    glow(c, this.x, y, 24, 'pink', 0.55 + Math.sin(this.t * 4) * 0.15);
    pen(c).oval(this.x, y, 7.5, 7.5, '#ffc1da');
    pen(c).oval(this.x - 2, y - 2.5, 3, 2.4, '#fff');
    if (G.dark > 0.2) G.lights.push({x: this.x, y, r: 46, a: 0.7});
  },
});
/** A bottle with a line from Ahi; `id` counts from 0 */
const letter = (x, y, id) => ({
  x, y, t: 0,
  upd(dt) {
    this.t += dt;
    if (G.letters.includes(id)) { this.gone = true; return; }
    if (!near(this, P, 44) || G.cine || P.dead) return;
    this.gone = true;
    G.letters.push(id);
    saveGame();
    UI.count('letters', G.letters.length);
    J.letter();
    sfx('letter', {vol: 0.6});
    burst('heart', x, y, 10, 150);
    aside(() => scene(() => say(['ahi', LETTERS[id], 'happy', 0.6]), false));
  },
  draw(c) {
    const by = y + Math.sin(this.t * 1.4) * 8;
    glow(c, x, by, 60, 'gold', 0.5 + Math.sin(this.t * 3) * 0.12);
    if (G.dark > 0.2) G.lights.push({x, y: by, r: 110});
    c.save();
    c.translate(x, by);
    c.scale(17, 17);
    drawBottle(c, this.t);
    c.restore();
  },
});
/** Checkpoint */
const clam = (x) => ({
  x, y: floorY(x) - 16, t: 0, open: 0, on: false,
  upd(dt) {
    this.t += dt;
    this.open = glide(this.open, this.on ? 1 : 0, 4, dt);
    if (this.on || P.dead || G.cine || Math.abs(P.x - x) > 60) return;
    this.on = true;
    G.level.check = {x, y: clamp(P.y, 200, 600)};
    J.check();
    sfx('clam', {vol: 0.6});
    burst('glow', x, this.y - 10, 14, 200, {color: 'gold', r: 18});
    P.hp = P.max;
    UI.hearts();
    UI.hint('চেকপয়েন্ট! সব হার্ট ফিরে এসেছে', 2.4);
  },
  draw(c) {
    if (this.on) glow(c, x, this.y - 12, 90, 'pink', 0.6);
    G.lights.push({x, y: this.y - 10, r: this.on ? 240 : 80, a: 0.9});
    c.save();
    c.translate(x, this.y + 14);
    c.scale(42, 42);
    drawClam(c, this.open, this.t);
    c.restore();
  },
});
/** Somebody to talk to: `run` is the scene that starts when the turtle comes close */
const friend = (art, x, y, run, size = 24) => ({
  x, y, t: rand(0, 5), face: -1, met: false, keep: true,
  upd(dt) {
    this.t += dt;
    this.face = glide(this.face, Math.sign(P.x - this.x) || 1, 5, dt);
    if (this.leave) { this.x += 220 * dt; this.face = 1; if (!inView(this.x, 200)) this.gone = true; }
    if (this.met || G.cine || P.dead || !near(this, P, 125)) return;
    this.met = true;
    if (G.level.met.has(x)) return;
    G.level.met.add(x);
    aside(() => scene(async () => {
      cam.focus = {x: (P.x + this.x) / 2, y: (P.y + this.y) / 2 + 30};
      cam.zTo = 1.45;
      P.look = Math.sign(this.x - P.x) || 1;
      await run(this);
    }));
  },
  draw(c) {
    const by = y + Math.sin(this.t * 1.6) * 7;
    drawFishAt(c, fishArt[art], this.x, by, size, this.face, this.t);
    G.lights.push({x: this.x, y: by, r: 150, a: 0.8});
    if (!this.met && !G.cine) balloon(c, this.x, by - size - 14, '...', 1, 20);
  },
});
/** Passers-by who say one line and swim on */
const passer = (art, x, y, text, size = 19) => ({
  x, y, t: rand(0, 5), near: 0,
  upd(dt) {
    this.t += dt;
    this.x += Math.sin(this.t * 0.4) * 14 * dt;
    this.near = glide(this.near, near(this, P, 230) && !G.cine ? 1 : 0, 6, dt);
  },
  draw(c) {
    const by = y + Math.sin(this.t * 1.3) * 9;
    drawFishAt(c, fishArt[art], this.x, by, size, this.near > 0.3 ? Math.sign(P.x - this.x) || 1 : 1, this.t);
    if (this.near > 0.05) balloon(c, this.x, by - size - 10, text, this.near, 16);
  },
});
