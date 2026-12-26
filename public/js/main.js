// Starts everything: saving, loading a stage, the order of the story, the loop and the picture.
const SAVE_KEY = 'finding-ahi';
const save = (() => {
  try { return {stage: 0, best: -1, letters: [], pearls: 0, ...JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')}; } catch { return {stage: 0, best: -1, letters: [], pearls: 0}; }
})();
// Stages are remembered by name, so a new one can be put between the others
const stageAt = (id, i) => { const n = STAGES.findIndex((s) => s.id === id); return n < 0 ? Math.min(i, STAGES.length - 1) : n; };
if (save.stageId) save.stage = stageAt(save.stageId, save.stage);
if (save.bestId) save.best = stageAt(save.bestId, save.best);
STAGES.forEach((s, i) => { s.chapter = (STAGES[i - 1]?.chapter || 0) + (s.part ? 0 : 1); });
function saveGame() {
  Object.assign(save, {letters: G.letters, pearls: G.pearls, stageId: STAGES[save.stage]?.id, bestId: STAGES[save.best]?.id});
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* storage blocked: the game still runs */ }
}

function loadLevel(i) {
  const def = STAGES[i];
  trySharper();
  const L = {...def, index: i, solids: [], hides: [], currents: [], met: new Set(), check: null};
  G.level = L;
  Object.assign(G, {ents: [], shots: [], parts: [], actors: [], boss: null, dark: L.dark || 0, ink: 0, slow: 1, hideEnts: false, named: false});
  UI.boss(null);
  UI.hint('');
  L.build(builder(L));
  plantFloor(L);
  P.place(...L.start);
  P.wear = GREEN;
  P.hp = P.max;
  UI.hearts();
  L.check = {x: P.x, y: P.y};
  Object.assign(Lalu, {on: true, x: P.x - 60, y: P.y - 40, to: null, sayTime: 0});
  L.begin?.(L);
  cam.focus = null;
  cam.zTo = L.zoom || 1;
  snapCamera();
}
/** The round fade closes on the turtle */
function aimIris() {
  post.center = G.mode === 'beach' ? [0.5, 0.45] : [clamp(((P.x - cam.x) * cam.z) / cam.w, 0.1, 0.9), clamp(1 - ((P.y - cam.y) * cam.z) / cam.h, 0.15, 0.85)];
}

/* ---------- the order of things ---------- */
function toTitle() {
  G.mode = 'title';
  G.paused = false;
  for (const id of ['menu', 'over', 'end']) $(id).hidden = true;
  UI.playing(false);
  UI.boss(null);
  story(async () => {
    aimIris();
    await irisTo(0, 2.4);
    loadLevel(0);
    G.hideEnts = true;
    Lalu.on = false;
    Object.assign(P, {pose: 'sit', wear: GREEN_TOWEL, x: 300, y: floorY(300) - 12, mood: 'bored', inv: 0});
    cam.focus = {x: 430, y: 470};
    cam.zTo = 1.12;
    snapCamera();
    song('piano');
    titleButtons();
    $('title').hidden = false;
    post.center = [0.4, 0.4];
    await irisTo(2.6);
    for (;;) {
      await wait(rand(4, 7));
      P.mood = 'up';
      G.asks = 3.4;
      await wait(3.6);
      P.mood = 'bored';
    }
  });
}
function titleButtons() {
  $('continue').hidden = save.best < 0;
  $('play').textContent = tr(save.best < 0 ? 'শুরু করো' : 'নতুন করে শুরু');
  const box = $('chapters');
  box.replaceChildren();
  if (save.best < 0) return;
  STAGES.forEach((s, i) => {
    if (s.part) return;
    const el = document.createElement('button');
    el.textContent = `${bn(s.chapter)}. ${tr(s.title)}`;
    el.disabled = i > save.best;
    el.onclick = () => begin(() => playStage(i));
    box.append(el);
  });
}
/** First tap: sound, full screen, sideways */
function begin(run) {
  Sound.unlock();
  J.start();
  if (G.touch && document.fullscreenEnabled && !document.fullscreenElement) {
    document.documentElement.requestFullscreen({navigationUI: 'hide'}).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
  }
  navigator.wakeLock?.request('screen').catch(() => {});
  $('title').hidden = true;
  run();
}
function newGame() {
  G.letters = [];
  G.pearls = 0;
  save.stage = 0;
  UI.count('pearls', 0);
  UI.count('letters', 0);
  intro();
}

function intro() {
  G.mode = 'play';
  story(async () => {
    song('piano');
    Lalu.to = {x: 420, y: 560, face: -1};
    await scene(async () => {
      post.iris = post.irisTo = 2.6;
      P.go = null;
      cam.focus = {x: 350, y: 600};
      cam.zTo = 1.9;
      P.mood = 'up';
      await wait(0.8);
      await say(['hero', 'আমার আহিই টা কই?', 'bored']);
      Object.assign(Lalu, {on: true, x: 760, y: 420});
      await wait(1.1);
      P.mood = 'bored';
      await say(
        ['lalu', 'আবার শুরু হইলো! তিন দিন ধরে তোয়ালে মাথায় দিয়ে এক কথা, "আহিই টা কই, আহিই টা কই"!'],
        ['hero', 'ওকে ছাড়া কিচ্ছু ভালো লাগে না রে, লালু...', 'sad']);
      // The memory
      post.sepiaTo = 1;
      post.flash = 0.9;
      const y0 = P.y;
      Object.assign(P, {pose: 'swim', wear: GREEN_BARE, x: 330, y: 470, mood: 'blink'});
      Lalu.on = false;
      const A = makeAhi(470, 460);
      A.mood = 'happy';
      G.actors.push(A);
      cam.focus = {x: 410, y: 450};
      cam.zTo = 1.7;
      snapCamera();
      await wait(1.2);
      await say(
        ['ahi', 'এই শোনো না! আজকে বিচে যাবা আমার সাথে? সূর্যাস্ত দেখবো!', 'happy'],
        ['hero', 'উঁ... আরেকটু ঘুমাই। কালকে যাই?', 'blink'],
        ['ahi', 'তুমি না! সবসময় খালি "কালকে"!', 'sad']);
      song();
      sfx('rumble', {vol: 0.8});
      shake(7);
      const grab = {
        reach: 0, x: 1050, y: 380,
        draw(c) { for (const d of [-1, 1]) drawArm(c, this.x, this.y + d * 60, 640 * this.reach, 70, (p) => Math.PI + d * -0.12 * (1 - p) * 3 + Math.sin(p * 5 + G.time * 3 + d) * 0.16, '#3b1478', '#1e0b3a', '#8f6bc0'); },
      };
      G.actors.push(grab);
      A.mood = 'open';
      cam.focus = {x: 480, y: 430};
      cam.zTo = 1.3;
      await tween(0.9, (k) => { grab.reach = k * 0.95; });
      A.face = -1;
      A.mood = 'sad';
      sfx(['octo1']);
      await say(['octo', 'হে হে হে... "কালকে"? কালকে আর আসবে না!']);
      sfx('splash');
      P.mood = 'open';
      await tween(1.3, (k) => { A.x = lerp(470, 1250, k); A.y = 460 - k * 60; grab.x = lerp(1050, 1900, k); }, (t) => t * t);
      await say(['ahi', 'তোয়ালে মিয়াআআ! বাঁচাওওও!', 'sad']);
      post.flash = 0.9;
      post.sepiaTo = 0;
      G.actors = [];
      Object.assign(P, {pose: 'sit', wear: GREEN_TOWEL, x: 300, y: y0, mood: 'sad', vx: 0, vy: 0, tilt: 0});
      Object.assign(Lalu, {on: true, x: 420, y: 560});
      cam.focus = {x: 360, y: 600};
      cam.zTo = 1.9;
      snapCamera();
      song('piano');
      await wait(1);
      await say(
        ['lalu', 'শোন! এইভাবে বসে থাকলে ও ফিরবে না!'],
        ['lalu', 'ইউ হ্যাভ টু ফাইট! ইউ হ্যাভ টু লুক ফর আহি!'],
        ['hero', '...ঠিক বলছিস।', 'sad']);
      P.mood = 'angry';
      cam.zTo = 2.3;
      cam.focus = {x: 310, y: 640};
      await say(['hero', 'আর কালকে না। আজকেই!', 'angry']);
      sfx('dash1');
      J.win();
      bubbles(P.x, P.y, 22, 24);
      // The towel comes off his head and becomes a cape
      P.wear = GREEN;
      burst('star', P.x, P.y - 20, 14, 240, {r: 7});
      P.pose = 'swim';
      P.vy = -260;
      P.go = {x: 340, y: 430};
      cam.focus = {x: 380, y: 470};
      cam.zTo = 1.3;
      await wait(1);
      await say(['lalu', 'এই তো! আমিও যাবো তোর সাথে। চল!']);
    });
    P.mood = null;
    post.sepiaTo = 0;
    G.actors = [];
    Object.assign(P, {pose: 'swim', wear: GREEN});
    Object.assign(Lalu, {on: true, to: null});
    await runStage(0, false);
  });
}

function playStage(i) {
  G.mode = 'play';
  G.letters = [...save.letters];
  G.pearls = save.pearls;
  story(async () => runStage(i, true));
}
/** Plays stage `i` and then the next one, until the story is over */
async function runStage(i, fresh) {
  for (; i < STAGES.length; i++) {
    save.stage = i;
    save.best = Math.max(save.best, i);
    saveGame();
    if (fresh) {
      if (post.iris > 0) { aimIris(); await irisTo(0); }
      G.mode = 'play';
      loadLevel(i);
    }
    const L = G.level;
    G.hideEnts = false;
    P.mood = null;
    song(...L.music);
    UI.playing(true);
    UI.count('pearls', G.pearls);
    UI.count('letters', G.letters.length);
    if (fresh) {
      aimIris();
      await irisTo(2.6);
    }
    aside(() => UI.card(L.part ? '' : `${tr('অধ্যায়')} ${bn(L.chapter)}`, L.title, L.sub));
    await L.run(L);
    fresh = true;
  }
  await ending();
}

function tryAgain() {
  const L = G.level;
  $('over').hidden = true;
  G.mode = 'play';
  G.slow = 1;
  G.shots = [];
  G.ink = 0;
  P.place(L.check.x, L.check.y);
  P.hp = P.max;
  P.inv = 2.5;
  Object.assign(Lalu, {x: P.x - 60, y: P.y - 40});
  for (const e of G.ents) if (e.foe && !e.out) { Object.assign(e, {x: e.home.x, y: e.home.y, vx: 0, vy: 0}); if (e.state && e.type !== 'drop') { e.state = e.type === 'shark' ? 'swim' : 'lurk'; e.wait = 2; } }
  G.boss?.again();
  L.again?.(L);
  UI.hearts();
  post.flash = 0.7;
  J.check();
  Sound.music(...(G.song || []));
  snapCamera();
}
const COMFORT = ['খোলসটা উল্টায়ে গেছে। মনটা কিন্তু ভাঙে নাই।', 'আহি এখনো অপেক্ষা করতেছে।', 'আস্তে চলো, কিন্তু থামবা না।', 'লালু বলছে: ওঠ দোস্ত, আরেকবার!', 'কালকে না। আজকেই!'];

async function ending() {
  // Home, all together
  aimIris();
  await irisTo(0, 1.2);
  UI.playing(false);
  loadLevel(0);
  G.hideEnts = true;
  G.mode = 'play';
  song('ending');
  await scene(async () => {
    Object.assign(P, {x: 420, y: 400, mood: 'happy'});
    const A = makeAhi(500, 380);
    Object.assign(A, {face: 1, mood: 'happy'});
    const D = makeGiantShark();
    Object.assign(D, {stuck: true, soft: true, jaw: 0.15});
    const W = whaleActor(0, 0, 420);
    const crew = [[W, -40, -130], [D, -560, 90], [babyOcto(0, 0), 130, 70], [fishActor('neela', 0, 0, 20), 220, -60], [fishActor('holdi', 0, 0, 22), 300, 30], [fishActor('dora', 0, 0, 18), -190, 130], [fishActor('rani', 0, 0, 20), 60, 150], [fishActor('papri', 0, 0, 16), 370, -110]];
    crew[2][0].mood = 'happy';
    G.actors.push(...crew.map(([a]) => a), A);
    const lead = {x: 460, y: 390};
    cam.focus = lead;
    cam.zTo = 0.92;
    snapCamera();
    let end = 0;
    aside(() => UI.card('', 'বাড়ি ফেরার পথে', 'সবাই মিলে'));
    irisTo(2.6, 1).catch(() => {});
    await until((dt) => {
      end += dt;
      const rise = Math.max(0, end - 9.5);
      lead.x += 150 * dt;
      lead.y = 390 - rise * rise * 16;
      P.go = null;
      P.vx = 150;
      P.vy = -rise * 40;
      P.x = lead.x - 42;
      P.y = lead.y + 14 + Math.sin(G.time * 1.5) * 8;
      P.look = 1;
      A.x = lead.x + 40;
      A.y = lead.y - 6 + Math.sin(G.time * 1.5 + 1) * 8;
      A.stroke += dt * 5;
      Lalu.to = {x: lead.x + 6, y: lead.y - 76, face: 1};
      for (const [a, dx, dy] of crew) { a.x = lead.x + dx + Math.sin(G.time * 0.5 + dy) * 16; a.y = lead.y + dy + Math.sin(G.time + dx) * 10; a.face = 1; a.to = null; D.t += dt * 0.1; }
      if (Math.random() < dt * 3) part('heart', lead.x + rand(-60, 60), lead.y - 30, {r: rand(4, 8), life: 1.8, vx: 100});
      post.flash = Math.max(post.flash, clamp((end - 12.2) / 1.2, 0, 1));
      return end > 13.6 || G.skipping;
    });
  }, true);
  // The beach
  G.mode = 'beach';
  G.actors = [];
  G.parts = [];
  G.boss = null;
  Object.assign(cam, {x: 0, y: 0, z: 1, shake: 0});
  Beach.reset();
  song('ending', 'beach');
  post.flash = 1;
  post.iris = post.irisTo = 2.6;
  await scene(async () => {
    const {hero, ahi} = Beach;
    const mid = cam.w / 2;
    aside(() => tween(66, (k) => { Beach.sun = k; }, (t) => t));
    await tween(7, (k) => { hero.x = lerp(-60, mid - 44, k); ahi.x = lerp(-160, mid + 46, k); }, (t) => 1 - (1 - t) ** 1.6);
    hero.pose = 'front';
    hero.face = 1;
    ahi.pose = 'front';
    ahi.face = -1;
    await wait(1);
    await say(
      ['ahi', 'দেখছো? সূর্যটা কেমন আস্তে আস্তে পানিতে নামতেছে...', 'happy'],
      heroSays('সূর্যটাও আমার মতো। আস্তে চলে।', 'open'),
      ['ahi', 'হি হি! কিন্তু ঠিক সময়ে ঠিকই পৌঁছায়।', 'love']);
    burst('heart', mid, cam.h * 0.72, 9, 110, {life: 2.2});
    hero.pose = ahi.pose = 'back';
    await tween(2.2, (k) => { Beach.lean = k * 0.2; Beach.friends = k; hero.x = mid - lerp(44, 36, k); ahi.x = mid + lerp(46, 36, k); });
    await wait(5);
    await say(
      ['ahi', 'ঠান্ডা লাগতেছে একটু...', 'blink'],
      heroSays('এই নাও। তোয়ালেটা আজকে থেকে আমাদের দুইজনের।', 'happy'));
    await tween(1.2, (k) => { Beach.towel = k; });
    J.heart();
    burst('heart', mid, cam.h * 0.7, 14, 130, {life: 2.6});
    await tween(6, (k) => { Beach.zoom = lerp(1.12, 1.3, k); });
    await say(
      ['ahi', 'সবাই তোমাকে "তোয়ালে মিয়া" ডাকে। তোমার আসল নামটা কেউ জিজ্ঞেসই করে নাই, না?', 'open'],
      heroSays('না... কেউ কোনোদিন করে নাই।', 'sad'),
      ['ahi', 'আমি তো জানি। টিফ্ফি। আমার তোয়ালেওয়ালা টিফ্ফি।', 'love']);
    G.named = true;
    J.letter();
    burst('heart', mid, cam.h * 0.7, 16, 140, {life: 2.6});
    await wait(1.6);
    await say(
      ['ahi', 'কালকে আবার আসবা?', 'happy'],
      heroSays('কালকে, পরশু, তার পরের দিনও। প্রতিদিন।', 'love'));
    Beach.sun = Math.max(Beach.sun, 0.8);
    await tween(5, (k) => { Beach.zoom = lerp(1.3, 1, k); Beach.heart = k; });
    if (G.letters.length === LETTERS.length) await say(['ahi', 'সবগুলা চিঠি খুঁজে পাইছো?! তাহলে শেষ কথাটাও শোনো... তুমিই আমার ঘর।', 'love']);
    await wait(1.5);
  }, true);
  Beach.sun = 1;
  Object.assign(Beach, {heart: 1, towel: 1, friends: 1, zoom: 1, lean: 0.2});
  Object.assign(Beach.hero, {pose: 'back', x: cam.w / 2 - 36});
  Object.assign(Beach.ahi, {pose: 'back', x: cam.w / 2 + 36});
  save.stage = 0;
  saveGame();
  const box = $('end');
  box.innerHTML = `<h2>${tr('সমাপ্ত')}</h2><p>${tr('আহিকে পাওয়া গেছে')} ♥ ${tr('চিঠি')} ${bn(G.letters.length)}/${bn(LETTERS.length)} · ${tr('মুক্তা')} ${bn(G.pearls)}<br><b>${tr('তোয়ালেওয়ালা কচ্ছপটার নাম টিফ্ফি')} 🐢</b></p><div class="row"><button class="main">${tr('শুরুর পাতা')}</button></div><small>${tr('সঙ্গীত ও শব্দ (CC0 / পাবলিক ডোমেইন)')}: Cleyton Kauffman, SubspaceAudio, nene, Centurion_of_war, isaiah658, Some Weirdo, rubberduck, trazzz123, BigSoundBank, OpenGameArt. ${tr('তিমির গান আসল রেকর্ডিং।')}</small>`;
  box.querySelector('button').onclick = toTitle;
  box.hidden = false;
  G.mode = 'end';
  await until(() => false);
}

/* ---------- buttons ---------- */
$('play').onclick = () => begin(newGame);
$('continue').onclick = () => begin(() => playStage(Math.min(save.stage || 0, STAGES.length - 1)));
$('pause').onclick = () => UI.togglePause(true);
$('resume').onclick = () => UI.togglePause(false);
$('voice').onclick = () => { Sound.toggleVoice(); UI.menuWords(); };
$('sound').onclick = () => { Sound.toggle(); UI.menuWords(); };
for (const el of document.querySelectorAll('.lang')) el.onclick = () => {
  Lang.toggle();
  titleButtons();
  UI.menuWords();
  UI.count('pearls', G.pearls);
  UI.count('letters', G.letters.length);
  UI.hint('');
  Talk.again();
  if (!$('bossbar').hidden && G.boss) UI.boss(G.boss.name, G.boss.hp / G.boss.full);
};
$('full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
$('full').classList.toggle('no', !document.fullscreenEnabled);
$('home').onclick = $('quit').onclick = toTitle;
$('again').onclick = tryAgain;
addEventListener('resize', layout);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && G.mode === 'play') UI.togglePause(true);
  Sound.sleep(document.hidden);
});

