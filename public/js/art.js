// Characters of the game. Everything is drawn in units where 1 = half a body, facing right.
const TAU = Math.PI * 2;
const paths = new Map();
/** Parsed once, then reused every frame */
const shapeOf = (d) => paths.get(d) || (paths.set(d, new Path2D(d)), paths.get(d));
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => t * t * (3 - 2 * t);

const GREEN = {skin: '#9ccc80', limb: '#8dbd72', far: '#6f9d59', body: '#93c178', shell: '#557f45', shellLight: '#7aa862', ink: '#3c5a34', rim: '#d8bd80', spot: '#76a65f', lid: '#83b369', belly: '#f0dba4', bellyLine: '#c3a566', hat: 'cape'};
/** Before he sets off, as in the aquarium */
const GREEN_TOWEL = {...GREEN, hat: 'towel'};
const GREEN_BARE = {...GREEN, hat: 'none'};
const PINK = {skin: '#ffcfe1', limb: '#ffb3d0', far: '#f092b8', body: '#ffbdd6', shell: '#f0699f', shellLight: '#ff9fc6', ink: '#8f2a55', rim: '#ffe3c2', spot: '#ff94bb', lid: '#ff9dc0', belly: '#fff0dd', bellyLine: '#eab38f', hat: 'bow', girl: true};

function pen(ctx) {
  ctx.lineCap = ctx.lineJoin = 'round';
  return {
    shape(d, fill, stroke, width = 0.045) {
      ctx.fillStyle = fill;
      ctx.fill(shapeOf(d));
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke(shapeOf(d));
      }
    },
    line(d, width, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(shapeOf(d));
    },
    oval(x, y, rx, ry, color, turn = 0) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
      ctx.fill();
    },
  };
}

const HEAD = 'M0.18 -0.98 C0.68 -0.98 0.86 -0.62 0.82 -0.32 C0.78 0.02 0.5 0.14 0.2 0.14 C-0.14 0.14 -0.42 -0.04 -0.42 -0.38 C-0.42 -0.72 -0.2 -0.98 0.18 -0.98 Z';
const TOWEL = 'M-0.56 -0.16 C-0.6 -0.5 -0.48 -0.98 0.06 -1.12 C0.5 -1.2 0.84 -0.94 0.98 -0.5 C0.92 -0.42 0.82 -0.42 0.76 -0.5 C0.62 -0.68 0.36 -0.7 0.1 -0.66 C-0.14 -0.62 -0.28 -0.46 -0.3 -0.12 C-0.38 -0.06 -0.5 -0.08 -0.56 -0.16 Z';

