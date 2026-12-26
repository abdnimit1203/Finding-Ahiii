// Heart of the game: state, screen, input, camera, particles, timing for scenes, dialogue.
const VH0 = 540; // height of the view in game units
const WH = 760; // height of the world
const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const bn = (n) => (Lang.en ? String(n) : String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]));
const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
/** Moves a value towards another at a speed that does not depend on the frame rate */
const glide = (v, to, rate, dt) => v + (to - v) * (1 - Math.exp(-rate * dt));

const G = {
  mode: 'title', // title, play, dead, beach
  time: 0,
  slow: 1,
  cine: false, // a scene is running: no control, black bars
  paused: false,
  level: null,
  ents: [],
  shots: [],
  parts: [],
  actors: [], // extra figures of scenes: {draw(ctx), upd(dt)}
  lights: [],
  boss: null,
  pearls: 0,
  letters: [],
  skipping: false,
  dark: 0,
  ink: 0,
  touch: matchMedia('(pointer: coarse)').matches,
};
const cam = {x: 0, y: 0, z: 1, shake: 0, focus: null, zTo: 1, w: 960, h: VH0};
const post = {water: 1, rays: 1, chroma: 0, flash: 0, iris: 0, irisTo: 0, irisSpeed: 2.6, bloom: 1, vig: 0.75, sepia: 0, sepiaTo: 0, tint: [1, 1, 1], rayColor: [0.6, 0.95, 1], flashColor: [1, 1, 1], center: [0.5, 0.5], shocks: []};

/* ---------- screen ---------- */
const app = $('app');
const view = $('view');
const buffer = document.createElement('canvas');
let present = createPost(view);
let ctx;
if (present) ctx = buffer.getContext('2d', {alpha: false});
else ctx = view.getContext('2d', {alpha: false});
const screen2d = present ? buffer : view;
let cssW = 0;
let cssH = 0;
let turned = false;
let quality = 1;
let pixel = 1; // picture pixels per game unit

function layout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  turned = G.touch && h > w;
  cssW = turned ? h : w;
  cssH = turned ? w : h;
  app.style.width = `${cssW}px`;
  app.style.height = `${cssH}px`;
  app.style.transform = turned ? `translateX(${w}px) rotate(90deg)` : '';
  app.classList.toggle('turned', turned);
  const scale = Math.max(cssH / VH0, cssW / 1360);
  cam.w = cssW / scale;
  cam.h = cssH / scale;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  pixel = Math.min(scale * dpr, 1080 / VH0) * quality;
  screen2d.width = Math.round(cam.w * pixel);
  screen2d.height = Math.round(cam.h * pixel);
}
/** From browser coordinates to the (maybe turned) game box, in css pixels */
const toApp = (e) => (turned ? {x: e.clientY, y: window.innerWidth - e.clientX} : {x: e.clientX, y: e.clientY});
const toWorld = (p) => ({x: cam.x + ((p.x / cssW) * cam.w) / cam.z, y: cam.y + ((p.y / cssH) * cam.h) / cam.z});

/**
 * Slow device: first the costly light effects go, then some pixels, never below 70 %.
 * If even the last step does not make it faster, the picture was not the reason (a battery saver
 * holds many phones at 30 pictures a second), so everything comes back and stays.
 */
const STEPS = [{pixels: 1, lite: false}, {pixels: 1, lite: true}, {pixels: 0.84, lite: true}, {pixels: 0.7, lite: true}];
const speed = {step: 0, times: [], skip: 40, first: 0, fixed: false, failed: [0, 0, 0, 0], fps: 60};
function setStep(n) {
  speed.step = n;
  speed.times = [];
  speed.skip = 25;
  if (quality === STEPS[n].pixels) return;
  quality = STEPS[n].pixels;
  layout();
}
function watchSpeed(ms) {
  if (ms > 0 && ms < 150) speed.fps += (1000 / ms - speed.fps) * 0.03;
  // Loading and coming back from another app say nothing about the speed
  if (ms > 150) { speed.skip = 25; speed.times = []; return; }
  if (speed.fixed || speed.skip-- > 0) return;
  speed.times.push(ms);
  if (speed.times.length < 70) return;
  const usual = speed.times.sort((a, b) => a - b)[35];
  speed.times = [];
  if (usual < 21.5) { speed.first = 0; return; }
  speed.failed[speed.step]++;
  speed.first ||= usual;
  if (speed.step < STEPS.length - 1) setStep(speed.step + 1);
  else if (usual > speed.first * 0.88) {
    speed.fixed = true;
    setStep(0);
  }
}
/** A new stage may be lighter: try one step sharper, unless that was too slow twice */
function trySharper() {
  speed.skip = 40;
  speed.times = [];
  speed.first = 0;
  if (speed.step > 0 && speed.failed[speed.step - 1] < 2) setStep(speed.step - 1);
}

