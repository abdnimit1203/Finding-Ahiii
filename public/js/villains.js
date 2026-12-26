// The three villains. A boss has: x, y, hp, full, hits(shot), hit(damage), upd(dt), draw(ctx), again() after a lost try.
function drawCrabBoss(c, t, dizzy) {
  drawCrab(c, t, dizzy);
  const {shape, line, oval} = pen(c);
  // Captain's hat, moustache and a string of (false) pearls
  shape('M-0.56 -0.72 C-0.5 -1.12 0.5 -1.12 0.56 -0.72 C0.2 -0.86 -0.2 -0.86 -0.56 -0.72 Z', '#26324f', '#0d1426');
  shape('M-0.62 -0.72 Q0 -0.98 0.62 -0.72 Q0 -0.66 -0.62 -0.72 Z', '#fbbf24', '#7a4a10', 0.03);
  oval(0, -0.94, 0.08, 0.08, '#fbbf24');
  line('M-0.04 0.06 Q-0.24 -0.02 -0.36 0.12 M0.04 0.06 Q0.24 -0.02 0.36 0.12', 0.09, '#3b1a0c');
  for (let i = -3; i <= 3; i++) oval(i * 0.17, 0.34 - Math.abs(i) * 0.035, 0.065, 0.065, '#fff3f8');
}

/** Shared by all bosses: contact and losing health */
function bossBase(o) {
  return {
    t: 0, flash: 0, face: -1, vx: 0, vy: 0, open: true, done: false, full: o.hp,
    hit(dmg) {
      if (!this.open || this.hp <= 0 || G.cine) return;
      this.hp -= dmg;
      this.flash = 1;
      sfx(['hit1', 'hit2', 'hit3'], {vol: 0.6});
      J.hit();
      burst('star', this.x + rand(-40, 40), this.y + rand(-30, 30), 3, 200, {r: 6, life: 0.5});
      UI.boss(this.name, this.hp / this.full);
      if (this.hp <= 0) {
        this.done = true;
        G.shots = [];
        G.slow = 0.18;
        post.flash = 0.8;
        shock((this.x - cam.x) / (cam.w / cam.z), 1 - (this.y - cam.y) / (cam.h / cam.z), 1.4);
        shake(16);
        sfx('rumble', {vol: 0.8});
        burst('star', this.x, this.y, 24, 460, {r: 9, life: 1.4});
        bubbles(this.x, this.y, 24, 70);
        UI.boss(null);
      } else if (this.onHit) this.onHit();
    },
    ...o,
  };
}