/** Heart-shaped plates instead of plain ones, for Ahi's shell */
function heartPlates(ctx, spots) {
  for (const [x, y, r, turn] of spots) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn || 0);
    heartPath(ctx, r);
    ctx.fillStyle = '#ffd3e5';
    ctx.fill();
    ctx.strokeStyle = '#c23a74';
    ctx.lineWidth = 0.03;
    ctx.stroke();
    ctx.restore();
  }
}
function bow(ctx, size = 1) {
  const {shape, oval} = pen(ctx);
  ctx.save();
  ctx.scale(size, size);
  shape('M-0.04 0.04 C-0.2 0.2 -0.24 0.36 -0.34 0.46 L-0.16 0.44 L-0.08 0.52 C-0.02 0.34 0.02 0.18 0.02 0.04 Z M0 0.04 C0.12 0.2 0.16 0.36 0.28 0.44 L0.32 0.28 L0.42 0.24 C0.3 0.16 0.16 0.08 0.04 0 Z', '#ff5c8f', '#a3114a', 0.035);
  shape('M0 0 C-0.2 -0.34 -0.56 -0.34 -0.52 -0.02 C-0.54 0.28 -0.2 0.26 0 0 Z M0 0 C0.2 -0.34 0.56 -0.34 0.52 -0.02 C0.54 0.28 0.2 0.26 0 0 Z', '#ff3b78', '#a3114a', 0.04);
  oval(-0.3, -0.12, 0.1, 0.05, 'rgb(255 255 255 / 0.55)', -0.5);
  oval(0.26, -0.14, 0.1, 0.05, 'rgb(255 255 255 / 0.55)', 0.4);
  oval(0, 0, 0.11, 0.12, '#ffd1e0');
  ctx.restore();
}
/** The towel as a hero's cape: tied at the neck, flying behind */
function cape(ctx, t, speed = 1) {
  const w = (k) => Math.sin(t * 5 - k * 2.6) * 0.1 * k * speed;
  const top = [];
  const low = [];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8;
    top.push([0.62 - k * 2.15, -0.5 - Math.sin(k * 2.7) * 0.4 + w(k) + k * 0.12]);
    low.push([0.58 - k * 1.98 + (i === 8 ? 0.08 : 0), -0.26 - Math.sin(k * 2.7) * 0.16 + w(k + 0.2) + k * 0.4]);
  }
  const lineTo = (list) => list.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.beginPath();
  lineTo(top);
  lineTo([...low].reverse());
  ctx.closePath();
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.strokeStyle = '#7d8fa3';
  ctx.lineWidth = 0.045;
  ctx.stroke();
  ctx.strokeStyle = '#5f95c9';
  ctx.lineWidth = 0.06;
  for (const i of [6, 7]) {
    ctx.beginPath();
    ctx.moveTo(...top[i]);
    ctx.lineTo(...low[i]);
    ctx.stroke();
  }
  pen(ctx).shape('M0.5 -0.5 C0.62 -0.62 0.78 -0.54 0.76 -0.4 C0.84 -0.26 0.8 -0.02 0.7 0.12 C0.58 0.06 0.5 -0.2 0.5 -0.5 Z', '#f8fafc', '#7d8fa3', 0.04);
}
/** mood: bored, blink, up, open, happy, angry, sad, love, hurt */
function drawHead(ctx, c, mood, t = 0) {
  const {shape, line, oval} = pen(ctx);
  shape(HEAD, c.skin, c.ink);
  if (!c.girl) for (const [x, y, r] of [[-0.28, -0.18, 0.05], [-0.2, -0.06, 0.035], [-0.32, -0.32, 0.03], [0.68, -0.08, 0.035]]) oval(x, y, r, r * 0.8, c.spot);
  if (c.girl || mood === 'love' || mood === 'happy') {
    oval(-0.13, -0.1, 0.12, 0.07, 'rgb(255 80 130 / 0.45)');
    oval(0.7, -0.14, 0.09, 0.06, 'rgb(255 80 130 / 0.45)');
  }
  for (const [x, tilt] of [[0.04, -1], [0.54, 1]]) {
    if (mood === 'blink') line(`M${x - 0.15} -0.32 Q${x} -0.24 ${x + 0.15} -0.32`, 0.05, c.ink);
    else if (mood === 'happy') line(`M${x - 0.15} -0.28 Q${x} -0.48 ${x + 0.15} -0.28`, 0.06, c.ink);
    else if (mood === 'hurt') line(`M${x - 0.1} -0.44 L${x + 0.1} -0.26 M${x + 0.1} -0.44 L${x - 0.1} -0.26`, 0.06, c.ink);
    else {
      const big = c.girl ? 1.28 : 1;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, -0.35, 0.165 * big, 0.185 * big, 0, 0, TAU);
      ctx.clip();
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 0.26, -0.66, 0.52, 0.62);
      const y = mood === 'up' ? -0.42 : mood === 'bored' ? -0.28 : mood === 'sad' ? -0.3 : -0.35;
      if (mood === 'love') {
        ctx.save();
        ctx.translate(x + 0.02, y - 0.02);
        const beat = 1 + Math.sin(t * 7) * 0.1;
        ctx.scale(beat, beat);
        heartPath(ctx, 0.13);
        ctx.fillStyle = '#ff2f6d';
        ctx.fill();
        ctx.restore();
      } else {
        oval(x + 0.03, y, 0.1 * big, 0.11 * big, c.girl ? '#3d0f2b' : '#1c2b2a');
        if (c.girl) {
          oval(x + 0.03, y + 0.06, 0.1, 0.08, '#b8326f');
          oval(x + 0.03, y + 0.09, 0.06, 0.04, '#ff8fbc');
        }
        oval(x + 0.065, y - 0.04, 0.042 * big, 0.044 * big, '#fff');
        oval(x - 0.03, y + 0.055, 0.02 * big, 0.02 * big, 'rgb(255 255 255 / 0.9)');
      }
      const lid = {up: -0.5, bored: -0.41, sad: -0.44, angry: -0.43}[mood];
      if (lid) {
        const slope = tilt * {angry: -0.09, sad: 0.08}[mood] || tilt * 0.035;
        ctx.fillStyle = c.lid;
        ctx.beginPath();
        ctx.moveTo(x - 0.26, -0.7);
        ctx.lineTo(x + 0.26, -0.7);
        ctx.lineTo(x + 0.26, lid + slope);
        ctx.lineTo(x - 0.26, lid - slope);
        ctx.fill();
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 0.05;
        ctx.beginPath();
        ctx.moveTo(x - 0.22, lid - slope);
        ctx.lineTo(x + 0.22, lid + slope);
        ctx.stroke();
      }
      ctx.restore();
      if (c.girl) line(`M${x - tilt * 0.13} -0.56 Q${x + tilt * 0.08} -0.68 ${x + tilt * 0.22} -0.42 M${x + tilt * 0.13} -0.55 L${x + tilt * 0.22} -0.67 M${x + tilt * 0.19} -0.48 L${x + tilt * 0.31} -0.56 M${x + tilt * 0.21} -0.39 L${x + tilt * 0.32} -0.42`, 0.04, c.ink);
      else if (mood === 'bored') line(`M${x - 0.12} -0.12 Q${x} -0.08 ${x + 0.12} -0.12`, 0.025, c.far);
    }
  }
  if (mood === 'happy' || mood === 'love') shape('M0.14 -0.09 Q0.32 -0.04 0.5 -0.09 Q0.46 0.09 0.32 0.09 Q0.18 0.09 0.14 -0.09 Z', '#a3324f', c.ink, 0.035);
  else if (mood === 'hurt') oval(0.32, -0.02, 0.07, 0.06, c.ink);
  else if (mood === 'open' || mood === 'up') line(c.girl ? 'M0.2 -0.07 Q0.32 0.03 0.44 -0.07' : 'M0.18 -0.04 Q0.32 0.01 0.46 -0.04', 0.05, c.ink);
  else line('M0.16 0 Q0.32 -0.12 0.48 -0.01', 0.05, c.ink);

  if (c.hat === 'towel') {
    shape(TOWEL, '#f8fafc', '#7d8fa3', 0.04);
    ctx.save();
    ctx.clip(shapeOf(TOWEL));
    line('M-0.62 -0.34 L-0.24 -0.28 M-0.62 -0.24 L-0.24 -0.18 M0.72 -0.72 L1 -0.6 M0.68 -0.62 L0.98 -0.5', 0.05, '#6f9fcb');
    line('M-0.3 -0.72 Q-0.06 -0.94 0.3 -0.92 M0.14 -1.02 Q0.44 -1.02 0.62 -0.86', 0.03, '#cbd5e1');
    ctx.restore();
  } else if (c.hat === 'bow') {
    ctx.save();
    ctx.translate(-0.24, -0.98);
    ctx.rotate(-0.42);
    bow(ctx, 0.9);
    ctx.restore();
  }
}

