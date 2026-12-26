// Sound: recorded effects (sfx-data.js), streamed music (audio/*.mp3) and small arcade beeps made on the spot.
const Sound = (() => {
  let ac = null;
  let master = null;
  let muted = false;
  try { muted = localStorage.getItem('ahi-muted') === '1'; } catch { /* storage blocked */ }
  const buffers = {};
  const tracks = {};
  const isFile = location.protocol === 'file:';
  const VOL = {ocean: 0.75, chase: 0.6, boss: 0.65, ending: 0.85, piano: 0.8, beach: 0.5, abyss: 0.9};
  let playing = new Set();

  /** Browsers allow sound only after a tap, so this runs from the first button */
  function unlock() {
    if (ac) {
      if (ac.state !== 'running') ac.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 1;
    const squeeze = ac.createDynamicsCompressor();
    squeeze.threshold.value = -14;
    squeeze.ratio.value = 5;
    master.connect(squeeze).connect(ac.destination);
    for (const [name, data] of Object.entries(SFX_DATA)) {
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      ac.decodeAudioData(bytes.buffer, (b) => { buffers[name] = b; }, () => {});
    }
  }

  /** `name` may be a list: one is picked at random */
  function sfx(name, {vol = 1, rate = 1, vary = 0.06, pan = 0} = {}) {
    if (!ac || muted) return;
    const buffer = buffers[Array.isArray(name) ? name[Math.floor(Math.random() * name.length)] : name];
    if (!buffer) return;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary);
    const gain = ac.createGain();
    gain.gain.value = vol;
    let out = src.connect(gain);
    if (pan && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      out = out.connect(p);
    }
    out.connect(master);
    src.start();
  }

  /** Arcade beeps: notes are semitones from A4, null is a rest */
  function chip(notes, {step = 0.07, type = 'square', vol = 0.07, slide = 0} = {}) {
    if (!ac || muted) return;
    let at = ac.currentTime + 0.005;
    for (const note of notes) {
      if (note !== null) {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        const f = 440 * 2 ** (note / 12);
        osc.type = type;
        osc.frequency.setValueAtTime(f, at);
        if (slide) osc.frequency.exponentialRampToValueAtTime(f * 2 ** (slide / 12), at + step);
        gain.gain.setValueAtTime(vol, at);
        gain.gain.exponentialRampToValueAtTime(0.0008, at + step * 1.6);
        osc.connect(gain).connect(master);
        osc.start(at);
        osc.stop(at + step * 1.7);
      }
      at += step;
    }
  }
  let run = 0;
  let runAt = 0;
  const jingles = {
    /** Climbs a little higher for every pearl taken in a row */
    pearl() {
      run = performance.now() - runAt < 900 ? Math.min(run + 1, 14) : 0;
      runAt = performance.now();
      const scale = [0, 2, 4, 7, 9];
      const n = scale[run % 5] + 12 * Math.floor(run / 5);
      chip([n + 3, n + 15], {step: 0.05, vol: 0.05});
    },
    heart: () => chip([3, 7, 10, 15], {step: 0.06}),
    check: () => chip([-2, 3, 7, 10, 15, 19], {step: 0.07, vol: 0.06}),
    letter: () => chip([15, 14, 10, 7, 10, 15, 22], {step: 0.08, type: 'triangle', vol: 0.13}),
    throw: () => chip([10], {step: 0.05, slide: -14, vol: 0.03}),
    dash: () => chip([-9], {step: 0.12, slide: 19, vol: 0.035}),
    hit: () => chip([-10, -17], {step: 0.035, vol: 0.05}),
    hurt: () => chip([0, -4, -9], {step: 0.06, type: 'sawtooth', vol: 0.06}),
    warn: () => chip([12, null, 12], {step: 0.07, vol: 0.05}),
    menu: () => chip([3, 10], {step: 0.05, vol: 0.05}),
    over: () => chip([7, 6, 5, 4, null, 0, -5, -12], {step: 0.13, vol: 0.07}),
    win: () => chip([-2, -2, -2, 3, null, 1, 3, null, 7, 10, 15], {step: 0.1, vol: 0.07}),
    start: () => chip([3, 7, 10, 15, 10, 15, 19, 22], {step: 0.075, vol: 0.07}),
  };

  function track(name) {
    if (tracks[name]) return tracks[name];
    const el = new Audio(`audio/${name}.mp3`);
    el.loop = true;
    el.preload = 'auto';
    const t = {el, level: 0, want: 0, gain: null};
    // Opened straight from disk, a page may not route the file through the mixer
    if (!isFile && ac) {
      t.gain = ac.createGain();
      t.gain.gain.value = 0;
      ac.createMediaElementSource(el).connect(t.gain).connect(master);
    }
    return (tracks[name] = t);
  }

  /** Fades the named tracks in and all others out */
  function music(...names) {
    playing = new Set(names);
    if (!ac) return;
    for (const name of names) {
      const t = track(name);
      if (t.el.paused) t.el.play().catch(() => {});
    }
  }

  /* ---------- spoken lines (voice/*.mp3, listed in voice-list.js) ---------- */
  let voiceOn = true;
  try { voiceOn = localStorage.getItem('ahi-voice') !== '0'; } catch { /* storage blocked */ }
  const spoken = {}; // id: promise of a buffer
  const talking = new Set();
  let hall = null;
  const load = (id) => (spoken[id] ??= fetch(`voice/${id}.mp3`).then((r) => { if (!r.ok) throw Error(id); return r.arrayBuffer(); }).then((b) => ac.decodeAudioData(b)).catch(() => { delete spoken[id]; return null; }));
  const canSpeak = () => !!ac && voiceOn && !muted && !isFile;
  /** Gets the next lines ready, so nobody waits for them */
  function ready(ids) { if (canSpeak()) ids.forEach((id) => id && load(id)); }
  /** A big soft room: noise that fades out */
  function room() {
    if (hall) return hall;
    const ir = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate);
    for (const ch of [0, 1]) {
      const d = ir.getChannelData(ch);
      let soft = 0;
      for (let i = 0; i < d.length; i++) { soft += (Math.random() * 2 - 1 - soft) * 0.35; d[i] = soft * (1 - i / d.length) ** 3.2; }
    }
    hall = ac.createConvolver();
    hall.buffer = ir;
    hall.connect(master);
    return hall;
  }
  /** `echo` 0..1: how far away and dreamy it sounds. The result knows `length` (seconds) once it is loaded; null: no voice */
  function speak(id, echo = 0) {
    if (!id || !canSpeak()) return null;
    const v = {length: 0, failed: false, stopped: false, src: null, gain: null, stop() {
      this.stopped = true;
      talking.delete(this);
      if (this.src) { this.gain.gain.setTargetAtTime(0, ac.currentTime, 0.04); this.src.stop(ac.currentTime + 0.25); }
    }};
    load(id).then((buffer) => {
      if (v.stopped) return;
      if (!buffer) { v.failed = true; return; }
      v.src = ac.createBufferSource();
      v.src.buffer = buffer;
      v.gain = ac.createGain();
      v.gain.gain.value = 1.15;
      const dry = ac.createGain();
      dry.gain.value = 1 - echo * 0.45;
      v.src.connect(v.gain).connect(dry).connect(master);
      if (echo) {
        const wet = ac.createGain();
        wet.gain.value = echo;
        v.gain.connect(wet).connect(room());
      }
      v.src.onended = () => talking.delete(v);
      v.src.start();
      v.length = buffer.duration;
      talking.add(v);
    });
    return v;
  }
  /** The pause menu holds the words */
  function hold(on) { for (const v of talking) v.src.playbackRate.value = on ? 0 : 1; }
  function toggleVoice() {
    voiceOn = !voiceOn;
    if (!voiceOn) for (const v of [...talking]) v.stop();
    try { localStorage.setItem('ahi-voice', voiceOn ? '1' : '0'); } catch { /* storage blocked */ }
  }

  let duck = 1;
  function update(dt, ducked) {
    duck += ((talking.size ? 0.3 : ducked ? 0.45 : 1) - duck) * Math.min(1, dt * 3);
    for (const [name, t] of Object.entries(tracks)) {
      const want = playing.has(name) ? VOL[name] * duck : 0;
      t.level += Math.sign(want - t.level) * Math.min(Math.abs(want - t.level), dt * 0.7);
      if (t.gain) t.gain.gain.value = t.level;
      else t.el.volume = muted ? 0 : t.level;
      if (!playing.has(name) && t.level < 0.005 && !t.el.paused) {
        t.el.pause();
        t.el.currentTime = 0;
      }
    }
  }

  /** While the page is in the background everything is silent */
  function sleep(on) {
    if (!ac) return;
    if (on) {
      ac.suspend();
      Object.values(tracks).forEach((t) => t.el.pause());
    } else {
      ac.resume();
      music(...playing);
    }
  }

  function toggle() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 1;
    try { localStorage.setItem('ahi-muted', muted ? '1' : '0'); } catch { /* storage blocked */ }
    return muted;
  }
  return {unlock, speak, ready, hold, toggleVoice, voiceOn: () => voiceOn, sfx, music, update, sleep, toggle, jingles, isMuted: () => muted};
})();
const J = Sound.jingles;
const sfx = Sound.sfx;