/* ---------- input ---------- */
const keys = new Set();
const input = {x: 0, y: 0, fire: false, dash: false, aim: null, mouse: false};
const stick = {id: null, x0: 0, y0: 0, x: 0, y: 0};
const CODES = {ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'fire', KeyJ: 'fire', KeyX: 'fire', ShiftLeft: 'dash', ShiftRight: 'dash', KeyK: 'dash', KeyC: 'dash'};
let padFire = false;
let padDash = false;
let padNext = false;

addEventListener('keydown', (e) => {
  if (e.target.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter')) return;
  if (CODES[e.code]) e.preventDefault();
  if (e.repeat) return;
  if (CODES[e.code]) keys.add(CODES[e.code]);
  if (CODES[e.code] === 'dash') input.dash = true;
  if (e.code === 'Space' || e.code === 'Enter') Talk.next();
  if (e.code === 'Escape' || e.code === 'KeyP') UI.togglePause();
});
addEventListener('keyup', (e) => CODES[e.code] && keys.delete(CODES[e.code]));
addEventListener('blur', () => keys.clear());
addEventListener('contextmenu', (e) => e.preventDefault());

view.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') return;
  if (G.cine) return;
  input.mouse = true;
  input.aim = toApp(e);
});
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'touch') { if (input.mouse) input.aim = toApp(e); return; }
  if (e.pointerId !== stick.id) return;
  const p = toApp(e);
  const dx = p.x - stick.x0;
  const dy = p.y - stick.y0;
  const d = Math.hypot(dx, dy);
  const reach = 46;
  const k = d > reach ? reach / d : 1;
  // The base follows a thumb that wanders off
  if (d > reach * 1.7) {
    stick.x0 += dx * (1 - (reach * 1.7) / d);
    stick.y0 += dy * (1 - (reach * 1.7) / d);
  }
  stick.x = (dx * k) / reach;
  stick.y = (dy * k) / reach;
  if (Math.hypot(stick.x, stick.y) < 0.16) stick.x = stick.y = 0;
  drawStick();
});
function drawStick() {
  const el = $('stick');
  const on = stick.id !== null;
  el.classList.toggle('on', on);
  el.style.left = on ? `${stick.x0}px` : '';
  el.style.top = on ? `${stick.y0}px` : '';
  el.firstElementChild.style.transform = `translate(${stick.x * 40}px,${stick.y * 40}px)`;
}
$('touch').addEventListener('pointerdown', (e) => {
  const p = toApp(e);
  if (stick.id !== null || p.x > cssW * 0.52 || e.target.closest('button')) return;
  stick.id = e.pointerId;
  stick.x0 = p.x;
  stick.y0 = p.y;
  stick.x = stick.y = 0;
  drawStick();
});
const endTouch = (e) => {
  if (e.pointerType !== 'touch') input.mouse = false;
  if (e.pointerId === stick.id) {
    stick.id = null;
    stick.x = stick.y = 0;
    drawStick();
  }
};
addEventListener('pointerup', endTouch);
addEventListener('pointercancel', endTouch);
let touchFire = false;
for (const [id, down, up] of [
  ['btn-throw', () => { touchFire = true; }, () => { touchFire = false; }],
  ['btn-dash', () => { input.dash = true; }, () => {}],
]) {
  const el = $(id);
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); el.classList.add('down'); down(); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, () => { el.classList.remove('down'); up(); });
}
function readInput() {
  let x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + stick.x;
  let y = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0) + stick.y;
  const pad = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
  let padShoot = false;
  if (pad) {
    const ax = pad.axes[0] + ((pad.buttons[15]?.pressed ? 1 : 0) - (pad.buttons[14]?.pressed ? 1 : 0));
    const ay = pad.axes[1] + ((pad.buttons[13]?.pressed ? 1 : 0) - (pad.buttons[12]?.pressed ? 1 : 0));
    if (Math.hypot(ax, ay) > 0.2) { x += ax; y += ay; }
    padShoot = pad.buttons[0]?.pressed || pad.buttons[7]?.pressed;
    const dash = pad.buttons[1]?.pressed || pad.buttons[5]?.pressed;
    if (dash && !padDash) input.dash = true;
    if (padShoot && !padNext) Talk.next();
    if (pad.buttons[9]?.pressed && !padFire) UI.togglePause();
    padFire = pad.buttons[9]?.pressed;
    padDash = dash;
    padNext = padShoot;
  }
  const len = Math.hypot(x, y);
  input.x = len > 1 ? x / len : x;
  input.y = len > 1 ? y / len : y;
  input.fire = keys.has('fire') || touchFire || padShoot || input.mouse;
}
function buzz(ms) {
  if (G.touch && navigator.vibrate) navigator.vibrate(ms);
}