/** Sitting, as in the aquarium. Feet at y = 0.95 */
function drawSitting(ctx, c, mood, t = 0) {
  const {shape, line, oval} = pen(ctx);
  shape('M-0.8 0.7 L-1.12 0.92 L-0.7 0.92 Z', c.limb, c.ink);
  const dome = 'M-0.1 -0.42 C-0.78 -0.5 -1.14 0.06 -1.02 0.6 C-0.94 0.92 -0.5 1 -0.12 0.92 Z';
  shape(dome, c.shell, c.ink);
  ctx.save();
  ctx.clip(shapeOf(dome));
  oval(-0.75, -0.1, 0.3, 0.2, c.shellLight, -0.7);
  if (c.girl) heartPlates(ctx, [[-0.7, 0.12, 0.2, -0.2], [-0.8, 0.62, 0.15, -0.1], [-0.42, -0.2, 0.1, -0.2]]);
  else line('M-0.62 -0.5 L-0.52 -0.02 L-0.84 0.22 L-1.2 0.1 M-0.52 -0.02 L-0.2 0.06 M-0.84 0.22 L-0.72 0.6 L-1.1 0.72 M-0.72 0.6 L-0.4 0.72', 0.05, c.ink);
  ctx.restore();
  line('M-0.16 -0.4 C-0.46 -0.06 -0.5 0.6 -0.24 0.92', 0.13, c.ink);
  line('M-0.16 -0.4 C-0.46 -0.06 -0.5 0.6 -0.24 0.92', 0.07, c.rim);
  shape('M-0.2 0.02 C-0.42 0.4 -0.34 0.92 0.12 0.94 C0.6 0.94 0.68 0.4 0.46 0 Z', c.body, c.ink);
  shape('M-0.02 0.08 C-0.16 0.4 -0.08 0.84 0.18 0.86 C0.48 0.84 0.5 0.4 0.38 0.06 Z', c.belly, c.bellyLine, 0.035);
  line('M-0.09 0.4 L0.46 0.4 M-0.06 0.62 L0.42 0.62', 0.03, c.bellyLine);
  for (const x of [-0.12, 0.6]) {
    shape(`M${x - 0.27} 0.88 C${x - 0.3} 0.6 ${x + 0.24} 0.56 ${x + 0.28} 0.82 C${x + 0.3} 1 ${x - 0.22} 1.02 ${x - 0.27} 0.88 Z`, c.skin, c.ink);
    for (const claw of [0.08, 0.17, 0.25]) oval(x + claw, 0.95 - claw * 0.12, 0.035, 0.045, '#fdf6dc');
  }
  shape('M-0.24 0.06 C-0.46 0.3 -0.42 0.62 -0.2 0.7 C-0.06 0.72 -0.04 0.56 -0.12 0.46 C-0.18 0.36 -0.1 0.2 -0.04 0.1 Z', c.limb, c.ink);
  shape('M0.42 0.04 C0.62 0.2 0.74 0.5 0.62 0.68 C0.5 0.74 0.42 0.62 0.46 0.5 C0.46 0.36 0.38 0.22 0.3 0.12 Z', c.limb, c.ink);
  if (c.hat === 'cape') shape('M-0.34 0 C-0.1 0.2 0.44 0.22 0.68 0 C0.8 0.1 0.76 0.26 0.62 0.3 C0.4 0.4 0.16 0.4 0.02 0.34 L0.02 0.72 L-0.24 0.7 L-0.18 0.3 C-0.36 0.24 -0.44 0.1 -0.34 0 Z', '#f8fafc', '#7d8fa3', 0.04);
  if (c.hat === 'cape') line('M-0.22 0.58 L0.02 0.6 M-0.21 0.5 L0.02 0.52', 0.045, '#5f95c9');
  if (c.girl) for (let i = 0; i < 7; i++) oval(-0.1 + i * 0.1, 0.13 + Math.sin((i / 6) * Math.PI) * 0.12, 0.055, 0.055, '#fffaf2');
  drawHead(ctx, c, mood, t);
}

/** Swimming. `stroke` is where the flippers are in their beat, `tuck` 0..1 pulls them in for a dash */
function drawSwimming(ctx, c, {mood = 'open', stroke = 0, tuck = 0, throwing = 0, t = 0, crawl = false} = {}) {
  const {shape, line, oval} = pen(ctx);
  const beat = Math.sin(stroke) * (1 - tuck);
  const flipper = (x, y, turn, size, color) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(size, size);
    shape('M0.16 -0.06 C0.2 0.3 -0.02 0.78 -0.46 1.02 C-0.6 1.06 -0.62 0.92 -0.54 0.8 C-0.4 0.5 -0.3 0.2 -0.2 -0.04 Z', color, c.ink, 0.05);
    ctx.restore();
  };
  flipper(0.5, 0.12, (crawl ? 0.35 : -0.25) - beat * 0.7 + tuck * 0.8, 0.8, c.far);
  flipper(-0.62, 0.12, 0.5 + beat * 0.4 + tuck * 0.5, 0.52, c.far);
  shape('M-0.88 0 L-1.26 0.14 L-0.86 0.24 Z', c.limb, c.ink);
  // Neck, under the head and the shell
  shape('M0.5 -0.32 C0.75 -0.42 1 -0.3 1.05 -0.1 L0.9 0.22 L0.5 0.26 Z', c.body, c.ink);
  shape('M-0.94 0.06 C-0.8 0.44 0.36 0.5 0.74 0.08 Z', c.belly, c.ink);
  line('M-0.4 0.3 L-0.36 0.1 M0.02 0.35 L0.04 0.1 M0.38 0.28 L0.38 0.1', 0.03, c.bellyLine);
  const dome = 'M-1 0.1 C-1 -0.5 -0.45 -0.82 0 -0.78 C0.45 -0.74 0.78 -0.36 0.78 0.1 Z';
  shape(dome, c.shell, c.ink);
  ctx.save();
  ctx.clip(shapeOf(dome));
  oval(-0.18, -0.6, 0.5, 0.18, c.shellLight, -0.05);
  if (c.girl) heartPlates(ctx, [[-0.12, -0.36, 0.2], [-0.62, -0.16, 0.15, -0.3], [0.38, -0.2, 0.15, 0.3], [-0.36, -0.62, 0.09, -0.2], [0.2, -0.62, 0.09, 0.2]]);
  else line('M-0.34 -0.9 L-0.24 -0.44 L-0.52 -0.1 L-0.4 0.2 M-0.24 -0.44 L0.2 -0.42 L0.4 -0.8 M0.2 -0.42 L0.44 -0.1 L0.34 0.2 M0.44 -0.1 L0.9 -0.2 M-0.52 -0.1 L-1.1 -0.2', 0.05, c.ink);
  ctx.restore();
  line('M-1 0.1 C-0.5 0.2 0.4 0.2 0.78 0.1', 0.15, c.ink);
  line('M-1 0.1 C-0.5 0.2 0.4 0.2 0.78 0.1', 0.085, c.rim);
  if (c.hat === 'cape') cape(ctx, t, 1 - tuck * 0.4);
  if (c.girl) for (let i = 0; i < 5; i++) oval(0.6 + i * 0.045 + (i > 2 ? 0.02 : 0), -0.3 + i * 0.12, 0.05, 0.05, '#fffaf2');
  ctx.save();
  ctx.translate(0.94, -0.12 + Math.sin(stroke + 1) * 0.025);
  ctx.rotate(-0.04 + Math.sin(stroke * 0.5) * 0.04);
  ctx.scale(0.8, 0.8);
  drawHead(ctx, c, mood, t);
  ctx.restore();
  flipper(0.34, 0.16, throwing > 0 ? -2.4 + (1 - throwing) * 2.6 : (crawl ? 0.35 : -0.15) + beat * 0.8 + tuck * 0.9, 0.95, c.skin);
  flipper(-0.66, 0.16, 0.45 - beat * 0.5 + tuck * 0.5, 0.58, c.skin);
}