/* ---------- loop ---------- */
function update(dt) {
  G.time += dt;
  tickWaiters(dt);
  Talk.update(dt);
  if (G.asks > 0) G.asks -= dt;
  if (UI.hintTime > 0 && (UI.hintTime -= dt) <= 0) $('hint').hidden = true;
  if (G.mode === 'beach' || G.mode === 'end') {
    Beach.upd(dt);
    moveParticles(dt);
    return;
  }
  const L = G.level;
  if (!L) return;
  movePlayer(dt);
  Lalu.upd(dt);
  L.update?.(L, dt);
  if (!G.hideEnts) {
    for (const e of G.ents) if (onView(e, 420) && !(G.cine && e.foe && !e.out)) e.upd(dt);
    G.ents = G.ents.filter((e) => !e.gone);
  }
  moveShots(dt);
  G.boss?.upd(dt);
  for (const a of G.actors) a.upd?.(dt);
  G.actors = G.actors.filter((a) => !a.gone);
  moveParticles(dt);
  moveCamera(dt);
  if (Math.random() < dt * 2.2) part('bubble', cam.x + rand(0, cam.w), cam.y + cam.h + 10, {r: rand(2, 8), life: rand(4, 9)});
  G.ink = Math.max(0, G.ink - dt / 3.4);
  if (P.dead > 2.3 && $('over').hidden) {
    $('over').hidden = false;
    $('over').querySelector('p').textContent = tr(pick(COMFORT));
    J.over();
  }
}
function updatePost(dt) {
  post.chroma = Math.max(0, post.chroma - dt * 2.2);
  post.flash = Math.max(0, post.flash - dt * 1.1);
  post.sepia = glide(post.sepia, post.sepiaTo, 5, dt);
  const d = post.irisTo - post.iris;
  post.iris = Math.abs(d) <= dt * post.irisSpeed ? post.irisTo : post.iris + Math.sign(d) * dt * post.irisSpeed;
  for (const s of post.shocks) s.age += dt * 0.9;
  post.shocks = post.shocks.filter((s) => s.age < 1);
}