/* ---------- time for scenes ---------- */
const CANCEL = Symbol('cancel');
let waiters = [];
/** Resolves when `check(dt)` returns true. Everything here stops with the game when it is paused. */
function until(check) {
  return new Promise((ok, no) => waiters.push({check, ok, no}));
}
const wait = (s) => until((dt) => G.skipping || (s -= dt) <= 0);
/** Calls `step(0..1)` with soft start and end */
function tween(s, step, curve = ease) {
  let t = 0;
  return until((dt) => {
    t = G.skipping ? 1 : Math.min(1, t + dt / s);
    step(curve(t));
    return t >= 1;
  });
}
function tickWaiters(dt) {
  const list = waiters;
  waiters = [];
  for (const w of list) {
    if (w.check(dt)) w.ok();
    else waiters.push(w);
  }
}
/** Starts a story line and drops the one that was running */
let storyId = 0;
function story(run) {
  const old = waiters;
  waiters = [];
  old.forEach((w) => w.no(CANCEL));
  Talk.close();
  setCine(false);
  $('skip').hidden = true;
  G.skipping = false;
  G.slow = 1;
  storyId++;
  run().catch((e) => {
    if (e !== CANCEL) throw e;
  });
}
/** A small scene next to the running story (a talk with a fish, a letter) */
const aside = (run) => { run().catch((e) => { if (e !== CANCEL) throw e; }); };
/** Changes the music and remembers it for a new try */
function song(...names) {
  G.song = names;
  Sound.music(...names);
}
function setCine(on) {
  G.cine = on;
  app.classList.toggle('cine', on);
  if (!on) {
    cam.focus = null;
    cam.zTo = G.level?.zoom || 1;
    if (typeof P !== 'undefined') P.go = null;
  }
}
/** A scene with black bars. With `skip`, the button in the corner runs to its end at once */
async function scene(run, skip = true) {
  const id = storyId;
  setCine(true);
  $('skip').hidden = !skip;
  try {
    await run();
  } finally {
    if (id === storyId) {
      $('skip').hidden = true;
      G.skipping = false;
    }
  }
  setCine(false);
}
const irisTo = async (r, speed = 2.6) => {
  post.irisTo = r;
  post.irisSpeed = speed;
  await until(() => post.iris === r);
};