/** Seen from behind, sitting on the beach */
function drawFromBehind(ctx, c, lean = 0, t = 0) {
  const {shape, line, oval} = pen(ctx);
  oval(0, 0.95, 1.15, 0.13, 'rgb(60 20 40 / 0.35)');
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.scale(s, 1);
    shape('M0.5 0.6 C0.9 0.55 1.12 0.75 1.02 0.94 C0.86 1.02 0.5 1 0.4 0.92 Z', c.limb, c.ink);
    shape('M0.6 0 C0.95 0.1 1.06 0.42 0.94 0.6 C0.8 0.62 0.7 0.4 0.62 0.3 Z', c.limb, c.ink);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(0, -0.2);
  ctx.rotate(lean + Math.sin(t * 0.9) * 0.02);
  ctx.translate(-0.16, 0);
  shape(HEAD, c.skin, c.ink);
  if (c.hat === 'towel') {
    shape('M-0.5 -0.1 C-0.62 -0.6 -0.4 -1.08 0.2 -1.1 C0.78 -1.08 0.98 -0.6 0.88 -0.1 C0.6 0.02 -0.2 0.02 -0.5 -0.1 Z', '#f8fafc', '#7d8fa3', 0.04);
    line('M-0.5 -0.28 Q0.2 -0.16 0.88 -0.28 M-0.48 -0.2 Q0.2 -0.08 0.88 -0.2', 0.04, '#6f9fcb');
  } else if (c.hat === 'bow') {
    ctx.save();
    ctx.translate(0.2, -1);
    bow(ctx);
    ctx.restore();
  }
  ctx.restore();
  const dome = 'M0 -0.32 C0.56 -0.32 0.82 0.1 0.8 0.48 C0.78 0.84 0.4 0.98 0 0.98 C-0.4 0.98 -0.78 0.84 -0.8 0.48 C-0.82 0.1 -0.56 -0.32 0 -0.32 Z';
  shape(dome, c.shell, c.ink);
  ctx.save();
  ctx.clip(shapeOf(dome));
  oval(-0.3, -0.08, 0.4, 0.2, c.shellLight, -0.4);
  if (c.girl) heartPlates(ctx, [[0, 0.3, 0.26], [-0.5, 0.14, 0.13, -0.3], [0.5, 0.14, 0.13, 0.3], [-0.42, 0.68, 0.13, -0.2], [0.42, 0.68, 0.13, 0.2]]);
  else line('M-0.3 0.12 L0 -0.06 L0.3 0.12 L0.3 0.5 L0 0.68 L-0.3 0.5 Z M0 -0.06 L0 -0.4 M0.3 0.12 L0.7 -0.1 M0.3 0.5 L0.8 0.7 M0 0.68 L0 1 M-0.3 0.5 L-0.8 0.7 M-0.3 0.12 L-0.7 -0.1', 0.05, c.ink);
  ctx.restore();
  if (c.hat === 'cape') {
    shape('M-0.56 -0.26 C-0.2 -0.06 0.2 -0.06 0.56 -0.26 C0.86 0 0.94 0.4 0.86 0.72 C0.4 0.86 -0.4 0.86 -0.86 0.72 C-0.94 0.4 -0.86 0 -0.56 -0.26 Z', '#f8fafc', '#7d8fa3', 0.04);
    line('M-0.89 0.54 C-0.4 0.68 0.4 0.68 0.89 0.54 M-0.9 0.42 C-0.4 0.56 0.4 0.56 0.9 0.42', 0.055, '#5f95c9');
  }
}

function heartPath(ctx, r) {
  ctx.beginPath();
  ctx.moveTo(0, r);
  ctx.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.9, -r * 1.3, 0, -r * 0.45);
  ctx.bezierCurveTo(r * 0.9, -r * 1.3, r * 1.6, -r * 0.2, 0, r);
}

/** jaw 0..1 opens the mouth, `color` lets the giant one be darker */
function drawShark(ctx, {t = 0, jaw = 0, angry = false, dizzy = false, dark = '#4a6d8c', mid = '#6f95b3', scar = false} = {}) {
  const {shape, line, oval} = pen(ctx);
  const ink = '#1f3447';
  const wag = Math.sin(t);
  ctx.save();
  ctx.translate(-0.78, 0);
  ctx.scale(0.72 + wag * 0.22, 1);
  shape('M0.1 -0.09 C-0.12 -0.14 -0.22 -0.4 -0.46 -0.56 C-0.4 -0.3 -0.34 -0.1 -0.3 0 C-0.32 0.12 -0.36 0.24 -0.4 0.36 C-0.2 0.28 -0.1 0.14 0.1 0.09 Z', dark, ink, 0.025);
  ctx.restore();
  shape('M0.1 -0.24 C0 -0.42 -0.12 -0.56 -0.24 -0.6 C-0.22 -0.44 -0.26 -0.3 -0.32 -0.2 Z', dark, ink, 0.025);
  shape('M-0.5 0.12 L-0.64 0.28 L-0.42 0.2 Z', dark, ink, 0.02);
  const body = 'M1 -0.04 C0.8 -0.24 0.4 -0.33 0.05 -0.29 C-0.35 -0.24 -0.6 -0.12 -0.84 -0.07 L-0.84 0.07 C-0.6 0.16 -0.3 0.29 0.1 0.29 C0.45 0.28 0.68 0.2 0.8 0.12 C0.9 0.08 0.99 0.03 1 -0.04 Z';
  const skin = ctx.createLinearGradient(0, -0.32, 0, 0.3);
  skin.addColorStop(0, dark);
  skin.addColorStop(0.5, mid);
  skin.addColorStop(0.62, '#e8f1f6');
  skin.addColorStop(1, '#c9dbe6');
  shape(body, skin, ink, 0.025);
  // Mouth: a dark wedge with two rows of teeth
  const open = 0.03 + jaw * 0.2;
  ctx.fillStyle = '#5b1626';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.022;
  ctx.beginPath();
  ctx.moveTo(0.9, 0.05);
  ctx.quadraticCurveTo(0.68, 0.06, 0.46, 0.14 - jaw * 0.04);
  ctx.quadraticCurveTo(0.6, 0.16 + open, 0.8, 0.09 + open);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const x = 0.86 - i * 0.062;
    const y = 0.055 + i * 0.013;
    ctx.moveTo(x + 0.028, y);
    ctx.lineTo(x, y + 0.03 + jaw * 0.045);
    ctx.lineTo(x - 0.028, y + 0.004);
  }
  if (jaw > 0.3) for (let i = 0; i < 4; i++) {
    const x = 0.76 - i * 0.055;
    const y = 0.1 + open - i * 0.004;
    ctx.moveTo(x + 0.025, y);
    ctx.lineTo(x, y - 0.05);
    ctx.lineTo(x - 0.025, y + 0.006);
  }
  ctx.fill();
  line('M0.3 -0.12 Q0.26 0 0.3 0.1 M0.23 -0.12 Q0.19 0 0.23 0.1 M0.16 -0.11 Q0.12 0 0.16 0.09', 0.022, 'rgb(20 40 60 / 0.55)');
  if (dizzy) line('M0.52 -0.16 L0.62 -0.06 M0.62 -0.16 L0.52 -0.06', 0.03, ink);
  else {
    oval(0.58, -0.1, 0.055, 0.058, angry ? '#ffe08a' : '#fff');
    oval(0.6, -0.095, 0.032, 0.036, angry ? '#b91c1c' : '#0f172a');
    oval(0.61, -0.11, 0.011, 0.011, '#fff');
    line(angry ? 'M0.49 -0.19 L0.66 -0.12' : 'M0.5 -0.17 L0.65 -0.17', 0.03, ink);
  }
  if (scar) line('M0.38 -0.24 L0.48 -0.04 M0.37 -0.16 L0.46 -0.19 M0.4 -0.08 L0.49 -0.12', 0.018, '#f3b6b6');
  shape('M0.22 0.14 C0.14 0.32 -0.02 0.46 -0.2 0.5 C-0.16 0.36 -0.08 0.24 0 0.13 Z', dark, ink, 0.025);
}

