/*
  Every number that you can change is here. Change a value, then render again.

  All motion is a function of the time t in seconds. Each cycle divides LOOP
  exactly, so the frame at t = LOOP is the frame at t = 0 and the video loops
  with no jump.
*/

export const LOOP = 12; // seconds in 1 loop
export const FPS = 30;

/*
  The 2 picture sizes. Positions below are fractions of the picture, so 1
  scene draws both.
    figureWidth: the width of the man and the rock, as a part of the picture width
    waterline:   where the rock meets the water, as a part of the picture height
    plateX:      which part of the plate stays in view when its sides are cut (0 left, 1 right)
*/
export const formats = {
  wide: { w: 1920, h: 1080, figureWidth: 0.42, waterline: 0.66, plateX: 0 },
  tall: { w: 1080, h: 1920, figureWidth: 0.8, waterline: 0.52, plateX: 0.12 },
};

export const breath = {
  perLoop: 2, // breaths in 1 loop: 2 is 1 breath each 6 seconds
  rise: 0.007, // how much the chest and the head rise, as a part of their height
  from: 0.62, // the breath moves the figure above this line (0 top, 1 bottom of the figure)
};

export const reflection = {
  depth: 0.62, // length, as a part of the figure height
  strength: 0.62, // 0 is no reflection, 1 is a mirror
  wobble: 6, // pixels of sideways movement at the far end
  waves: 1, // full wobble cycles in 1 loop
  rings: 0.3, // how much a passing ring bends the mirror image (0 is none)
  tint: 'rgba(214, 140, 40, 0.22)', // the water colour over the mirror image
};

export const ripples = {
  rings: 3, // rings on screen at a time
  cycles: 1, // how many times a ring is born in 1 loop
  uneven: 0.35, // 0 is rings at equal gaps, 1 is very unequal gaps
  reach: 1.2, // the largest ring, as a part of the figure width
  flat: 0.26, // ring height divided by ring width
  light: '255, 236, 190',
  dark: '120, 70, 20',
  strength: 0.36,
};

export const water = {
  waves: 0.006, // how far a row of water moves sideways, as a part of the picture width (0 is none)
  calmTop: 0.12, // the water above this line does not move, so the shore stays still (0 top, 1 bottom)
  shimmer: 0.35, // how much of a second, moving copy of the plate shows (0 is none)
  // How far that copy moves, as a part of the picture width. Keep it small:
  // the shore is on the plate too, and a large value shows it 2 times.
  sway: 0.005,
  glints: 46, // how many small bright lines come and go on the water (0 is none)
  glintStrength: 0.5,
  glintColour: '255, 240, 200',
};

/*
  The sound. `node film/sound.mjs` makes it from these numbers, with no
  samples. Each level is 0 (off) to 1.
    level:  how loud the whole sound is (0.09 is about -30 LUFS, a very quiet background)
    root:   the lowest note of the drone, in hertz (73.42 is D)
    drone:  a low hum on the root and its fifth, which rises and falls with the breath
    wash:   soft, steady noise under the music (0 is off: a calm pond makes no sound, and noise sounds like the sea)
    flute:  a slow bamboo-flute line
    air:    how much breath noise the flute has (0 is a pure tone)
    plucks: a few soft zither notes
    drops:  a small water drop each time a leaf lands (0 is off)

  The tune is in a 5-note scale on D: D, F, G, A, C. A note is a number of
  steps above the root: 24 is D, 27 is F, 29 is G, 31 is A, 34 is C, and 12
  more or fewer is 1 octave up or down.
    fluteNotes: [start in seconds, length in seconds, note]
    pluckNotes: [start in seconds, note]
*/
export const sound = {
  level: 0.09,
  root: 73.42,
  drone: 0.4,
  wash: 0,
  flute: 0.5,
  air: 0.08,
  plucks: 0.3,
  drops: 0,
  fluteNotes: [
    [0.6, 2.3, 31],
    [3.1, 0.9, 29],
    [4.1, 2.7, 24],
    [7.5, 1.1, 27],
    [8.7, 2.5, 29],
  ],
  pluckNotes: [
    [1.9, 12],
    [5.3, 19],
    [6.9, 24],
    [10.5, 17],
  ],
  seed: 9,
};

export const shadow = {
  colour: '60, 30, 8',
  strength: 0.45,
};

/*
  The leaves. The scene makes each leaf from the seed, so no 2 leaves move the
  same way. Change the seed to get a different set of leaves.

  The life of a leaf is exactly 1 loop: it falls, lands, floats, and fades.
  Then the same leaf starts again from above the picture, so the loop has no
  jump. A pair of numbers is a range: each leaf gets its own value in it.

    count:  how many leaves
    seed:   any whole number
    size:   width, as a part of the figure width
    fall:   the part of the loop that a leaf is in the air (0.6 of 12 s is 7.2 s)
    fade:   the part of its time on the water that it takes to fade out
    wind:   how far to the left of its landing place a leaf enters, as a part of the picture width
    sway:   how far it swings sideways in the air, as a part of the picture width
    swings: full swings in 1 fall
    flat:   height divided by width for a leaf that lies on the water
*/
export const leaves = {
  count: 9,
  seed: 4,
  size: [0.075, 0.115],
  fall: [0.5, 0.74],
  fade: [0.12, 0.22],
  wind: [0.05, 0.22],
  sway: [0.012, 0.05],
  swings: [1.1, 2.7],
  flat: 0.6,
};