/* ---------- talking ---------- */
const Talk = (() => {
  const box = $('dialog');
  const pic = box.querySelector('canvas');
  const name = box.querySelector('b');
  const text = box.querySelector('p');
  const letters = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('bn', {granularity: 'grapheme'}) : null;
  const split = (words) => (letters ? [...letters.segment(words)].map((s) => s.segment) : [...words]);
  let line = null;
  let shown = 0;
  let clock = 0;
  let done = null;
  let voice = null;
  let spokenFor = 0;

  function face(dt) {
    const c = pic.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 220, 220);
    c.translate(110, 116);
    const speaking = shown < line.parts.length;
    const bob = speaking ? Math.abs(Math.sin(clock * 13)) * 5 : Math.sin(clock * 2) * 2;
    c.translate(0, -bob);
    line.cast.face(c, line.mood, clock);
  }
  return {
    /** lines: [who, text, mood, echo] with `who` from CAST. With a voice the next line comes by itself */
    async say(...lines) {
      Sound.ready(lines.map((l) => VOICE[l[1]]));
      for (const [who, words, mood, echo] of lines) {
        if (G.skipping) break;
        const cast = CAST[who];
        line = {cast, mood, words, parts: split(tr(words))};
        shown = 0;
        clock = 0;
        done = false;
        box.hidden = false;
        box.classList.toggle('villain', !!cast.villain);
        name.textContent = tr(cast.name);
        text.textContent = '';
        voice?.stop();
        voice = Sound.speak(VOICE[words], echo ?? (post.sepiaTo ? 0.6 : cast.echo || 0));
        spokenFor = 0;
        if (cast.start && !voice) sfx(cast.start, {vol: 0.8, rate: cast.rate || 1});
        await until(() => done || G.skipping);
      }
      voice?.stop();
      voice = null;
      this.close();
    },
    next() {
      if (!line || G.paused || clock < 0.12) return;
      if (shown < line.parts.length) {
        shown = line.parts.length;
        text.textContent = line.parts.join('');
      } else {
        done = true;
        J.menu();
      }
    },
    update(dt) {
      if (!line) return;
      clock += dt;
      const before = Math.floor(shown);
      if (shown < line.parts.length) {
        // The letters keep pace with the voice
        const pace = voice?.length ? line.parts.length / Math.max(0.4, voice.length * 0.85) : voice && !voice.failed && clock < 1.5 ? 0 : 30;
        shown = Math.min(line.parts.length, shown + dt * pace);
        const now = Math.floor(shown);
        if (now !== before) {
          text.textContent = line.parts.slice(0, now).join('');
          if (!voice?.length && now % 3 === 0 && line.parts[now - 1] !== ' ') sfx(line.cast.voice || ['blip1', 'blip2', 'blip3'], {vol: 0.4, rate: line.cast.pitch || 1, vary: 0.15});
        }
      }
      if (voice?.length) {
        spokenFor += dt;
        if (spokenFor > Math.max(voice.length, line.parts.length * 0.045) + 0.5) done = true;
      }
      box.querySelector('.next').style.visibility = shown >= line.parts.length ? '' : 'hidden';
      face(dt);
    },
    close() {
      line = null;
      box.hidden = true;
    },
    /** The language was changed in the middle of a line */
    again() {
      if (!line) return;
      line.parts = split(tr(line.words));
      shown = line.parts.length;
      text.textContent = tr(line.words);
      name.textContent = tr(line.cast.name);
    },
    get open() { return !!line; },
    get height() { return box.offsetHeight; },
  };
})();
const say = (...lines) => Talk.say(...lines);
$('dialog').addEventListener('pointerdown', () => Talk.next());
$('touch').addEventListener('pointerdown', () => Talk.next());
view.addEventListener('pointerdown', () => Talk.next());
$('skip').addEventListener('click', () => { G.skipping = true; });