function drawAngler(ctx, {t = 0, jaw = 0, dizzy = false} = {}) {
  const {shape, line, oval} = pen(ctx);
  const ink = '#0b1020';
  shape(`M-0.7 0 C-0.9 -0.1 -1.1 ${-0.4 + Math.sin(t) * 0.1} -1.25 -0.4 C-1.12 -0.1 -1.12 0.12 -1.25 0.42 C-1.05 0.4 -0.9 0.14 -0.7 0.1 Z`, '#3b2a55', ink);
  const skin = ctx.createLinearGradient(0, -0.8, 0, 0.8);
  skin.addColorStop(0, '#5a3f7d');
  skin.addColorStop(1, '#2a1c40');
  shape('M0.72 -0.1 C0.55 -0.72 -0.2 -0.9 -0.6 -0.4 C-0.86 -0.1 -0.8 0.2 -0.5 0.5 C-0.1 0.82 0.5 0.72 0.8 0.42 C0.6 0.3 0.3 0.2 0.18 0.1 Z', skin, ink);
  ctx.save();
  ctx.translate(0.18, 0.1);
  ctx.rotate(jaw * 0.3);
  shape('M0 0 C0.2 0.18 0.5 0.26 0.72 0.22 C0.68 0.5 0.3 0.62 -0.1 0.4 Z', '#4a3269', ink);
  ctx.restore();
  ctx.fillStyle = '#f4f1e0';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const x = 0.66 - i * 0.1;
    ctx.moveTo(x + 0.04, -0.08 + i * 0.035);
    ctx.lineTo(x, 0.1 + i * 0.02);
    ctx.lineTo(x - 0.04, -0.05 + i * 0.035);
  }
  ctx.fill();
  shape('M-0.2 0.2 C-0.4 0.2 -0.56 0.4 -0.56 0.56 C-0.36 0.56 -0.2 0.44 -0.1 0.3 Z', '#6a4c91', ink);
  if (dizzy) line('M0.2 -0.44 L0.36 -0.28 M0.36 -0.44 L0.2 -0.28', 0.06, ink);
  else {
    oval(0.28, -0.36, 0.15, 0.15, '#e9ffd6');
    oval(0.32, -0.35, 0.07, 0.08, '#0b1020');
    line('M0.12 -0.54 L0.44 -0.46', 0.06, ink);
  }
  const lx = 0.98;
  const ly = -0.7 + Math.sin(t * 0.7) * 0.06;
  line(`M0 -0.72 Q0.4 -1.3 ${lx} ${ly.toFixed(2)}`, 0.05, '#7d62a8');
  oval(lx, ly, 0.12, 0.12, '#d9ffb0');
  return [lx, ly];
}

function drawJelly(ctx, t, color = [255, 150, 214]) {
  const rgb = color.join(' ');
  const pump = 1 + Math.sin(t * 2.4) * 0.1;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.24;
    ctx.strokeStyle = `rgb(${rgb} / ${i % 2 ? 0.8 : 0.45})`;
    ctx.lineWidth = i % 2 ? 0.1 : 0.05;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let k = 1; k <= 6; k++) ctx.lineTo(x * (1 - k * 0.05) + Math.sin(t * 2.4 - k * 0.8 + i) * 0.08 * k * 0.6, k * (i % 2 ? 0.22 : 0.3));
    ctx.stroke();
  }
  ctx.save();
  ctx.scale(pump, 2 - pump);
  const g = ctx.createRadialGradient(-0.2, -0.5, 0.1, 0, -0.2, 1.1);
  g.addColorStop(0, `rgb(255 255 255 / 0.9)`);
  g.addColorStop(0.4, `rgb(${rgb} / 0.8)`);
  g.addColorStop(1, `rgb(${rgb} / 0.45)`);
  pen(ctx).shape('M-0.95 0.05 C-1 -0.7 -0.5 -1 0 -1 C0.5 -1 1 -0.7 0.95 0.05 C0.75 0.2 0.6 0 0.48 0.08 C0.3 0.2 0.15 0 0 0.08 C-0.15 0.2 -0.3 0 -0.48 0.08 C-0.6 0.2 -0.8 0 -0.95 0.05 Z', g, `rgb(255 255 255 / 0.5)`, 0.04);
  pen(ctx).oval(-0.26, -0.3, 0.07, 0.09, '#3b1240');
  pen(ctx).oval(0.26, -0.3, 0.07, 0.09, '#3b1240');
  pen(ctx).line('M-0.1 -0.14 Q0 -0.08 0.1 -0.14', 0.05, '#3b1240');
  ctx.restore();
}

function drawPuffer(ctx, t, puff, dizzy) {
  const {shape, line, oval} = pen(ctx);
  const r = 0.72 + puff * 0.42;
  const ink = '#7a4a10';
  shape(`M${-r * 0.9} 0 L${-r - 0.42} ${-0.26 + Math.sin(t * 8) * 0.08} L${-r - 0.42} ${0.26 + Math.sin(t * 8) * 0.08} Z`, '#f59e0b', ink);
  if (puff > 0.1) {
    ctx.fillStyle = '#fff3d0';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + 0.1;
      ctx.moveTo(Math.cos(a - 0.09) * r * 0.95, Math.sin(a - 0.09) * r * 0.95);
      ctx.lineTo(Math.cos(a) * r * (1 + puff * 0.36), Math.sin(a) * r * (1 + puff * 0.36));
      ctx.lineTo(Math.cos(a + 0.09) * r * 0.95, Math.sin(a + 0.09) * r * 0.95);
    }
    ctx.fill();
    ctx.stroke();
  }
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, '#f2a516');
  g.addColorStop(0.5, '#fcd34d');
  g.addColorStop(0.62, '#fffbe8');
  oval(0, 0, r, r * 0.95, g);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.045;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.95, 0, 0, TAU);
  ctx.stroke();
  for (const [x, y] of [[-0.3, -0.5], [0, -0.58], [-0.5, -0.25], [-0.15, -0.32]]) oval(x * r * 1.3, y * r * 1.2, 0.08, 0.06, 'rgb(150 80 10 / 0.55)');
  shape(`M-0.1 0.1 Q-0.45 ${0.05 + Math.sin(t * 12) * 0.1} -0.42 0.36 Q-0.15 0.4 -0.1 0.1 Z`, '#fbbf24', ink, 0.035);
  if (dizzy) line(`M${r * 0.45} -0.32 l0.2 0.2 m0 -0.2 l-0.2 0.2`, 0.05, '#1f1404');
  else {
    oval(r * 0.55, -0.2, 0.17, 0.18, '#fff');
    oval(r * 0.55 + 0.05, -0.19, 0.09, 0.1, '#1f1404');
    if (puff > 0.4) line(`M${r * 0.55 - 0.2} -0.46 L${r * 0.55 + 0.16} -0.34`, 0.06, ink);
  }
  oval(r * 0.9, 0.1, 0.1, 0.08, '#e06a3b');
}