/* ---------- 1: the crab chief ---------- */
function makeCrabBoss(x) {
  const ground = (px) => floorY(px) - 40;
  return bossBase({
    name: 'কাঁকড়া সর্দার', x, y: ground(x), r: 58, hp: 28, state: 'walk', wait: 1.6, waves: [], last: '',
    hits(s) { return near(s, this, this.r + s.r); },
    again() { this.hp = this.full; this.state = 'walk'; this.wait = 2; this.waves = []; this.x = G.level.maxX - 200; UI.boss(this.name, 1); },
    upd(dt) {
      this.t += dt * (this.state === 'charge' ? 2.4 : 1);
      this.flash = Math.max(0, this.flash - dt * 6);
      if (G.cine || this.done) { this.y = glide(this.y, ground(this.x), 6, dt); return; }
      const L = G.level;
      const rage = this.hp < this.full * 0.5;
      this.wait -= dt;
      if (this.state === 'walk') {
        this.x += Math.sign(P.x - this.x) * (rage ? 80 : 55) * dt;
        this.y = ground(this.x) + Math.abs(Math.sin(this.t * 9)) * -4;
        if (this.wait < 0) {
          this.last = this.state = pick(['lob', 'leap', 'charge'].filter((s) => s !== this.last));
          this.wait = this.state === 'lob' ? 0.5 : 0.75;
          this.step = 0;
          J.warn();
          sfx(['crab1', 'crab2', 'crab3'], {vol: 0.7, rate: 0.8});
        }
      } else if (this.state === 'lob') {
        if (this.wait < 0) {
          const n = rage ? 5 : 3;
          const t = 1.05;
          for (let i = 0; i < n; i++) {
            const tx = P.x + (i - (n - 1) / 2) * 95;
            G.shots.push({kind: 'stone', x: this.x, y: this.y - 50, vx: (tx - this.x) / t, vy: (P.y - this.y + 50) / t - 0.5 * 520 * t, g: 520, r: 12, life: 3, turn: 0});
          }
          sfx('throw1', {vol: 0.8, rate: 0.7});
          this.rest(rage ? 1.1 : 1.6);
        }
      } else if (this.state === 'leap') {
        if (this.step === 0 && this.wait < 0) {
          this.step = 1;
          this.vx = clamp(P.x - this.x, -420, 420) / 0.95;
          this.vy = -900;
          sfx('dash1', {vol: 0.7, rate: 0.6});
          bubbles(this.x, this.y + 30, 12, 40);
        } else if (this.step === 1) {
          this.vy += 1900 * dt;
          this.x = clamp(this.x + this.vx * dt, L.minX + 80, L.maxX - 80);
          this.y += this.vy * dt;
          if (this.y > ground(this.x)) {
            this.y = ground(this.x);
            shake(13);
            sfx('slam2', {vol: 1});
            sfx('rumble', {vol: 0.35, rate: 1.6});
            burst('chip', this.x, this.y + 40, 14, 300, {color: '#e9bd7b', r: 6});
            for (const d of [-1, 1]) this.waves.push({x: this.x + d * 50, d, life: 1.5});
            this.rest(rage ? 0.8 : 1.4);
          }
        }
      } else if (this.state === 'charge') {
        if (this.step === 0 && this.wait < 0) { this.step = 1; this.vx = Math.sign(P.x - this.x) * (rage ? 560 : 450); this.wait = 1.2; sfx('dash3', {vol: 0.7, rate: 0.6}); }
        if (this.step === 1) {
          this.x += this.vx * dt;
          this.y = ground(this.x);
          if (Math.random() < 0.4) part('ink', this.x - Math.sign(this.vx) * 50, this.y + 34, {r: 9, life: 0.6, color: 'rgb(240 210 160 / 0.5)', vy: -30});
          if (this.x < L.minX + 80 || this.x > L.maxX - 80 || this.wait < 0) {
            this.x = clamp(this.x, L.minX + 80, L.maxX - 80);
            shake(6);
            this.rest(1.3);
          }
        }
      }
      for (const w of this.waves) {
        w.life -= dt;
        w.x += w.d * 380 * dt;
        if (Math.abs(P.x - w.x) < 30 && P.y > floorY(w.x) - 78) hurt(w.x);
      }
      this.waves = this.waves.filter((w) => w.life > 0);
      if (near(this, P, this.r * 0.88 + P.r)) hurt(this.x);
    },
    rest(s) { this.state = 'walk'; this.wait = s; },
    draw(c) {
      for (const w of this.waves) {
        const y = floorY(w.x) + 8;
        c.fillStyle = `rgb(255 240 205 / ${Math.min(0.9, w.life)})`;
        c.beginPath();
        c.moveTo(w.x - 34, y);
        c.quadraticCurveTo(w.x + w.d * 4, y - 40, w.x + w.d * 22, y - 84);
        c.quadraticCurveTo(w.x + w.d * 40, y - 30, w.x + 34, y);
        c.fill();
      }
      c.save();
      c.translate(this.x, this.y);
      const ready = (this.state === 'leap' || this.state === 'charge') && this.step === 0 && !G.cine;
      if (ready) { c.translate(rand(-3, 3), 0); c.scale(1.1, 0.84); }
      c.scale(66, 66);
      drawCrabBoss(c, this.t, this.done || this.flash > 0.6);
      c.restore();
      if (ready || (this.state === 'lob' && !G.cine)) { c.save(); c.translate(this.x, this.y - 46); mark(c, '!', '#ff3b4e'); c.restore(); }
    },
  });
}

