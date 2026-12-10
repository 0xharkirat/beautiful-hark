/*
  The scene: 1 frame of the hero, drawn from the time t.

  The order from back to front: the water plate, the reflection, the shadow
  under the rock, the ripple rings, the leaves that land behind the rock, the
  man on the rock, the leaves that land in front of it.

  A frame is a pure function of t. Nothing is kept between frames. The
  "random" values come from a seed, so the same t always gives the same
  picture.
*/
import { LOOP, breath, leaves, reflection, ripples, shadow, water } from './config.js';
import { leafPlan, seeded } from './leaves.js';

const TAU = Math.PI * 2;

const mix = (a, b, p) => a + (b - a) * p;

// 0 below edge0, 1 above edge1, and a soft step between them.
const smooth = (edge0, edge1, x) => {
  const p = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return p * p * (3 - 2 * p);
};


/** Where the man and the rock stand in this format. */
function layout(format, figure) {
  const w = format.w * format.figureWidth;
  const h = w * (figure.height / figure.width);
  const x = (format.w - w) / 2;
  const waterline = format.h * format.waterline;
  // The rock goes a little under the waterline, so no gap shows.
  const y = waterline - h + h * 0.02;
  return { x, y, w, h, waterline, cx: format.w / 2 };
}

/*
  The plate fills the picture. The cut comes off the bottom and the sides.
  The plate is a little larger than the picture, so a part that moves never
  shows an edge.

  3 things move the water.
    Waves:   the plate is drawn in thin rows, and each row moves sideways on
             2 slow waves. The shore at the top does not move.
    Shimmer: a second copy lies over the plate and moves from side to side,
             so the light changes.
    Glints:  small bright lines that come and go.
*/
function drawPlate(ctx, t, format, plate) {
  const scale = Math.max(format.w / plate.width, format.h / plate.height) * 1.04;
  const w = plate.width * scale;
  const h = plate.height * scale;
  const x = (format.w - w) * format.plateX - format.w * 0.02 * (1 - format.plateX);
  const y = -format.h * 0.01;
  const turn = TAU * (t / LOOP);

  const wave = (py) => {
    const down = py / format.h;
    const amount = smooth(water.calmTop, water.calmTop + 0.25, down);
    return (
      amount *
      format.w *
      water.waves *
      (Math.sin(down * TAU * 9 - turn * 2) * 0.6 + Math.sin(down * TAU * 3.5 + turn * 3) * 0.4)
    );
  };

  if (water.waves > 0) {
    const row = 4;
    for (let py = 0; py < format.h; py += row) {
      // 1 pixel of overlap, so no line shows between 2 rows.
      ctx.drawImage(plate, 0, (py - y) / scale, plate.width, (row + 1) / scale, x + wave(py), py, w, row + 1);
    }
  } else {
    ctx.drawImage(plate, x, y, w, h);
  }

  if (water.shimmer > 0) {
    const reach = format.w * water.sway;
    ctx.save();
    ctx.globalAlpha = water.shimmer * (0.75 + 0.25 * Math.sin(turn * 2));
    ctx.drawImage(plate, x + Math.sin(turn) * reach, y + Math.cos(turn) * reach * 0.25, w, h);
    ctx.restore();
  }

  if (water.glints > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.filter = `blur(${(format.w * 0.0012).toFixed(2)}px)`;
    for (const glint of glintSet(format)) {
      // A glint is on for a part of its cycle, and its cycle divides the loop.
      const glow = Math.max(0, Math.sin(TAU * (glint.cycles * (t / LOOP) + glint.phase))) ** 3;
      if (glow < 0.02) continue;
      const py = format.h * glint.y;
      const gw = format.w * glint.size * (0.5 + glint.y);
      ctx.fillStyle = `rgba(${water.glintColour}, ${glow * water.glintStrength})`;
      ctx.beginPath();
      ctx.ellipse(format.w * glint.x + wave(py) * 1.5, py, gw, gw * 0.1, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}

const glintSets = new WeakMap();

/** The places and the timing of the glints for a format, made 1 time from the seed. */
function glintSet(format) {
  let set = glintSets.get(format);
  if (set) return set;
  const random = seeded(leaves.seed + 104729);
  set = Array.from({ length: water.glints }, () => ({
    x: random(),
    y: mix(water.calmTop + 0.05, 1, random()),
    size: mix(0.008, 0.022, random()),
    cycles: 1 + Math.floor(random() * 3),
    phase: random(),
  }));
  glintSets.set(format, set);
  return set;
}

// How far a ring is through its life, 0 to 1. The rings do not start at equal
// gaps: each one has its own small delay, so they do not look like a machine.
function ringLife(t, k) {
  const delay = Math.sin(k * 12.9898) * 0.5 * ripples.uneven;
  return (((t / LOOP) * ripples.cycles + (k + delay) / ripples.rings) % 1 + 1) % 1;
}

let mirror = null;

/*
  The reflection is the figure upside down, drawn in thin rows. Each row moves
  sideways on a slow wave that grows with the distance from the rock. Each
  ring adds a small bend where it crosses the mirror image. A fade takes the
  image to nothing at the far end.
*/
function drawReflection(ctx, t, box, figure) {
  const depth = Math.round(box.h * reflection.depth);
  mirror ??= document.createElement('canvas');
  if (mirror.width !== Math.ceil(box.w) || mirror.height !== depth) {
    mirror.width = Math.ceil(box.w);
    mirror.height = depth;
  }
  const m = mirror.getContext('2d');
  m.globalCompositeOperation = 'source-over';
  m.clearRect(0, 0, mirror.width, mirror.height);

  const scale = box.h / figure.height;
  const row = 2;
  const phase = TAU * reflection.waves * (t / LOOP);
  // The underside of the rock is a curve. The mirror image starts a little
  // above the waterline, behind the rock, so no water shows between them.
  const lift = box.h * 0.05;
  const skip = figure.height * 0.02;

  // Where the front of each ring is now, as a row of the mirror image.
  const inner = box.w * 0.5;
  const outer = box.w * ripples.reach;
  const fronts = [];
  for (let k = 0; k < ripples.rings; k++) {
    const p = ringLife(t, k);
    const ry = (inner + (outer - inner) * p) * ripples.flat;
    fronts.push({ y: ry - box.w * 0.07 + lift, power: smooth(0, 0.12, p) * (1 - p) });
  }
  const band = box.w * 0.035;

  for (let y = 0; y < depth; y += row) {
    const far = y / depth;
    let shift =
      (Math.sin(y * 0.07 - phase) * 0.7 + Math.sin(y * 0.023 + phase) * 0.3) *
      reflection.wobble *
      (0.25 + far);
    for (const front of fronts) {
      const gap = (y - front.y) / band;
      // 1 short wave, only near the ring.
      shift += Math.sin(gap * 3) * Math.exp(-gap * gap) * box.w * 0.02 * reflection.rings * front.power;
    }
    const sy = figure.height - skip - (y + row) / scale;
    if (sy < 0) break;
    m.drawImage(figure, 0, sy, figure.width, row / scale, shift, y, box.w, row);
  }

  // The water colour over the mirror image, only where the image is.
  m.globalCompositeOperation = 'source-atop';
  m.fillStyle = reflection.tint;
  m.fillRect(0, 0, mirror.width, mirror.height);

  // Fade with distance.
  m.globalCompositeOperation = 'destination-in';
  const fade = m.createLinearGradient(0, 0, 0, depth);
  fade.addColorStop(0, `rgba(0, 0, 0, ${reflection.strength})`);
  fade.addColorStop(0.55, `rgba(0, 0, 0, ${reflection.strength * 0.6})`);
  fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
  m.fillStyle = fade;
  m.fillRect(0, 0, mirror.width, mirror.height);

  ctx.drawImage(mirror, box.x, box.waterline - lift);
}

/** A soft dark pool where the rock meets the water. */
function drawShadow(ctx, box) {
  const rx = box.w * 0.52;
  const ry = rx * 0.16;
  ctx.save();
  ctx.translate(box.cx, box.waterline - ry * 0.2);
  ctx.scale(1, ry / rx);
  const pool = ctx.createRadialGradient(0, 0, rx * 0.5, 0, 0, rx);
  pool.addColorStop(0, `rgba(${shadow.colour}, ${shadow.strength})`);
  pool.addColorStop(1, `rgba(${shadow.colour}, 0)`);
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/*
  Rings that grow out from the rock. Each ring lives for LOOP / cycles
  seconds, so the set of rings at t = LOOP is the set at t = 0.
*/
function drawRipples(ctx, t, box) {
  const cy = box.waterline - box.w * 0.07;
  const inner = box.w * 0.5;
  const outer = box.w * ripples.reach;
  ctx.save();
  // A small blur, so a ring reads as water and not as a wire.
  ctx.filter = `blur(${(box.w * 0.003).toFixed(2)}px)`;
  for (let k = 0; k < ripples.rings; k++) {
    const p = ringLife(t, k);
    const rx = inner + (outer - inner) * p;
    const ry = rx * ripples.flat;
    const alpha = smooth(0, 0.12, p) * (1 - p) ** 1.4 * ripples.strength;
    const width = box.w * (0.007 + 0.014 * p);
    // A light edge, and a dark edge just outside it.
    ctx.lineWidth = width;
    ctx.strokeStyle = `rgba(${ripples.light}, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(box.cx, cy, rx, ry, 0, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = width * 1.6;
    ctx.strokeStyle = `rgba(${ripples.dark}, ${alpha * 0.45})`;
    ctx.beginPath();
    ctx.ellipse(box.cx, cy + width * 1.4, rx + width, ry + width * 0.6, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

/*
  The man and the rock. The rock and the legs do not move. The part above
  breath.from rises a little and comes down again: it is drawn a second time,
  made taller from that line up. The line itself does not move, so no seam
  shows.
*/
function drawFigure(ctx, t, box, figure) {
  ctx.drawImage(figure, box.x, box.y, box.w, box.h);
  if (breath.rise <= 0) return;
  // 0 at the end of a breath out, 1 at the end of a breath in.
  const air = 0.5 - 0.5 * Math.cos(TAU * breath.perLoop * (t / LOOP));
  const part = figure.height * breath.from;
  const partH = box.h * breath.from;
  const grow = partH * breath.rise * air;
  ctx.drawImage(figure, 0, 0, figure.width, part, box.x, box.y - grow, box.w, partH + grow);
}

const sets = new WeakMap();

/*
  Make the leaves for a format, 1 time. Each leaf gets its own landing place,
  size, start, fall time, wind, and swing from the seed. A landing place on
  the rock or behind the man is not used.
*/
function leafSet(format, box) {
  let set = sets.get(format);
  if (set) return set;
  // The landing places have their own number source. The plan (timing and
  // swing) is thus the same in each picture size, and so is the sound.
  const random = seeded(leaves.seed + 7919);
  const rockHalf = format.figureWidth * 0.6;
  const figureTop = -(box.h / format.h);
  set = leafPlan().map((plan) => {
    let x = 0;
    let d = 0;
    for (let tries = 0; tries < 40; tries++) {
      x = mix(0.04, 0.96, random());
      d = mix(-0.24, 0.34, random());
      const onRock = Math.abs(x - 0.5) < rockHalf && d > figureTop && d < 0.06;
      if (!onRock) break;
    }
    return { ...plan, x, d };
  });
  sets.set(format, set);
  return set;
}

/*
  1 leaf at the time t. Its life u goes from 0 to 1 in 1 loop: in the air
  until leaf.fall, then on the water, then a fade.

  In the air the leaf swings on 2 waves of different speeds, so the path does
  not repeat. It falls slowly at the end of each swing and fast in the
  middle, as a real leaf does.
*/
function drawLeaf(ctx, t, format, box, leaf, sprite) {
  const u = (t / LOOP + leaf.start) % 1;
  // Far leaves are smaller than near leaves.
  const depth = 0.8 + 0.5 * Math.min(1, Math.max(0, (leaf.d + 0.25) / 0.55));
  const w = box.w * leaf.size * depth;
  const h = w * (sprite.height / sprite.width);
  const landX = format.w * leaf.x;
  const landY = format.h * (format.waterline + leaf.d);

  let x = landX;
  let y = landY;
  let angle = leaf.turn;
  let squash = leaves.flat;
  let alpha = 1;
  let ring = -1; // seconds since the landing, for the small ring
  let near = 1; // 0 high in the air, 1 on the water: the strength of the shadow

  if (u < leaf.fall) {
    const p = u / leaf.fall;
    const land = smooth(0.84, 1, p);
    const swingA = Math.sin(TAU * leaf.swings * p + leaf.phaseA);
    const swingB = Math.sin(TAU * leaf.swings * leaf.second * p + leaf.phaseB);
    const side = swingA * 0.7 + swingB * 0.3;
    x = landX + format.w * (-leaf.wind * (1 - p) ** 1.3 + leaf.sway * side * (1 - land));
    // The fall speed changes with the swing. The curve never goes back up.
    const rate = TAU * leaf.swings * 2;
    const uneven = p + (0.6 * Math.sin(rate * p + 2 * leaf.phaseA)) / rate;
    y = mix(-h * 3, landY, mix(uneven, p, land));
    angle = mix(leaf.turn + side + leaf.spin * (1 - p), leaf.turn, land);
    // The leaf turns over as it falls, so it shows its edge now and then.
    const tumble = 0.3 + 0.7 * Math.abs(Math.cos(TAU * leaf.swings * 0.5 * p + leaf.phaseB));
    squash = mix(tumble, leaves.flat, land);
    near = smooth(0.72, 1, p);
  } else {
    const q = (u - leaf.fall) / (1 - leaf.fall);
    x = landX + format.w * 0.012 * q;
    y = landY + Math.sin(TAU * 2 * q + leaf.phaseA) * h * 0.04;
    angle = leaf.turn + Math.sin(TAU * 1.5 * q + leaf.phaseB) * 0.06;
    alpha = 1 - smooth(1 - leaf.fade, 1, q);
    ring = (u - leaf.fall) * LOOP;
  }

  // The small ring that a leaf makes when it lands.
  if (ring >= 0 && ring < 2.4) {
    const p = ring / 2.4;
    const rx = w * (0.5 + 1.3 * p);
    ctx.save();
    ctx.lineWidth = w * 0.045;
    ctx.strokeStyle = `rgba(${ripples.light}, ${(1 - p) ** 1.5 * 0.5})`;
    ctx.beginPath();
    ctx.ellipse(x, y + h * 0.1, rx, rx * ripples.flat, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (near > 0) {
    ctx.save();
    ctx.translate(w * 0.06, h * 0.2);
    ctx.scale(1, 0.35);
    ctx.fillStyle = `rgba(${shadow.colour}, ${0.32 * near})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.48, h * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.scale(1, squash);
  ctx.rotate(angle);
  ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
  ctx.restore();
}

export function draw(ctx, t, format, assets) {
  const box = layout(format, assets.figure);
  const set = leafSet(format, box);
  const leaf = (item) => drawLeaf(ctx, t, format, box, item, assets.leafSprites[item.sprite]);
  ctx.clearRect(0, 0, format.w, format.h);
  drawPlate(ctx, t, format, assets.plate);
  drawReflection(ctx, t, box, assets.figure);
  drawShadow(ctx, box);
  drawRipples(ctx, t, box);
  // A leaf that lands above the waterline is behind the rock.
  for (const item of set) if (item.d < 0) leaf(item);
  drawFigure(ctx, t, box, assets.figure);
  for (const item of set) if (item.d >= 0) leaf(item);
}