function drawCrab(ctx, t, dizzy) {
  const {shape, line, oval} = pen(ctx);
  const ink = '#7f1d1d';
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const step = Math.sin(t * 9 + i * 2 + s) * 0.09;
    line(`M${s * 0.5} ${0.15 + i * 0.1} L${s * (0.95 + i * 0.02)} ${(0.1 + i * 0.18 + step).toFixed(3)} L${s * (1.08 - i * 0.08)} 0.62`, 0.1, '#c2410c');
  }
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.scale(s, 1);
    ctx.translate(0.95, -0.3);
    ctx.rotate(Math.sin(t * 5) * 0.15);
    line('M-0.3 0.25 L0 0', 0.13, '#c2410c');
    shape('M-0.1 0.1 C-0.3 -0.2 -0.05 -0.55 0.2 -0.52 C0.1 -0.35 0.12 -0.25 0.16 -0.2 C0.24 -0.26 0.34 -0.36 0.38 -0.44 C0.5 -0.1 0.25 0.2 -0.1 0.1 Z', '#f4633a', ink);
    ctx.restore();
    line(`M${s * 0.2} -0.3 L${s * 0.24} -0.58`, 0.07, '#c2410c');
    if (dizzy) line(`M${s * 0.24 - 0.08} -0.72 l0.16 0.16 m0 -0.16 l-0.16 0.16`, 0.045, ink);
    else {
      oval(s * 0.24, -0.64, 0.13, 0.14, '#fff');
      oval(s * 0.24 - 0.03, -0.63, 0.065, 0.075, '#1f0a04');
    }
  }
  shape('M-0.8 0.02 C-0.75 -0.46 0.75 -0.46 0.8 0.02 C0.7 0.52 -0.7 0.52 -0.8 0.02 Z', '#ef5a32', ink);
  oval(-0.3, -0.18, 0.24, 0.09, 'rgb(255 255 255 / 0.35)', -0.2);
  line('M-0.18 0.14 Q0 0.02 0.18 0.14', 0.055, ink);
}

function drawUrchin(ctx, t) {
  ctx.lineCap = 'round';
  for (const [w, c] of [[0.13, '#12071f'], [0.05, '#8b5cf6']]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + Math.sin(t + i) * 0.04;
      const r = 1.05 + (i % 3) * 0.12;
      ctx.moveTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
  }
  const {oval} = pen(ctx);
  oval(0, 0, 0.64, 0.62, '#2e1550');
  oval(-0.16, -0.2, 0.26, 0.16, 'rgb(190 150 255 / 0.4)', -0.5);
}

/**
 * A tapered arm. `at(p)` gives the direction at part p (0 root, 1 tip); points are returned for hit tests.
 */