/* ---------- 2: Datal, the lonely shark, who hunts through the whole chase ---------- */
function makeGiantShark() {
  return {
    x: -400, y: 380, off: -330, jaw: 0.3, state: 'follow', wait: 4, t: 0, stuck: false,
    upd(dt) {
      this.t += dt;
      if (this.stuck || G.cine) return;
      this.wait -= dt;
      if (P.dead) this.off = glide(this.off, -420, 1, dt);
      else if (this.state === 'follow') {
        this.off = glide(this.off, -170, 1.5, dt);
        this.y = glide(this.y, P.y, 1.1, dt);
        this.jaw = 0.35 + Math.sin(this.t * 5) * 0.2;
        if (this.wait < 0) { this.state = 'warn'; this.wait = 0.95; J.warn(); sfx('shark2', {vol: 0.9, rate: 0.6}); }
      } else if (this.state === 'warn') {
        this.off = glide(this.off, -220, 3, dt);
        if (this.wait > 0.3) this.y = glide(this.y, P.y, 3, dt);
        this.jaw = glide(this.jaw, 1, 5, dt);
        if (this.wait < 0) { this.state = 'bite'; this.wait = 0.55; sfx('roar', {vol: 0.35, rate: 1.7}); shake(8); }
      } else {
        this.off = glide(this.off, 130, 7, dt);
        if (this.wait < 0.12) this.jaw = 0;
        if (this.wait < 0) { this.state = 'follow'; this.wait = rand(3.2, 4.6); sfx('slam1', {vol: 0.8}); }
      }
      this.x = G.level.scroll + this.off;
      if (P.x < this.x + 235 && Math.abs(P.y - this.y) < 80) hurt(this.x);
      if (Math.random() < dt * 14) part('bubble', this.x + 190, this.y + rand(-40, 60), {r: rand(3, 9), life: 1.2});
    },
    draw(c) {
      if (this.state === 'warn' && !G.cine && !this.stuck) {
        const a = 0.16 + Math.sin(this.t * 26) * 0.1;
        c.fillStyle = `rgb(255 40 70 / ${a})`;
        c.fillRect(cam.x, this.y - 62, 440, 124);
      }
      c.save();
      c.translate(this.x, this.y);
      c.rotate(this.lean || Math.sin(this.t * 2) * 0.04);
      c.scale(240, 240);
      drawShark(c, {t: this.t * (this.stuck ? 9 : 7), jaw: this.jaw, angry: !this.soft, dark: '#3a4a68', mid: '#5a6d92', scar: true});
      c.restore();
      G.lights.push({x: this.x + 120, y: this.y, r: 300, a: 0.6});
    },
  };
}

