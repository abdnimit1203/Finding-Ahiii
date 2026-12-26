// All stages in order. To add one: copy a block, give it an id, a theme from THEMES (world.js),
// a length, `build` for what stands in it and `run` for its story. See README.md.
const LETTERS = [
  '"তুমি এই চিঠি পেলে বুঝবো, তুমি অবশেষে উঠে দাঁড়াইছো। আমি জানতাম!"',
  '"এইখানে প্রথম দেখা হইছিলো আমাদের, মনে আছে? তুমি তখনও ঘুমাচ্ছিলা।"',
  '"ভয় পেও না। আমি তোমার তোয়ালের একটা সুতা সাথে রাখছি।"',
  '"হাঙর দেখলে শ্যাওলার ভিতরে ঢুকে যাবা। বুদ্ধিটা কিন্তু আমার!"',
  '"তুমি আস্তে চলো, কিন্তু থামো না। এইটাই আমার সবচেয়ে ভালো লাগে।"',
  '"দাঁতাল আসলে খারাপ না। ওর চোখে আমি কান্না দেখছি।"',
  '"এখানে খুব অন্ধকার। কিন্তু চোখ বন্ধ করলে তোমাকে দেখি, আর আলো হয়ে যায়।"',
  '"অক্টোরাজ রাতে একা একা কাঁদে। কেউ ওর সাথে কখনো কথা বলে নাই।"',
  '"সূর্যাস্তটা এখনো বাকি আছে কিন্তু। আমি অপেক্ষা করতেছি। — তোমার আহি"',
];

/** Things `build` can put into a level */
function builder(L) {
  const rnd = seeded((L.seed || 5) * 13 + 3);
  const add = (...e) => G.ents.push(...e);
  const b = {
    rnd, add,
    rock(x, y, r) { L.solids.push({x, y, r, v: Math.floor(rnd(0, 5.99)), flip: rnd(0, 1) > 0.5}); },
    /** Rocks from top and bottom with an opening at `gapY` */
    pillar(x, gapY, gap = 210) {
      for (let y = gapY - gap / 2 - 50; y > -60; y -= 62) b.rock(x + rnd(-13, 13), y, rnd(46, 56));
      for (let y = gapY + gap / 2 + 50; y < WH + 40; y += 62) b.rock(x + rnd(-13, 13), y, rnd(46, 56));
    },
    /** A hill of rocks on the floor */
    reef(x, tall, wide = 1) {
      for (let w = 0; w < wide; w++) for (let y = WH - 30; y > WH - 30 - tall + Math.abs(w - (wide - 1) / 2) * 50; y -= 60) b.rock(x + w * 74 + rnd(-12, 12), y, rnd(44, 56));
    },
    roof(x, tall, wide = 1) {
      for (let w = 0; w < wide; w++) for (let y = -10; y < tall - Math.abs(w - (wide - 1) / 2) * 50; y += 60) b.rock(x + w * 74 + rnd(-12, 12), y, rnd(44, 56));
    },
    /** Cracked stones that must be broken */
    wall(x, y0, y1) { for (let y = y0; y <= y1; y += 58) L.solids.push({x: x + rnd(-5, 5), y, r: 32, crack: true, hp: 2, v: 6, flip: rnd(0, 1) > 0.5}); },
    /** A bow of pearls */
    pearls(x0, y0, x1, y1, n = 7, bow = 0) { for (let i = 0; i < n; i++) { const k = i / (n - 1); add(pearl(lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * Math.PI) * bow)); } },
    hide(x0, x1) { L.hides.push({x0, x1}); },
    current(x0, x1, y0, y1, vx, vy) { L.currents.push({x0, x1, y0, y1, vx, vy}); },
  };
  return b;
}

/** The whole arena of a villain fits on the screen, also on a computer's, which is less wide than a phone's */
const seeAll = (L) => { L.zoom = Math.min(1, cam.w / (L.maxX - L.minX)); };
const lookAt = (x, y, z = 1.35) => { cam.focus = {x, y}; cam.zTo = z; };
const heroSays = (text, mood) => ['hero', text, mood];