function drawArm(ctx, x, y, length, width, at, color = '#7c3aed', shade = '#4c1d95', cup = '#f5c2e7') {
  const n = 22;
  const pts = [];
  let px = x;
  let py = y;
  for (let i = 0; i <= n; i++) {
    const a = at(i / n);
    pts.push([px, py, a, width * (1 - (i / n) * 0.86) / 2]);
    px += (Math.cos(a) * length) / n;
    py += (Math.sin(a) * length) / n;
  }
  const outline = (grow) => {
    ctx.beginPath();
    pts.forEach(([ax, ay, a, w]) => ctx.lineTo(ax + Math.cos(a - Math.PI / 2) * (w + grow), ay + Math.sin(a - Math.PI / 2) * (w + grow)));
    const [ex, ey, ea, ew] = pts[n];
    ctx.arc(ex, ey, ew + grow, ea - Math.PI / 2, ea + Math.PI / 2);
    for (let i = n; i >= 0; i--) {
      const [ax, ay, a, w] = pts[i];
      ctx.lineTo(ax + Math.cos(a + Math.PI / 2) * (w + grow), ay + Math.sin(a + Math.PI / 2) * (w + grow));
    }
    ctx.closePath();
  };
  outline(width * 0.05 + 1);
  ctx.fillStyle = '#1e0b3a';
  ctx.fill();
  outline(0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = shade;
  ctx.beginPath();
  pts.forEach(([ax, ay, a, w]) => ctx.lineTo(ax + Math.cos(a + Math.PI / 2) * w * 0.35, ay + Math.sin(a + Math.PI / 2) * w * 0.35));
  for (let i = n; i >= 0; i--) {
    const [ax, ay, a, w] = pts[i];
    ctx.lineTo(ax + Math.cos(a + Math.PI / 2) * w, ay + Math.sin(a + Math.PI / 2) * w);
  }
  ctx.fill();
  ctx.fillStyle = cup;
  for (let i = 1; i < n; i += 1.5) {
    const [ax, ay, a, w] = pts[Math.floor(i)];
    ctx.beginPath();
    ctx.arc(ax + Math.cos(a + Math.PI / 2) * w * 0.68, ay + Math.sin(a + Math.PI / 2) * w * 0.68, Math.max(0.6, w * 0.24), 0, TAU);
    ctx.fill();
  }
  return pts;
}

/** The octopus king. 1 = head radius */
function drawOctopusHead(ctx, {t = 0, mood = 'angry', flash = 0, look = [-1, 0], crown = true, baby = false} = {}) {
  const {shape, line, oval} = pen(ctx);
  const ink = '#1e0b3a';
  const breath = 1 + Math.sin(t * 1.6) * 0.03;
  ctx.save();
  ctx.scale(breath, 2 - breath);
  const g = ctx.createRadialGradient(-0.35, -0.7, 0.1, 0, -0.2, 1.7);
  const base = baby ? ['#ffc9ee', '#d977d0', '#9d4bb5'] : ['#c79bff', '#7c3aed', '#3b1478'];
  base.forEach((c, i) => g.addColorStop(i / 2, c));
  shape('M-0.7 0.7 C-0.8 0.4 -1.2 0 -1.1 -0.6 C-1 -1.3 -0.5 -1.6 0 -1.6 C0.5 -1.6 1 -1.3 1.1 -0.6 C1.2 0 0.8 0.4 0.7 0.7 C0.4 0.95 -0.4 0.95 -0.7 0.7 Z', g, ink, 0.045);
  for (const [x, y, r] of [[0.5, -1.15, 0.13], [0.72, -0.85, 0.08], [0.3, -1.36, 0.07], [-0.75, -0.95, 0.09], [0.85, -0.5, 0.06]]) oval(x, y, r, r * 0.85, 'rgb(40 10 90 / 0.3)');
  oval(-0.4, -1.15, 0.28, 0.16, 'rgb(255 255 255 / 0.35)', -0.6);
  for (const s of [-1, 1]) {
    const x = s * 0.42;
    if (mood === 'hurt') line(`M${x - 0.18} -0.42 L${x + 0.18} -0.12 M${x + 0.18} -0.42 L${x - 0.18} -0.12`, 0.08, ink);
    else if (mood === 'cry' || mood === 'happy') {
      oval(x, -0.25, 0.3, 0.32, '#fff');
      oval(x, -0.18, 0.19, 0.22, ink);
      oval(x + 0.07, -0.28, 0.07, 0.07, '#fff');
      oval(x - 0.06, -0.1, 0.04, 0.04, '#fff');
      if (mood === 'cry') oval(x + s * 0.2, 0.08 + ((t * 0.5 + (s + 1) * 0.2) % 0.5), 0.05, 0.08, '#9be4ff');
    } else {
      oval(x, -0.25, 0.3, 0.26, '#ffe9a8');
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, -0.25, 0.3, 0.26, 0, 0, TAU);
      ctx.clip();
      oval(x + look[0] * 0.12, -0.23 + look[1] * 0.1, 0.09, 0.19, '#7f1010');
      oval(x + look[0] * 0.12, -0.23 + look[1] * 0.1, 0.045, 0.15, '#1a0202');
      ctx.fillStyle = base[1];
      ctx.beginPath();
      ctx.moveTo(x - 0.35, -0.6);
      ctx.lineTo(x + 0.35, -0.6);
      ctx.lineTo(x + 0.35, -0.38 - s * 0.1);
      ctx.lineTo(x - 0.35, -0.38 + s * 0.1);
      ctx.fill();
      ctx.restore();
      line(`M${x - 0.32} ${-0.38 + s * 0.12} L${x + 0.32} ${-0.38 - s * 0.12}`, 0.09, ink);
    }
  }
  if (mood === 'cry') line('M-0.18 0.36 Q0 0.2 0.18 0.36', 0.06, ink);
  else if (mood === 'happy') line('M-0.2 0.24 Q0 0.44 0.2 0.24', 0.06, ink);
  else if (mood === 'roar') oval(0, 0.36, 0.26, 0.24, '#4a0a2a');
  else line('M-0.28 0.36 Q-0.1 0.22 0.02 0.32 Q0.14 0.4 0.3 0.26', 0.07, ink);
  if (crown) {
    ctx.save();
    ctx.translate(0.12, -1.55);
    ctx.rotate(0.12);
    shape('M-0.5 0.12 L-0.62 -0.42 L-0.3 -0.16 L0 -0.6 L0.3 -0.16 L0.62 -0.42 L0.5 0.12 Z', '#fbbf24', '#7a4a10', 0.045);
    oval(0, -0.04, 0.08, 0.1, '#ef4444');
    oval(-0.3, 0, 0.05, 0.06, '#38bdf8');
    oval(0.3, 0, 0.05, 0.06, '#38bdf8');
    ctx.restore();
  }
  if (flash > 0) {
    ctx.globalAlpha = flash;
    ctx.fillStyle = '#fff';
    ctx.fill(shapeOf('M-0.7 0.7 C-0.8 0.4 -1.2 0 -1.1 -0.6 C-1 -1.3 -0.5 -1.6 0 -1.6 C0.5 -1.6 1 -1.3 1.1 -0.6 C1.2 0 0.8 0.4 0.7 0.7 C0.4 0.95 -0.4 0.95 -0.7 0.7 Z'));
  }
  ctx.restore();
}

/** 1 = half the whale */
function drawWhale(ctx, t, blink) {
  const {shape, line, oval} = pen(ctx);
  const ink = '#12304f';
  const wag = Math.sin(t * 0.9);
  ctx.save();
  ctx.translate(-0.82, -0.04);
  ctx.rotate(wag * 0.16);
  shape('M0.12 -0.07 C-0.05 -0.06 -0.12 -0.12 -0.34 -0.2 C-0.3 -0.08 -0.24 -0.02 -0.2 0.01 C-0.26 0.05 -0.32 0.1 -0.32 0.18 C-0.14 0.14 -0.02 0.08 0.12 0.08 Z', '#2b5c8a', ink, 0.012);
  ctx.restore();
  const body = 'M1 0 C0.98 -0.2 0.7 -0.3 0.3 -0.3 C-0.2 -0.3 -0.55 -0.14 -0.88 -0.1 L-0.88 0.03 C-0.6 0.1 -0.3 0.3 0.25 0.32 C0.7 0.32 1 0.22 1 0 Z';
  const g = ctx.createLinearGradient(0, -0.3, 0, 0.32);
  g.addColorStop(0, '#4f8fc4');
  g.addColorStop(0.55, '#2b5c8a');
  g.addColorStop(0.6, '#dcecf7');
  g.addColorStop(1, '#a9c8e0');
  shape(body, g, ink, 0.012);
  ctx.save();
  ctx.clip(shapeOf(body));
  line('M1 0.1 C0.6 0.14 0.3 0.16 -0.1 0.12 M0.98 0.15 C0.6 0.2 0.3 0.21 -0.05 0.17 M0.94 0.2 C0.6 0.25 0.3 0.26 0 0.22', 0.008, '#6d94b5');
  for (const [x, y, r] of [[0.4, -0.22, 0.02], [0.5, -0.2, 0.012], [0.1, -0.2, 0.02], [-0.1, -0.16, 0.014], [0.62, -0.18, 0.016]]) oval(x, y, r, r * 0.7, 'rgb(220 240 255 / 0.5)');
  ctx.restore();
  line('M0.99 0.03 C0.86 0.09 0.74 0.08 0.66 0.04', 0.014, ink);
  if (blink) line('M0.6 -0.03 Q0.635 -0.01 0.67 -0.03', 0.012, ink);
  else {
    oval(0.635, -0.035, 0.032, 0.034, '#fff');
    oval(0.64, -0.033, 0.021, 0.024, '#0b1b2c');
    oval(0.648, -0.042, 0.007, 0.007, '#fff');
  }
  oval(0.6, 0.03, 0.03, 0.014, 'rgb(255 140 160 / 0.4)');
  ctx.save();
  ctx.translate(0.3, 0.14);
  ctx.rotate(wag * 0.18);
  shape('M0.08 0 C0.04 0.16 -0.12 0.32 -0.28 0.34 C-0.24 0.2 -0.16 0.08 -0.08 0 Z', '#2b5c8a', ink, 0.012);
  ctx.restore();
}