/* ---------- 3: Octoraj ---------- */
function makeOctoraj(cage) {
  const L = G.level;
  const home = {x: L.maxX - 215, y: 455};
  return bossBase({
    name: 'অক্টোরাজ', ...home, r: 92, hp: 72, phase: 1, wait: 2.2, arms: [], mood: 'angry', last: '', love: 2, friend: 5,
    hits(s) { return Math.hypot(s.x - this.x, (s.y - (this.y - 40)) * 0.86) < this.r * 1.08 + s.r; },
    again() {
      this.hp = [this.full, 48, 24][this.phase - 1];
      this.arms = [];
      this.wait = 2.6;
      this.open = true;
      G.ents = G.ents.filter((e) => !e.foe);
      UI.boss(this.name, this.hp / this.full);
    },
    onHit() {
      this.mood = 'hurt';
      this.moodTime = 0.16;
      if ((this.phase === 1 && this.hp <= 48) || (this.phase === 2 && this.hp <= 24)) {
        this.phase++;
        this.arms = [];
        this.wait = 1.6;
        G.shots = [];
        L.turn?.(this.phase);
      }
    },
    attack() {
      const kinds = {1: ['erupt', 'ink'], 2: ['erupt', 'ink', 'sweep', 'adds'], 3: ['erupt', 'ink', 'sweep', 'both']}[this.phase];
      const kind = (this.last = pick(kinds.filter((k) => k !== this.last)));
      const quick = [1, 0.85, 0.75][this.phase - 1];
      if (kind === 'erupt' || kind === 'both') {
        const n = this.phase === 1 ? 2 : 3;
        for (let i = 0; i < n; i++) this.arms.push({kind: 'erupt', x: clamp(P.x + (i ? rand(-1, 1) * 260 : 0) + P.vx * 0.3, L.minX + 50, this.x - 150), t: -i * 0.45, warn: 0.9 * quick, seed: rand(0, 9)});
      }
      if (kind === 'sweep' || kind === 'both') this.arms.push({kind: 'sweep', y: clamp(P.y, 120, 620), t: kind === 'both' ? -1.2 : 0, warn: 1.05 * quick, seed: rand(0, 9)});
      if (kind === 'ink') {
        this.mood = 'roar';
        this.moodTime = 0.6;
        const n = 3 + this.phase * 2;
        const a = Math.atan2(P.y - this.y, P.x - this.x + 60);
        for (let i = 0; i < n; i++) {
          const b = a + (i - (n - 1) / 2) * 0.24;
          G.shots.push({kind: 'ink', x: this.x - 60, y: this.y + 10, vx: Math.cos(b) * 270, vy: Math.sin(b) * 270, r: 14, life: 5, turn: 0});
        }
        sfx(['ink1', 'ink2'], {vol: 0.9, rate: 0.7});
      }
      if (kind === 'adds') {
        for (const y of [180, 480]) if (G.ents.filter((e) => e.foe && !e.out).length < 3) { const e = puffer(this.x - 160, y); bubbles(e.x, e.y, 10); G.ents.push(e); }
      }
      sfx(['octo1', 'octo4', 'octo5'], {vol: 0.7});
      if (kind !== 'ink') J.warn();
      this.wait = (kind === 'both' ? 4 : kind === 'adds' ? 2 : 2.9) * quick;
    },
    upd(dt) {
      this.t += dt;
      this.flash = Math.max(0, this.flash - dt * 7);
      this.moodTime = (this.moodTime || 0) - dt;
      if (this.moodTime < 0 && !this.done) this.mood = 'angry';
      this.y = home.y + Math.sin(this.t * 0.9) * 26;
      this.x = home.x + Math.sin(this.t * 0.55) * 18;
      if (G.cine || this.done) { this.arms = []; return; }
      this.wait -= dt;
      if (this.wait < 0 && !P.dead) this.attack();
      for (const a of this.arms) {
        const before = a.t;
        a.t += dt;
        const k = a.t - a.warn;
        a.reach = k < 0 ? 0 : k < 0.22 ? ease(k / 0.22) : k < 0.8 ? 1 : Math.max(0, 1 - (k - 0.8) / 0.45);
        if (before < a.warn && a.t >= a.warn) { shake(8); sfx(['slam1', 'slam2'], {vol: 0.9}); if (a.kind === 'erupt') bubbles(a.x, floorY(a.x) - 20, 12, 24); }
        if (a.t > 0 && k < 0 && a.kind === 'erupt' && Math.random() < 0.5) part('ink', a.x + rand(-22, 22), floorY(a.x), {vy: -150, r: 5, life: 0.5, color: 'rgb(230 190 255 / 0.6)'});
        if (a.reach > 0.2) {
          if (a.kind === 'erupt' && Math.abs(P.x - a.x) < 42 && P.y > floorY(a.x) - 600 * a.reach) hurt(a.x);
          if (a.kind === 'sweep' && Math.abs(P.y - a.y) < 44 && P.x > L.maxX - (L.maxX - L.minX) * 0.96 * a.reach) hurt(P.x + 1);
        }
      }
      this.arms = this.arms.filter((a) => a.t - a.warn < 1.25);
      if (near(this, P, this.r + 8)) hurt(this.x);
      // The friends made on the way come to help
      if (this.phase >= 2 && cage) {
        this.love -= dt;
        if (this.love < 0) {
          this.love = 2.4;
          const a = Math.atan2(this.y - 40 - cage.y, this.x - cage.x);
          G.shots.push({kind: 'heart', own: true, x: cage.x + Math.cos(a) * 58, y: cage.y + Math.sin(a) * 58, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, r: 12, life: 1.6, dmg: 1, turn: 0});
          sfx('ooh', {vol: 0.4, rate: 1.7});
        }
      }
      if (this.phase === 3) {
        this.friend -= dt;
        if (this.friend < 0) {
          this.friend = 8;
          const me = this;
          const helper = {x: cam.x - 200, y: this.y - 20, t: 0, hitDone: false,
            upd(d) {
              this.t += d;
              this.x += 760 * d;
              if (Math.random() < 0.6) part('bubble', this.x - 60, this.y + rand(-20, 20), {r: rand(3, 8)});
              if (!this.hitDone && this.x > me.x - 150) { this.hitDone = true; shake(10); sfx('slam2'); for (let i = 0; i < 4; i++) me.hit(1); }
              if (this.hitDone) this.y -= 520 * d;
              if (this.y < -150) this.gone = true;
            },
            draw(c) { c.save(); c.translate(this.x, this.y); if (this.hitDone) c.rotate(-0.8); c.scale(130, 130); drawShark(c, {t: this.t * 16, jaw: 0.8, angry: true, dark: '#3a4a68', mid: '#5a6d92', scar: true}); c.restore(); G.lights.push({x: this.x, y: this.y, r: 260}); }};
          G.actors.push(helper);
          sfx('shark2', {vol: 0.8, rate: 0.7});
          Lalu.tell(pick(['দাঁতাল আসছে!', 'সাবাশ দাঁতাল!']));
        }
      }
    },
    drawArms(c) {
      for (const a of this.arms) {
        if (a.t < 0) continue;
        if (a.t < a.warn) {
          c.fillStyle = `rgb(255 50 90 / ${0.13 + Math.sin(a.t * 24) * 0.08})`;
          if (a.kind === 'erupt') c.fillRect(a.x - 34, floorY(a.x) - 600, 68, 600);
          else c.fillRect(L.minX, a.y - 34, L.maxX - L.minX, 68);
        } else if (a.kind === 'erupt') drawArm(c, a.x, floorY(a.x) + 30, 640 * a.reach, 62, (p) => -Math.PI / 2 + Math.sin(p * 5 + a.seed + a.t * 7) * 0.24 * p);
        else drawArm(c, L.maxX + 40, a.y, (L.maxX - L.minX) * 0.98 * a.reach, 66, (p) => Math.PI + Math.sin(p * 9 + a.seed + a.t * 8) * 0.13);
      }
    },
    draw(c) {
      const {x, y} = this;
      G.lights.push({x, y: y - 40, r: 380, a: 0.9});
      glow(c, x, y - 30, 260, 'purple', 0.45);
      const limp = this.done ? 0.4 : 1;
      const arm = (i, back) => {
        const s = i % 2 ? 1 : -1;
        const n = Math.floor(i / 2);
        drawArm(c, x + s * (18 + n * 20), y + 48, 250 - n * 24, 46 - n * 4,
          (p) => Math.PI / 2 - s * (0.35 + n * 0.32) - s * p * (1.5 + Math.sin(this.t * 1.5 + i) * 0.7) * limp + Math.sin(this.t * 2.2 + i + p * 3) * 0.24 * limp,
          back ? '#5b21b6' : '#7c3aed');
      };
      for (const i of [4, 5, 2, 3]) arm(i, true);
      c.save();
      c.translate(x, y);
      if (this.flash > 0.4) c.translate(rand(-4, 4), rand(-4, 4));
      c.scale(this.r, this.r);
      const d = Math.hypot(P.x - x, P.y - y) || 1;
      drawOctopusHead(c, {t: this.t, mood: this.mood, flash: this.flash * 0.6, look: [(P.x - x) / d, (P.y - y) / d]});
      c.restore();
      for (const i of [0, 1]) arm(i, false);
      this.drawArms(c);
    },
  });
}