function drawWorld() {
  const c = ctx;
  const L = G.level;
  const s = pixel * cam.z;
  G.lights = [];
  c.setTransform(s, 0, 0, s, cam.shake ? rand(-1, 1) * cam.shake * pixel * 0.6 : 0, cam.shake ? rand(-1, 1) * cam.shake * pixel * 0.6 : 0);
  drawBack(c);
  c.save();
  c.translate(-cam.x, -cam.y);
  drawRocksOf(c);
  drawFloor(c);
  drawDecos(c);
  for (const p of L.plants) if (!p.hide && inView(p.x, 60)) drawPlant(c, p);
  for (const p of L.plants) if (p.hide && p.leafy && inView(p.x, 60)) drawPlant(c, p);
  for (const z of L.currents) if (inView((z.x0 + z.x1) / 2, 700)) {
    c.strokeStyle = 'rgb(255 255 255 / 0.3)';
    c.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const k = (G.time * 0.55 + i * 0.377) % 1;
      const x = z.vx ? lerp(z.x0, z.x1, k) : z.x0 + ((i * 61) % (z.x1 - z.x0));
      const y = z.vx ? z.y0 + ((i * 47) % (z.y1 - z.y0)) : lerp(z.y1, z.y0, z.vy < 0 ? k : 1 - k);
      c.globalAlpha = Math.sin(k * Math.PI);
      c.beginPath();
      c.moveTo(x, y);
      if (z.vx) c.quadraticCurveTo(x + 24, y - 6, x + 54, y);
      else c.quadraticCurveTo(x - 6, y - 20, x, y - 44);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  for (const a of G.actors) a.draw(c);
  if (!G.hideEnts) for (const e of G.ents) if (onView(e, 160)) e.draw(c);
  G.boss?.draw(c);
  L.drawOver?.(L, c);
  Lalu.draw(c);
  drawPlayer(c);
  if (P.show) G.lights.push({x: P.x + P.face * 20, y: P.y, r: 330});
  drawShots(c);
  for (const p of L.plants) if (p.hide && !p.leafy && inView(p.x, 60)) drawPlant(c, p);
  drawParticles(c);
  if (G.asks > 0) balloon(c, P.x + 10, P.y - 52, 'আমার আহিই টা কই?', Math.min(1, G.asks * 2, (3.4 - G.asks) * 4), 18);
  c.restore();
  const dark = Math.max(G.dark, G.ink * 0.9);
  if (dark > 0.02) drawDark(c, dark);
  if (!STEPS[speed.step].lite) drawFront(c);
}

let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const ms = now - last;
  last = now;
  if (ms > 0) watchSpeed(ms);
  const real = Math.min(0.034, Math.max(0, ms / 1000));
  readInput();
  if (!G.paused) {
    if (G.slow < 1 && !G.cine && !P.dead) G.slow = Math.min(1, G.slow + real * 1.6);
    update(real * G.slow);
    updatePost(real);
  }
  Sound.update(real, Talk.open || G.paused);
  const beach = G.mode === 'beach' || G.mode === 'end';
  if (beach) {
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
    Beach.draw(ctx);
    drawParticles(ctx);
  } else if (G.level) drawWorld();
  else return;
  if (!present) return;
  const T = THEMES[G.level.theme];
  const weak = P.hp === 1 && G.mode === 'play' && !G.cine ? 0.5 + Math.sin(G.time * 6) * 0.5 : 0;
  const tint = beach ? [1.02, 1, 1] : [T.tint[0] + weak * 0.12, T.tint[1] - weak * 0.1, T.tint[2] - weak * 0.1];
  const shocks = new Float32Array(16);
  post.shocks.forEach((s, i) => shocks.set([s.x, s.y, s.age, s.power], i * 4));
  present(screen2d, {
    size: [cam.w, cam.h], time: G.time % 1000, camx: beach ? 0 : cam.x, water: beach ? 0 : 1, rays: beach ? 0 : T.rays * (1 - G.dark * 0.6), chroma: post.chroma, flash: post.flash * 0.9, iris: post.iris, bloom: beach ? 0.4 : 0.42 + G.dark * 0.4,
    vig: (beach ? 0.45 : 0.62) + weak * 0.3, sepia: post.sepia, tint, rayColor: T.ray, flashColor: post.flashColor, center: post.center, shock: shocks, lite: STEPS[speed.step].lite ? 1 : 0,
  });
}

G.letters = [...save.letters];
G.pearls = save.pearls;
Lang.apply();
layout();
toTitle();
requestAnimationFrame(frame);
// ?stage=lair starts there at once (for trying out a new stage)
const jump = STAGES.findIndex((s) => s.id === new URLSearchParams(location.search).get('stage'));
if (jump >= 0) begin(() => playStage(jump));
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