/* ---------- small screen parts ---------- */
const UI = {
  hearts() {
    const box = $('hearts');
    while (box.children.length < P.max) box.append(document.createElement('i'));
    while (box.children.length > P.max) box.lastChild.remove();
    [...box.children].forEach((el, i) => el.classList.toggle('off', i >= P.hp));
  },
  count(id, n) {
    const el = $(id);
    el.lastElementChild.textContent = bn(n);
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  },
  boss(name, part) {
    $('bossbar').hidden = !name;
    if (!name) return;
    $('bossbar').firstElementChild.textContent = tr(name);
    $('bossbar').querySelector('i').style.transform = `scaleX(${Math.max(0, part)})`;
  },
  async card(small, title, sub) {
    const el = $('card');
    el.children[0].textContent = small;
    el.children[1].textContent = tr(title);
    el.children[2].textContent = tr(sub || '');
    el.hidden = true;
    void el.offsetWidth;
    el.hidden = false;
    await wait(4);
    el.hidden = true;
  },
  hintTime: 0,
  hint(text, s = 5) {
    $('hint').hidden = true;
    void $('hint').offsetWidth;
    $('hint').textContent = tr(text);
    $('hint').hidden = !text;
    this.hintTime = s;
  },
  togglePause(on = !G.paused) {
    if (G.mode === 'title' || G.mode === 'dead' || G.mode === 'end') return;
    G.paused = on;
    $('menu').hidden = !on;
    this.menuWords();
    Sound.hold(on);
    if (!on) J.menu();
  },
  menuWords() {
    $('sound').textContent = tr(Sound.isMuted() ? 'সাউন্ড চালু করো' : 'সাউন্ড বন্ধ করো');
    $('voice').textContent = tr(Sound.voiceOn() ? 'ভয়েস বন্ধ করো' : 'ভয়েস চালু করো');
    $('info').textContent = `${bn(Math.round(speed.fps))} FPS · ${tr('ছবি')} ${bn(Math.round(quality * 100))}%${STEPS[speed.step].lite ? ` · ${tr('হালকা আলো')}` : ''}`;
  },
  playing(on) {
    $('hud').hidden = $('pause').hidden = !on;
    $('touch').hidden = !on || !G.touch;
  },
};

/* ---------- camera ---------- */
function moveCamera(dt) {
  const L = G.level;
  cam.z = glide(cam.z, cam.zTo, 2.4, dt);
  const w = cam.w / cam.z;
  const h = cam.h / cam.z;
  let tx;
  let ty;
  if (cam.focus) {
    tx = cam.focus.x;
    ty = cam.focus.y;
  } else {
    tx = P.x + P.face * 70 + P.vx * 0.25;
    ty = P.y + P.vy * 0.12;
  }
  // Leave room for the words below the speakers
  const room = Talk.open && cam.focus ? h * Math.min(0.26, (Talk.height / cssH) * 0.75) : 0;
  tx = clamp(tx - w / 2, L.minX || 0, Math.max(L.minX || 0, (L.maxX || L.length) - w));
  ty = h >= WH ? (WH - h) : clamp(ty + room - h / 2, 0, WH - h + room);
  if (L.scroll !== undefined && !G.cine) tx = L.scroll;
  const rate = cam.focus ? 2.6 : L.scroll !== undefined ? 40 : 3.6;
  cam.x = glide(cam.x, tx, rate, dt);
  cam.y = glide(cam.y, ty, cam.focus ? 2.6 : 3.4, dt);
  cam.shake = Math.max(0, cam.shake - dt * 22);
}
/** Jump there at once */
function snapCamera() {
  cam.z = cam.zTo;
  for (let i = 0; i < 60; i++) moveCamera(0.1);
}
const shake = (n) => { cam.shake = Math.min(18, Math.max(cam.shake, n)); };
function shock(x, y, power = 1) {
  post.shocks.unshift({x, y, age: 0, power});
  post.shocks.length = Math.min(4, post.shocks.length);
}
const onView = (e, extra = 240) => e.x > cam.x - extra && e.x < cam.x + cam.w / cam.z + extra;
const panOf = (x) => clamp(((x - cam.x) / (cam.w / cam.z)) * 2 - 1, -1, 1) * 0.6;