const STAGES = [
  /* ------------------------------------------------ 1 */
  {
    id: 'garden', title: 'প্রবাল বাগান', sub: 'যেখান থেকে সব শুরু', theme: 'garden', music: ['ocean'], length: 7000, start: [300, 420], seed: 7,
    build(b) {
      b.pearls(620, 420, 1000, 420, 7, 90);
      b.reef(1180, 190, 2);
      b.add(crab(1000), jelly(1420, 330, 70));
      b.pearls(1180, 330, 1420, 480, 6, 60);
      b.add(friend('holdi', 1700, 440, async (me) => {
        await say(
          ['holdi', 'আরে, তোয়ালে মিয়া! তুই বের হইছিস? সূর্য কোন দিকে উঠলো আজ?'],
          heroSays('খালা, আমার আহিই টা কই?', 'sad'),
          ['holdi', 'গোলাপি মেয়েটা? একটা কালো ছায়া টেনে নিয়ে গেল পুব দিকে... চিৎকারটা এখনো কানে লাগে।'],
          ['holdi', 'সামনে ফাটা পাথরের দেয়াল। ঢিল মার, নাইলে জোরে ছুটে ধাক্কা দে, ভেঙে যাবে!']);
        me.leave = true;
        UI.hint(G.touch ? 'ফাটা পাথর: পাথর ছোড়ো বা "ছুট" দিয়ে ভাঙো' : 'ফাটা পাথর: Space দিয়ে পাথর ছোড়ো, বা Shift দিয়ে ছুটে ভাঙো', 6);
      }));
      b.pillar(2080, 420, 220);
      b.wall(2080, 335, 505);
      b.add(letter(2240, 180, 0), puffer(2520, 380), jelly(2760, 260, 90), crab(2700));
      b.pearls(2350, 300, 2850, 300, 8, -120);
      b.add(clam(3000), passer('dora', 3180, 300, 'আহি? খুব মিষ্টি মেয়ে!'));
      b.roof(3380, 260, 2);
      b.reef(3700, 270, 2);
      b.add(urchin(3560, 420, 60), puffer(3950, 300), jelly(4120, 460, 80));
      b.pearls(3400, 480, 3850, 260, 8, 0);
      b.add(letter(3737, 650 - 330, 1));
      b.pillar(4420, 300, 200);
      b.pillar(4760, 500, 200);
      b.add(jelly(4590, 400, 130), crab(5000), puffer(5100, 420), puffer(5250, 250));
      b.pearls(4420, 300, 4760, 500, 7, 0);
      b.add(passer('papri', 5380, 480, 'সামনে সর্দার বসে আছে... সাবধান!'), letter(5560, 130, 2), clam(5700));
      b.pearls(5450, 200, 5700, 200, 5, 40);
    },
    async run(L) {
      if (!L.resumed) await wait(0.2);
      UI.hint(G.touch ? 'বাম পাশে আঙুল রেখে সাঁতার কাটো' : 'তীর বা WASD দিয়ে সাঁতার কাটো', 6);
      await until(() => P.x > 620);
      UI.hint(G.touch ? 'গোলাপি বাটনে পাথর ছোড়ো, নীল বাটনে জোরে ছুট' : 'Space দিয়ে পাথর, Shift দিয়ে জোরে ছুট', 6);
      await until(() => P.x > 6060 && !P.dead);
      // The crab chief
      Object.assign(L, {minX: 5830, maxX: 5830 + Math.max(1120, cam.w)});
      seeAll(L);
      L.check = {x: 6000, y: 420};
      const B = (G.boss = makeCrabBoss(L.maxX - 190));
      Lalu.on = true;
      song('chase');
      await scene(async () => {
        P.go = {x: 6050, y: 450};
        lookAt(B.x - 90, 560, 1.4);
        await wait(0.9);
        shake(6);
        await say(
          ['crab', 'হে হে হে! দাঁড়া, দাঁড়া! এই গেট দিয়ে কেউ যায় না!'],
          heroSays('সরেন ভাই। আমি আহিকে খুঁজতে যাচ্ছি।', 'open'),
          ['crab', 'জানি তো! অক্টোরাজ আমারে এক সিন্দুক মুক্তা দিছে। কাজ একটাই, তোরে আটকানো!'],
          ['crab', 'সারাজীবন বালি খুঁড়ে একটা মুক্তাও পাই নাই। আজকে আমি বড়লোক! হে হে হে!'],
          ['crab', 'আর মেয়েটা? যাওয়ার সময় কী কান্না! "তোয়ালে মিয়া আসবে, আসবে"... কেউ আসে নাই!']);
        lookAt(P.x, P.y, 1.8);
        await say(heroSays('...আসছি তো।', 'angry'));
      });
      UI.boss(B.name, 1);
      UI.hint('ও লাফ দিলে উপরে থাকো! ঢেউ নিচ দিয়ে যায়', 5);
      await until(() => B.done);
      await wait(0.5);
      song('ocean');
      J.win();
      await scene(async () => {
        G.slow = 1;
        lookAt((P.x + B.x) / 2, 520, 1.25);
        await wait(1);
        await say(
          ['crab', 'উফ! থাম থাম থাম! হার মানলাম!', 'hurt'],
          ['lalu', 'সর্দার, তোমার মুক্তা তো কাচের! এই দেখো, ভেঙে গেল!'],
          ['crab', 'কী?! নকল?! ওই আট-পাওয়ালা আমারেও ঠকাইছে!', 'hurt'],
          heroSays('আহি কই?', 'angry'),
          ['crab', 'অন্ধকার খাদে নিয়ে গেছে। শ্যাওলার বন পার হয়ে যাইতে হবে। কিন্তু সাবধান... ওই বন দাঁতালের।'],
          ['crab', 'যা ভাই। আর শোন... মেয়েটা কাঁদতে কাঁদতেও তোর নামই নিতেছিলো।']);
        P.go = {x: L.maxX + 80, y: 380};
        P.goSpeed = 300;
        L.maxX += 400;
        await wait(1.1);
      });
    },
  },
  /* ------------------------------------------------ 2a */
  {
    id: 'kelp', title: 'শ্যাওলার বন', sub: 'দাঁতালের এলাকা', theme: 'kelp', music: ['ocean'], length: 6500, start: [200, 380], seed: 21,
    build(b) {
      b.pearls(420, 360, 760, 360, 6, 70);
      b.add(friend('neela', 900, 420, async (me) => {
        await say(
          ['neela', 'শ্শ্! আস্তে কথা বলো। এই বনে দাঁতালের দল ঘোরে।'],
          heroSays('আমি আহিকে খুঁজতেছি। গোলাপি, মাথায় লাল ফিতা।', 'open'),
          ['neela', 'দেখছি। ও খুব সাহসী মেয়ে। টেনে নিয়ে যাওয়ার সময়ও বোতলে চিঠি ভরে ছুড়ে দিচ্ছিলো।'],
          ['neela', 'ঘন শ্যাওলার ভিতরে ঢুকলে হাঙর তোমাকে দেখতে পায় না। মনে রাইখো।']);
        me.leave = true;
        UI.hint('ঘন শ্যাওলায় লুকালে হাঙর তোমাকে হারিয়ে ফেলে', 6);
      }, 21));
      b.hide(1250, 1480);
      b.add(shark(1700, 380, 260), letter(1365, 640, 3));
      b.pearls(1500, 250, 1900, 250, 7, 60);
      b.reef(2020, 260, 2);
      b.add(jelly(2230, 260, 90, [170, 255, 170]), puffer(2400, 480));
      b.current(2500, 3000, 120, 420, 210, 0);
      b.pearls(2550, 270, 2980, 270, 8, 0);
      b.add(urchin(2750, 560, 40), urchin(2950, 130));
      b.hide(3080, 3260);
      b.add(clam(3180), shark(3560, 300, 280), passer('nilu', 3330, 540, 'আমি কিছু দেখি নাই, কিছু জানি নাই!'));
      b.pillar(3950, 460, 210);
      b.wall(3950, 375, 545);
      b.add(letter(4100, 640, 4), crab(4260), jelly(4300, 280, 110, [170, 255, 170]));
      b.hide(4460, 4650);
      b.add(shark(4850, 430, 300), shark(5250, 240, 240));
      b.pearls(4700, 560, 5200, 560, 8, 60);
      b.reef(5050, 200, 2);
      b.roof(5450, 280, 2);
      b.add(puffer(5650, 460), letter(5487, 370, 5), clam(5800));
      b.current(5550, 5700, 100, 640, 0, -90);
      b.pearls(5900, 380, 6200, 380, 6, 50);
    },
    async run(L) {
      await until(() => P.x > 6130 && !P.dead);
      song();
      await scene(async () => {
        P.go = {x: 6100, y: 380};
        lookAt(6120, 380, 1.3);
        G.dark = 0;
        await wait(0.8);
        sfx('rumble', {vol: 0.7});
        shake(6);
        await say(['lalu', 'এই... পানি কাঁপতেছে কেন?']);
        const D = makeGiantShark();
        Object.assign(D, {x: 5450, y: 390, stuck: true, jaw: 0.1});
        G.actors.push(D);
        P.look = -1;
        lookAt(5880, 390, 0.95);
        sfx('shark2', {rate: 0.5});
        await tween(1.8, (k) => { D.x = lerp(5300, 5700, k); });
        await say(
          ['shark', 'হে হে হে... গন্ধ পাইছি। কচ্ছপের গন্ধ।'],
          heroSays('...লালু। আস্তে আস্তে পিছা।', 'open'),
          ['shark', 'জানিস, এই সাগরে আমি সবচেয়ে একা। আমাকে দেখলেই সবাই পালায়। জন্মদিনেও কেউ আসে নাই।', 'soft'],
          ['shark', 'অক্টোরাজ কথা দিছে, তোকে ধরে দিলে ও আমার বন্ধু হবে। আমার প্রথম বন্ধু!'],
          ['shark', 'তাই... মাফ করিস। হে হে... দৌড়া!']);
        await tween(0.5, (k) => { D.jaw = k; });
        song('chase');
        sfx('roar', {vol: 0.8});
        shake(15);
        P.look = 1;
        P.go = {x: 6480, y: 380};
        P.goSpeed = 560;
        await tween(1, (k) => { D.x = lerp(5700, 6100, k); });
      }, true);
    },
  },
  /* ------------------------------------------------ 2b */
  {
    id: 'chase', part: true, title: 'দৌড়া!', sub: 'পিছনে তাকাইও না', theme: 'storm', music: ['chase'], length: 11400, start: [420, 380], seed: 33, speed: 285, helper: true,
    build(b) {
      let gap = 380;
      for (let i = 0; i < 20; i++) {
        const x = 1300 + i * 460;
        gap = clamp(gap + b.rnd(-190, 190), 190, 570);
        const kind = i % 5;
        if (kind === 3) {
          b.pillar(x, gap, 190);
          b.wall(x, gap - 58, gap + 62);
        } else if (kind === 4) {
          b.add(urchin(x, gap - 130, 40), urchin(x + 60, gap + 130, 40), jelly(x + 220, gap, 60));
        } else if (kind === 1) {
          if (gap > 380) b.roof(x, gap - 60, 2);
          else b.reef(x, 640 - gap, 2);
        } else b.pillar(x, gap, 215);
        b.pearls(x - 150, gap, x + 90, gap, 5, 0);
      }
      b.add(clam(4380), clam(7600));
    },
    begin(L) {
      L.scroll = Math.max(0, P.x - 420);
      L.giant = makeGiantShark();
      L.giant.x = L.scroll - 330;
    },
    update(L, dt) {
      if (G.cine || L.over) return;
      if (!P.dead) L.scroll = Math.min(L.length - cam.w, L.scroll + L.speed * dt);
      // Passing a clam is enough here, nobody can stop
      for (const e of G.ents) if (e.open !== undefined && !e.on && P.x > e.x - 40) { e.on = true; L.check = {x: e.x, y: 380}; J.check(); heal(2); }
      const left = L.scroll + 64;
      if (P.x < left && !P.dead) {
        P.x = left;
        const stuck = L.solids.find((s) => near(s, P, s.r + P.r - 6));
        if (stuck && P.ghost <= 0) {
          P.inv = Math.min(P.inv, 0);
          hurt(left - 50);
          P.ghost = 1.6;
        }
      }
      P.x = Math.min(P.x, L.scroll + cam.w - 70);
      L.giant.upd(dt);
    },
    drawOver(L, c) { L.giant?.draw(c); },
    again(L) { L.scroll = Math.max(0, L.check.x - 420); L.giant = makeGiantShark(); P.y = 380; for (const s of L.solids) if (Math.abs(s.x - L.check.x) < 160 && near(s, P, s.r + 40)) P.ghost = 2; },
    async run(L) {
      UI.hint(G.touch ? 'থামবা না! ফাটা পাথর "ছুট" দিয়ে ভাঙো' : 'থামবা না! ফাটা পাথর Shift দিয়ে ভাঙো', 5);
      await until(() => L.scroll >= L.length - cam.w - 2 && !P.dead);
      L.over = true;
      const D = L.giant;
      await scene(async () => {
        const wallX = L.length - 170;
        P.inv = 5;
        P.ghost = 9;
        lookAt(L.length - 420, 380, 1.1);
        P.go = {x: L.length - 210, y: 380};
        P.goSpeed = 420;
        D.stuck = true;
        D.jaw = 1;
        await tween(0.9, (k) => { D.x = lerp(D.x, wallX - 380, k * 0.3); D.y = lerp(D.y, 380, k); });
        P.go = {x: L.length - 230, y: 190};
        G.slow = 0.5;
        await wait(0.45);
        await tween(0.35, (k) => { D.x = lerp(wallX - 380, wallX - 200, k); });
        G.slow = 1;
        song();
        shake(18);
        post.flash = 0.6;
        shock(0.7, 0.5, 1.4);
        sfx('slam2');
        sfx('rumble');
        sfx('break1', {rate: 0.6});
        const pile = [[90, -70], [96, 60], [20, -112], [10, 104], [160, -10]].map(([dx, dy]) => ({x: D.x + 150 + dx, y: D.y + dy, r: 50, v: 2}));
        L.solids.push(...pile);
        burst('chip', D.x + 200, D.y, 24, 420, {r: 9, life: 1.5});
        D.jaw = 0;
        D.lean = 0.05;
        D.soft = true;
        await wait(1.6);
        P.look = -1;
        lookAt(D.x + 120, 340, 1.3);
        await say(
          ['shark', 'আআহ! আটকে গেছি! নড়তে পারতেছি না!', 'soft'],
          ['lalu', 'বাঁচলাম! চল পালাই!']);
        P.go = {x: L.length - 300, y: 230};
        await wait(1);
        await say(
          heroSays('...ও এইভাবে থাকলে মরে যাবে, লালু।', 'sad'),
          ['shark', 'যা না! হাসবি না? সবাই তো হাসে।', 'soft'],
          heroSays('আমিও আগে শুধু বসে থাকতাম। একা একা খুব খারাপ লাগে, জানি।', 'open'));
        for (const r of pile) {
          r.crack = true;
          P.throwing = 1;
          breakRock(r);
          await wait(0.32);
        }
        song('piano');
        await tween(1.2, (k) => { D.x -= 1.4; D.lean = 0.05 * (1 - k); });
        await say(
          ['shark', 'তুই... আমাকে বাঁচাইলি? আমি তো তোরে খাইতে আসছিলাম!', 'soft'],
          heroSays('বন্ধু কিনে পাওয়া যায় না রে। এমনি এমনি হয়।', 'happy'),
          ['shark', '...কেউ আমাকে কোনোদিন এইভাবে বলে নাই।', 'soft'],
          ['shark', 'সামনে অন্ধকার খাদ। অক্টোরাজের আট হাত, আর কালির বিষ। দরকার হইলে একটা ডাক দিস। আমি আসবো।', 'soft']);
        burst('heart', D.x + 180, D.y - 60, 8, 120);
        P.look = 1;
        await wait(1);
      });
    },
  },
  /* ------------------------------------------------ 3a */
  {
    id: 'abyss', title: 'অন্ধকার খাদ', sub: 'যেখানে আলো পৌঁছায় না', theme: 'abyss', music: ['abyss'], length: 6000, start: [200, 300], seed: 45, dark: 0.93, helper: true,
    build(b) {
      const blue = [120, 220, 255];
      b.pearls(380, 330, 720, 420, 6, 0);
      b.add(jelly(900, 380, 110, blue), jelly(1150, 280, 90, blue), passer('rani', 640, 540, 'আলো দেখে কাছে যাইও না। সব আলো ভালো না!'));
      b.pillar(1400, 480, 210);
      b.add(angler(1750, 380), dropRock(1950), dropRock(2100), letter(1580, 170, 6));
      b.pearls(1900, 560, 2250, 560, 7, 0);
      b.reef(2300, 220, 2);
      b.add(jelly(2480, 300, 120, blue), clam(2650), angler(3000, 500));
      b.pillar(3250, 260, 210);
      b.wall(3250, 175, 345);
      b.add(dropRock(3420), dropRock(3540), dropRock(3660), urchin(3560, 520, 50));
      b.pearls(3400, 640, 3750, 640, 7, 0);
      b.add(letter(3820, 140, 7), jelly(3900, 420, 130, blue), jelly(4050, 300, 130, blue));
      b.add(angler(4300, 260), angler(4500, 520), clam(4700), letter(4880, 600, 8));
      b.pearls(4750, 400, 5050, 400, 6, 60);
    },
    async run(L) {
      UI.hint('অন্ধকারে মাছের আলোটা কিন্তু ফাঁদ। সাবধান!', 5);
      await until(() => P.x > 5180 && !P.dead);
      G.ents = G.ents.filter((e) => !e.foe);
      await scene(async () => {
        P.go = {x: 5200, y: 420};
        lookAt(5250, 400, 1.2);
        await wait(0.8);
        await say(
          ['lalu', 'আর কিচ্ছু দেখা যায় না রে... আমার ভয় করতেছে।'],
          heroSays('আমারও। তবু চল। ভয় পাইলেও আগানো যায়।', 'open'));
        song('piano');
        const W = whaleActor(4600, 480, 360);
        G.actors.push(W);
        sfx('whale', {vol: 1, vary: 0});
        W.to = {x: 5330, y: 560};
        W.speed = 190;
        lookAt(5270, 440, 0.86);
        await tween(4.5, (k) => { G.dark = lerp(0.93, 0.35, k); });
        await say(
          ['whale', 'কে রে... এত নিচে, এত ছোট্ট একটা বুক নিয়ে?'],
          heroSays('আমি আহিকে খুঁজতে আসছি। আমার জন্য ও হারায়ে গেছে।', 'sad'),
          ['whale', 'ওর গান আমি শুনি। প্রতি রাতে গায়। তোর জন্য।'],
          ['whale', 'অক্টোরাজ একসময় ছোট্ট একটা বাচ্চা ছিলো। কেউ ওর সাথে খেলতো না। একা থাকতে থাকতে মনটা কালি হয়ে গেছে।'],
          ['whale', 'ওকে হারাতে পাথর লাগবে। কিন্তু ওকে থামাতে... অন্য কিছু লাগবে। আয়, পিঠে ওঠ।']);
        P.go = {x: W.x + 40, y: W.y - 130};
        await wait(1.3);
        cam.zTo = 0.8;
        sfx('whale', {vol: 0.7, rate: 1.1, vary: 0});
        const x0 = W.x;
        W.to = null;
        P.go = null;
        P.pose = 'sit';
        P.mood = 'up';
        cam.focus = W;
        await tween(5.5, (k) => { W.x = lerp(x0, L.length + 260, k); P.x = W.x + 40; P.y = W.y - 120 + Math.sin(W.t * 0.8) * 8; }, (t) => t * t);
        P.mood = null;
      });
    },
  },
  /* ------------------------------------------------ 3b */
  {
    id: 'lair', part: true, title: 'অক্টোরাজের গুহা', sub: 'শেষ লড়াই', theme: 'lair', music: ['abyss'], length: 1180, start: [150, 420], seed: 61, dark: 0.35, helper: true,
    build(b) { b.roof(-20, 200, 2); },
    begin(L) {
      L.minX = 0;
      L.length = L.maxX = Math.max(1180, Math.ceil(cam.w));
      seeAll(L);
      L.cage = makeCage(L.maxX - 480, 235);
      G.actors.push(L.cage);
      G.boss = makeOctoraj(L.cage);
      G.boss.open = false;
      L.check = {x: 150, y: 420};
    },
    turn(phase) {
      const L = G.level;
      const B = G.boss;
      // Runs beside the main story, which is waiting for the end of the fight
      aside(async () => {
        G.slow = 1;
        B.open = false;
        sfx('roar', {vol: 0.9, rate: 0.9});
        shake(15);
        shock((B.x - cam.x) / cam.w, 1 - (B.y - cam.y) / cam.h, 1.3);
        L.cage.cracks = phase - 1;
        await scene(async () => {
          if (phase === 2) {
            lookAt(B.x - 40, B.y - 40, 1.4);
            await wait(0.6);
            await say(['octo', 'হে হে হে! ভালোই তো ঢিল মারিস! এবার দেখ আসল অন্ধকার!']);
            lookAt(L.cage.x, L.cage.y + 60, 1.7);
            L.cage.mood = 'angry';
            await say(['ahi', 'এই তোয়ালে মিয়া! হাল ছাড়বা না! আমিও লড়তেছি তোমার সাথে!', 'angry']);
          } else {
            lookAt(P.x + 60, P.y, 1.6);
            await say(
              ['lalu', 'আর পারতেছি না রে...'],
              heroSays('আর একটু। আর মাত্র একটু।', 'sad'));
            sfx('shark2', {rate: 0.6});
            sfx('whale', {vol: 0.6, vary: 0});
            shake(8);
            lookAt(B.x - 160, 400, 1.1);
            await say(
              ['shark', 'এই অক্টো! আমার বন্ধুর গায়ে হাত দিবি না!'],
              ['octo', 'দাঁতাল?! তুইও?!', 'hurt'],
              ['shark', 'হে হে হে... এইবার হাসিটা ভালো কাজের জন্য!', 'soft']);
            P.hp = P.max;
            UI.hearts();
            B.friend = 0.5;
          }
        });
        B.open = true;
      });
    },
    async run(L) {
      const B = G.boss;
      Lalu.on = true;
      await scene(async () => {
        P.go = {x: 260, y: 440};
        lookAt(L.cage.x, L.cage.y + 50, 1.5);
        await wait(1.6);
        await say(
          ['ahi', 'তুমি?! তুমি সত্যি আসছো?!', 'sad'],
          heroSays('আহি!!', 'open'));
        lookAt(B.x - 70, B.y - 30, 1.25);
        sfx('roar', {vol: 1});
        shake(14);
        await wait(1.3);
        await say(
          ['octo', 'হে হে হে... হা হা হা! তাহলে এই সেই তোয়ালেওয়ালা কচ্ছপ!'],
          ['octo', 'একশ বছর আমি এই অন্ধকারে একা। কেউ আসে নাই। একদিন উপর থেকে একটা হাসির শব্দ আসলো... আলোর মতো।'],
          ['octo', 'তাই ওকে নিয়ে আসছি। এখন ও শুধু আমার জন্য হাসবে!']);
        lookAt(L.cage.x, L.cage.y + 50, 1.6);
        await say(['ahi', 'জোর করে কাউকে হাসানো যায় না, অক্টোরাজ!', 'angry']);
        lookAt(P.x + 50, P.y, 1.9);
        await say(heroSays('"কালকে" বলতে বলতে ওকে হারাইছি। আজকে আর না।', 'angry'));
      });
      UI.boss(B.name, B.hp / B.full);
      B.open = true;
      song('boss');
      UI.hint('লাল দাগ দেখলে সরে যাও! কালির গোলা পাথর দিয়ে ভাঙা যায়', 6);
      await until(() => B.done);
      song();
      await scene(async () => {
        lookAt(B.x, B.y - 30, 1.4);
        B.mood = 'hurt';
        await wait(0.7);
        G.slow = 1;
        sfx('octo4', {rate: 0.7});
        await say(['octo', 'না... না! ও চলে গেলে আমি আবার একা হয়ে যাবো...', 'cry']);
        post.flash = 1;
        sfx('splash');
        shock(0.6, 0.5, 1.5);
        burst('ink', B.x, B.y, 26, 380, {r: 26, life: 1.6});
        const baby = babyOcto(B.x, B.y);
        G.boss = null;
        G.actors.push(baby);
        await tween(1.6, (k) => { G.dark = 0.35 * (1 - k); });
        await say(
          ['lalu', 'আরে! এইটুকু একটা বাচ্চা ছিলো ভিতরে?!'],
          ['baby', 'আমি শুধু... একটা বন্ধু চাইছিলাম... সরি...']);
        // Ahi is free
        lookAt(L.cage.x, L.cage.y + 60, 1.5);
        sfx('cage');
        L.cage.cracks = 2;
        await wait(0.7);
        L.cage.broken = true;
        sfx(['pearl2'], {rate: 0.6});
        sfx('cage', {rate: 1.3});
        post.flash = 0.7;
        burst('glow', L.cage.x, L.cage.y, 26, 360, {color: 'pink', r: 24, life: 1.4});
        burst('chip', L.cage.x, L.cage.y, 16, 300, {color: '#f5e9ff', r: 5});
        const A = makeAhi(L.cage.x, L.cage.y);
        G.actors.push(A);
        A.mood = 'open';
        song('ending');
        await wait(0.8);
        // Slowly towards each other
        const mx = (P.x + A.x) / 2;
        const my = 380;
        P.look = Math.sign(A.x - P.x) || 1;
        A.face = -P.look;
        G.slow = 0.6;
        P.go = {x: mx - P.look * 34, y: my};
        P.goSpeed = 130;
        A.to = {x: mx + P.look * 34, y: my};
        A.speed = 130;
        P.mood = 'open';
        lookAt(mx, my, 1.9);
        await until(() => G.skipping || (Math.hypot(P.x - mx, P.y - my) < 48 && Math.hypot(A.x - mx, A.y - my) < 48));
        P.mood = 'love';
        A.mood = 'happy';
        J.heart();
        burst('heart', mx, my - 20, 22, 240, {life: 2.4, r: 9});
        burst('glow', mx, my, 14, 240, {color: 'pink', r: 26, life: 1.8});
        shock(0.5, 0.55, 0.8);
        await wait(1.6);
        G.slow = 1;
        P.mood = 'happy';
        await say(
          ['ahi', 'এত দেরি করলা কেন?', 'sad'],
          heroSays('...তোয়ালেটা খুঁজে পাচ্ছিলাম না।', 'bored'),
          ['ahi', 'হি হি! তোমার গলাতেই তো বাঁধা, বোকা!', 'happy'],
          heroSays('আহি। আমি আর কখনো "কালকে" বলবো না।', 'open'));
        A.face = 1;
        lookAt((A.x + baby.x) / 2, 420, 1.35);
        A.to = {x: baby.x - 90, y: baby.y};
        await wait(1);
        baby.mood = 'cry';
        await say(
          ['ahi', 'এই ছোট্ট। বন্ধু লাগলে টেনে আনতে হয় না, শুধু ডাক দিতে হয়।', 'happy'],
          ['baby', 'তুমি... আমার সাথে খেলবা?', 'cry'],
          ['ahi', 'আগে চলো, সূর্যাস্ত দেখে আসি। সবাই মিলে!', 'happy']);
        baby.mood = 'happy';
        burst('heart', baby.x, baby.y - 20, 12, 170, {life: 1.8});
        await say(['baby', 'ইয়েএএ!', 'happy']);
        await wait(0.6);
      });
    },
  },
];
