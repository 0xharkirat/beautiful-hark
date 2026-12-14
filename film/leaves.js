/*
  The plan for the leaves: when each one starts, how long it falls, and how it
  swings. The picture and the sound both read this plan, so a leaf lands at
  the same moment in both.

  The plan comes from a seed. The same seed always gives the same leaves.
*/
import { LOOP, leaves } from './config.js';

const TAU = Math.PI * 2;
const mix = (a, b, p) => a + (b - a) * p;

/** A random number source that gives the same numbers for the same seed. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let n = Math.imul(a ^ (a >>> 15), a | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

/** Everything about each leaf but its landing place, which is different in each picture size. */
export function leafPlan() {
  const random = seeded(leaves.seed);
  const between = ([low, high]) => mix(low, high, random());
  // Starts: 1 in each equal part of the loop, at a random place in that part,
  // in a random order. Thus the leaves never start together and never start
  // at equal gaps.
  const starts = Array.from({ length: leaves.count }, (_, i) => (i + random()) / leaves.count);
  for (let i = starts.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [starts[i], starts[j]] = [starts[j], starts[i]];
  }
  return starts.map((start) => ({
    start,
    sprite: Math.floor(random() * 6),
    size: between(leaves.size),
    fall: between(leaves.fall),
    fade: between(leaves.fade),
    wind: between(leaves.wind),
    sway: between(leaves.sway),
    swings: between(leaves.swings),
    second: mix(1.5, 2.1, random()), // the speed of a second, smaller swing
    phaseA: random() * TAU,
    phaseB: random() * TAU,
    turn: mix(-0.7, 0.7, random()),
    spin: mix(-2.2, 2.2, random()),
  }));
}

/** The time in the loop, in seconds, at which a leaf touches the water. */
export const landingTime = (leaf) => ((((leaf.fall - leaf.start) % 1) + 1) % 1) * LOOP;