/* ---------- particles ---------- */
const bubbleArt = makeBubble(2);
const GLOWS = {pink: makeGlow('255 130 180'), gold: makeGlow('255 214 120'), blue: makeGlow('130 215 255'), green: makeGlow('200 255 150'), purple: makeGlow('180 110 255'), white: makeGlow('255 255 255'), red: makeGlow('255 80 60')};
const starPath = (() => {
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.45 : 1;
    p.lineTo(Math.sin((i * Math.PI) / 5) * r, -Math.cos((i * Math.PI) / 5) * r);
  }
  p.closePath();
  return p;
})();
function part(kind, x, y, o = {}) {
  if (G.parts.length > 260) G.parts.shift();
  G.parts.push({kind, x, y, vx: 0, vy: 0, r: 5, life: 1, age: 0, turn: rand(0, 6), spin: rand(-3, 3), ...o});
}
function bubbles(x, y, n = 6, spread = 16, r = [2, 7]) {
  for (let i = 0; i < n; i++) part('bubble', x + rand(-spread, spread), y + rand(-spread, spread), {r: rand(...r), vx: rand(-40, 40), vy: rand(-60, -10), life: rand(0.8, 2.4)});
}
function burst(kind, x, y, n, speed, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU);
    const v = rand(0.3, 1) * speed;
    part(kind, x, y, {vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(3, 8), life: rand(0.5, 1.2), ...o});
  }
}
function moveParticles(dt) {
  for (const p of G.parts) {
    p.age += dt;
    p.turn += p.spin * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const drag = Math.exp(-dt * 2.2);
    p.vx *= drag;
    if (p.kind === 'bubble') {
      p.vy = glide(p.vy, -46 - p.r * 6, 2.5, dt);
      p.x += Math.sin(p.age * 5 + p.turn) * 12 * dt;
    } else if (p.kind === 'chip') p.vy += 260 * dt;
    else if (p.kind === 'heart') p.vy = glide(p.vy, -38, 1.5, dt);
    else p.vy *= drag;
  }
  G.parts = G.parts.filter((p) => p.age < p.life);
}
function drawParticles(c) {
  for (const p of G.parts) {
    const k = p.age / p.life;
    const fade = k > 0.7 ? (1 - k) / 0.3 : 1;
    c.globalAlpha = fade * (p.alpha || 1);
    if (p.kind === 'bubble') c.drawImage(bubbleArt, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    else if (p.kind === 'glow') {
      c.globalCompositeOperation = 'lighter';
      const r = p.r * (1 - k * 0.5);
      c.drawImage(GLOWS[p.color || 'gold'], p.x - r, p.y - r, r * 2, r * 2);
      c.globalCompositeOperation = 'source-over';
    } else if (p.kind === 'ink') {
      c.fillStyle = p.color || '#1c0b33';
      c.beginPath();
      c.arc(p.x, p.y, p.r * (0.6 + k * 1.4), 0, TAU);
      c.fill();
    } else {
      c.save();
      c.translate(p.x, p.y);
      if (p.kind !== 'heart') c.rotate(p.turn);
      else c.rotate(Math.sin(p.age * 3 + p.turn) * 0.25);
      c.fillStyle = p.color || (p.kind === 'heart' ? '#ff4f86' : p.kind === 'star' ? '#ffd35c' : '#a89a8c');
      if (p.kind === 'heart') {
        heartPath(c, p.r);
        c.fill();
      } else {
        c.scale(p.r, p.r);
        if (p.kind === 'star') c.fill(starPath);
        else c.fillRect(-0.7, -0.5, 1.4, 1);
      }
      c.restore();
    }
  }
  c.globalAlpha = 1;
}
/** Additive light */
function glow(c, x, y, r, color = 'gold', alpha = 1) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = alpha;
  c.drawImage(GLOWS[color], x - r, y - r, r * 2, r * 2);
  c.restore();
}
/** A small white speech bubble inside the picture */
function balloon(c, x, y, words, alpha = 1, size = 17) {
  const text = tr(words);
  c.save();
  c.globalAlpha = alpha;
  c.font = `600 ${size}px Baloo, "Noto Sans Bengali", "Nirmala UI", sans-serif`;
  c.textBaseline = 'middle';
  const w = c.measureText(text).width + size * 1.5;
  const h = size * 2;
  const left = clamp(x - w * 0.3, cam.x + 8, cam.x + cam.w / cam.z - w - 8);
  c.fillStyle = '#fff';
  c.beginPath();
  c.roundRect(left, y - h, w, h, h * 0.45);
  c.fill();
  c.beginPath();
  c.moveTo(x - 6, y - 4);
  c.lineTo(x, y + 11);
  c.lineTo(x + 13, y - 4);
  c.fill();
  c.fillStyle = '#10243f';
  c.fillText(text, left + size * 0.75, y - h / 2 + 2);
  c.restore();
}