/** A bottle with a letter from Ahi */
function drawBottle(ctx, t) {
  const {shape, line} = pen(ctx);
  ctx.rotate(-0.4 + Math.sin(t * 1.7) * 0.12);
  shape('M-0.4 1 L-0.4 -0.1 C-0.4 -0.4 -0.18 -0.45 -0.18 -0.7 L-0.18 -0.95 L0.18 -0.95 L0.18 -0.7 C0.18 -0.45 0.4 -0.4 0.4 -0.1 L0.4 1 Z', 'rgb(190 245 235 / 0.55)', '#e8fffa', 0.08);
  shape('M-0.2 0.85 L-0.2 0 L0.2 0 L0.2 0.85 Z', '#fff1d6', '#c79a5b', 0.05);
  line('M-0.1 0.2 L0.1 0.2 M-0.1 0.38 L0.1 0.38 M-0.1 0.56 L0.06 0.56', 0.05, '#c79a5b');
  ctx.save();
  ctx.translate(0, 0.62);
  heartPath(ctx, 0.12);
  ctx.fillStyle = '#ff2f6d';
  ctx.fill();
  ctx.restore();
  shape('M-0.16 -0.9 L-0.2 -1.2 L0.2 -1.2 L0.16 -0.9 Z', '#b98350', '#6b4423', 0.06);
}

/** Checkpoint: a giant clam that opens and shows its pearl */
function drawClam(ctx, open, t) {
  const {shape, line, oval} = pen(ctx);
  ctx.save();
  ctx.translate(-0.7, 0.05);
  ctx.rotate(-open * 0.9);
  shape('M0 0 C0.1 -0.75 1.3 -0.8 1.5 0 Z', '#f7b7c9', '#9c4a68', 0.05);
  line('M0.45 -0.02 L0.36 -0.42 M0.75 -0.02 L0.75 -0.54 M1.05 -0.02 L1.16 -0.42', 0.04, '#d9829d');
  ctx.restore();
  if (open > 0.2) {
    const g = ctx.createRadialGradient(-0.06, -0.12, 0.02, 0, 0, 0.3);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#ffc6de');
    oval(0, -0.04, 0.24, 0.24, g);
  }
  shape('M-0.75 0 C-0.7 0.62 0.7 0.62 0.75 0 C0.5 0.12 0.35 -0.04 0.2 0.06 C0.08 0.14 -0.08 0.14 -0.2 0.06 C-0.35 -0.04 -0.5 0.12 -0.75 0 Z', '#fcd0dc', '#9c4a68', 0.05);
}

/** Boulders, drawn once per theme. `cracked` ones break when hit */
function makeRocks(top, mid, low, moss) {
  return Array.from({length: 7}, (_, v) => {
    const cracked = v === 6;
    const [canvas, ctx] = sheet(160, 160, 1.5);
    const rnd = seeded(31 + v * 57);
    ctx.translate(80, 80);
    const pts = Array.from({length: 11}, (_, i) => {
      const a = (i / 11) * TAU;
      const r = 74 * (cracked ? rnd(0.9, 1.05) : rnd(0.78, 1.06));
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
    const blob = new Path2D();
    pts.forEach(([x, y], i) => {
      const [nx, ny] = pts[(i + 1) % 11];
      if (!i) blob.moveTo((x + pts[10][0]) / 2, (y + pts[10][1]) / 2);
      blob.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
    });
    const g = ctx.createLinearGradient(-30, -70, 30, 75);
    g.addColorStop(0, cracked ? '#e9c79b' : top);
    g.addColorStop(0.45, cracked ? '#b98d63' : mid);
    g.addColorStop(1, cracked ? '#7a5638' : low);
    ctx.fillStyle = g;
    ctx.fill(blob);
    ctx.save();
    ctx.clip(blob);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? 'rgb(255 255 255 / 0.07)' : 'rgb(0 0 0 / 0.1)';
      ctx.beginPath();
      ctx.ellipse(rnd(-60, 60), rnd(-60, 60), rnd(6, 22), rnd(4, 12), rnd(0, 3), 0, TAU);
      ctx.fill();
    }
    if (!cracked) {
      // Flat faces that catch the light
      ctx.fillStyle = 'rgb(255 255 255 / 0.13)';
      ctx.fill(new Path2D(`M-50 ${rnd(-40, -10)} L${rnd(-20, 0)} -62 L${rnd(20, 44)} -30 L${rnd(-10, 10)} ${rnd(-6, 12)} Z`));
      ctx.fillStyle = 'rgb(10 0 40 / 0.16)';
      ctx.fill(new Path2D(`M${rnd(-10, 10)} ${rnd(0, 14)} L60 ${rnd(-24, 0)} L50 60 L-10 74 Z`));
    }
    if (!cracked && moss) {
      ctx.fillStyle = moss;
      ctx.beginPath();
      ctx.moveTo(-80, -80);
      for (let x = -80; x <= 80; x += 8) ctx.lineTo(x, -46 + Math.abs(x) * 0.25 + rnd(-6, 9));
      ctx.lineTo(80, -80);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = cracked ? '#4b2f1a' : 'rgb(20 10 40 / 0.28)';
    ctx.lineWidth = 2.5;
    ctx.stroke(blob);
    if (cracked) {
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.stroke(new Path2D('M-20 -68 L-6 -34 L-26 -8 L2 12 L-10 40 L6 70 M-6 -34 L30 -22 L52 -34 M2 12 L36 22 L66 16'));
    }
    return canvas;
  });
}

/** Soft round light, used for every glow */
function makeGlow(rgb) {
  const [canvas, ctx] = sheet(128, 128, 1);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgb(${rgb} / 1)`);
  g.addColorStop(0.25, `rgb(${rgb} / 0.5)`);
  g.addColorStop(0.6, `rgb(${rgb} / 0.12)`);
  g.addColorStop(1, `rgb(${rgb} / 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return canvas;
}
