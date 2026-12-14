/*
  Make the sound of the film from code: film/out/hero.wav, 1 loop long.

    node film/sound.mjs

  It uses no samples and no dependencies. Change the numbers in `sound` in
  config.js, then run it again.

  The sound loops with no click, for 3 reasons.
    The drone: each tone makes a whole number of cycles in 1 loop.
    The flute and the plucks: a note that is still ringing at the end of the
                              loop continues at the start.
    The water: its end is mixed into its start.
*/
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOOP, breath, sound } from './config.js';
import { landingTime, leafPlan, seeded } from './leaves.js';

const RATE = 48000;
const N = LOOP * RATE;
const TAU = Math.PI * 2;

/** A tone that fits the loop exactly: the nearest pitch with a whole number of cycles. */
const fit = (hz) => Math.round(hz * LOOP) / LOOP;
const steps = (n) => sound.root * 2 ** (n / 12);

function makeSound() {
  const left = new Float64Array(N);
  const right = new Float64Array(N);
  const random = seeded(sound.seed);
  // pan: 0 is left, 1 is right
  const add = (i, value, pan) => {
    const at = ((i % N) + N) % N;
    left[at] += value * Math.cos((pan * Math.PI) / 2);
    right[at] += value * Math.sin((pan * Math.PI) / 2);
  };

  // The drone: the root, its fifth, and the root 1 octave up. Each has 10
  // harmonics that come and go slowly, so the hum is never the same twice.
  if (sound.drone > 0) {
    for (const [note, level] of [[0, 1], [7, 0.55], [12, 0.7]]) {
      for (let h = 1; h <= 10; h++) {
        const hz = fit(steps(note) * h);
        const cycles = 1 + Math.floor(random() * 3);
        const phase = random() * TAU;
        const drift = random() * TAU;
        const pan = 0.5 + (random() - 0.5) * 0.7;
        const amp = (sound.drone * level * 0.05) / h ** 1.25;
        for (let i = 0; i < N; i++) {
          const t = i / RATE;
          const swell = 0.55 + 0.45 * Math.sin(TAU * cycles * (t / LOOP) + drift);
          add(i, Math.sin(TAU * hz * t + phase) * amp * swell, pan);
        }
      }
    }
    // The drone rises with the breath in and falls with the breath out.
    for (let i = 0; i < N; i++) {
      const air = 0.5 - 0.5 * Math.cos(TAU * breath.perLoop * (i / N));
      const gain = 0.8 + 0.2 * air;
      left[i] *= gain;
      right[i] *= gain;
    }
  }

  // The air over the pond: soft, steady noise with the high and the low parts taken out. It is
  // made a little longer than the loop, and the extra end is mixed into the
  // start.
  if (sound.wash > 0) {
    const extra = RATE * 2;
    for (const pan of [0.15, 0.85]) {
      const noise = new Float64Array(N + extra);
      let low = 0;
      let lower = 0;
      for (let i = 0; i < noise.length; i++) {
        const white = random() * 2 - 1;
        low += (white - low) * 0.06; // keeps the part below about 450 Hz
        lower += (low - lower) * 0.012; // the part below about 90 Hz
        noise[i] = low - lower;
      }
      for (let i = 0; i < N; i++) {
        let value = noise[i];
        if (i < extra) {
          const p = i / extra;
          value = noise[i] * Math.sin((p * Math.PI) / 2) + noise[N + i] * Math.cos((p * Math.PI) / 2);
        }
        // A pond is still: the level stays almost the same. A level that
        // rises and falls sounds like waves on a beach.
        const still = 0.92 + 0.08 * Math.sin(TAU * (i / N) + pan * 4);
        add(i, value * sound.wash * 0.9 * still, pan);
      }
    }
  }

  // The flute: a soft bamboo-flute tone. Each note starts slowly with a
  // little air, slides up into its pitch, and gets a slow vibrato when held.
  if (sound.flute > 0) {
    for (const [start, length, note] of sound.fluteNotes) {
      const hz = steps(note);
      const at = Math.floor(start * RATE);
      const release = 0.5;
      const long = Math.floor((length + release) * RATE);
      let phase = 0;
      let air = 0;
      for (let i = 0; i < long; i++) {
        const t = i / RATE;
        const attack = Math.min(1, t / 0.28) ** 1.5;
        const end = t > length ? Math.max(0, 1 - (t - length) / release) ** 2 : 1;
        const shape = attack * end;
        const vibrato = Math.sin(TAU * 4.6 * t) * 0.004 * Math.min(1, Math.max(0, (t - 0.6) / 0.8));
        const slide = -0.018 * Math.exp(-t / 0.07);
        phase += (TAU * hz * (1 + vibrato + slide)) / RATE;
        // The air: noise held near the pitch of the note.
        air += (random() * 2 - 1 - air) * Math.min(1, (TAU * hz * 1.5) / RATE);
        const tone =
          Math.sin(phase) + Math.sin(phase * 2) * 0.16 + Math.sin(phase * 3) * 0.05 + air * sound.air;
        add(at + i, tone * shape * sound.flute * 0.07, 0.56);
      }
    }
  }

  // The plucks: a soft zither string. The high parts of the tone fade first,
  // and the pitch falls a little just after the pluck.
  if (sound.plucks > 0) {
    for (const [start, note] of sound.pluckNotes) {
      const hz = steps(note);
      const at = Math.floor(start * RATE);
      const pan = 0.3 + random() * 0.25;
      const long = RATE * 5;
      let phase = 0;
      for (let i = 0; i < long; i++) {
        const t = i / RATE;
        phase += (TAU * hz * (1 + 0.012 * Math.exp(-t / 0.05))) / RATE;
        let value = 0;
        for (let h = 1; h <= 6; h++) {
          value += (Math.sin(phase * h) / h ** 1.3) * Math.exp(-t / (1.9 / h));
        }
        add(at + i, value * Math.min(1, t / 0.003) * sound.plucks * 0.08, pan);
      }
    }
  }

  // The drops: 1 small water drop at the moment each leaf lands.
  if (sound.drops > 0) {
    for (const leaf of leafPlan()) {
      const at = Math.floor(landingTime(leaf) * RATE);
      const pan = 0.2 + random() * 0.6;
      const pitch = 700 + random() * 500;
      let phase = 0;
      const long = Math.floor(RATE * 0.35);
      for (let i = 0; i < long; i++) {
        const t = i / RATE;
        // The pitch of a drop goes up fast.
        phase += (TAU * pitch * (1 + 1.2 * (1 - Math.exp(-t / 0.03)))) / RATE;
        const shape = Math.min(1, t / 0.004) * Math.exp(-t / 0.07);
        add(at + i, Math.sin(phase) * shape * sound.drops * 0.12, pan);
      }
    }
  }

  // Set the loudest moment to sound.level of full scale.
  let peak = 0;
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  const gain = peak > 0 ? sound.level / peak : 0;
  return { left, right, gain };
}

/** Write the loop as a 16-bit stereo WAV file. */
export async function writeSound(path) {
  const { left, right, gain } = makeSound();
  const data = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) {
    data.writeInt16LE(Math.round(left[i] * gain * 32767), i * 4);
    data.writeInt16LE(Math.round(right[i] * gain * 32767), i * 4 + 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(2, 22); // stereo
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 4, 28);
  header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, Buffer.concat([header, data]));
  return path;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(await writeSound(join(dirname(fileURLToPath(import.meta.url)), 'out', 'hero.wav')));
}
