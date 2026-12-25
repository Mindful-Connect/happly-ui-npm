/*
 * H Buddy, the Happly assistant character.
 * Copyright (c) Happly. All rights reserved.
 *
 * H is part of the Happly brand and is for Happly products only. This file is
 * NOT covered by this repository's MIT licence: no permission is given to
 * copy, change or use the character or this code anywhere else.
 */

// H Buddy's faces, as a pose system.
//
// Every state and every reaction is a POSE: a set of channels (lids, smile,
// eye size, tilt, body offset/scale, 3D yaw/pitch, aurora pace, colour).
// H never jumps between poses:
//   1. States are layers with a weight spring. A new state fades in from 0
//      while every older layer fades out from wherever it is.
//   2. Reactions are overlays with an envelope (in 0.22s, out 0.4s). A new
//      reaction or a state change releases the running ones.
//   3. The composed pose runs through one smoothing spring per channel.
// Light stays calm: no brightness boost, saturation capped at 1.06, aurora
// pace 0–22 deg/s on slow springs.
//
// Pure module: no DOM and no framework, so the maths is testable on its own.

export type HBuddyState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'success'
  | 'error';

/** Critically damped by default. Apple's model: response (s) + damping ratio. */
export class Spring {
  x: number;
  v = 0;
  t: number;
  k = 0;
  c = 0;
  constructor(x: number, response: number, damping = 1) {
    this.x = x;
    this.t = x;
    this.k = ((2 * Math.PI) / response) ** 2;
    this.c = (4 * Math.PI * damping) / response;
  }
  step(dt: number) {
    const n = Math.ceil(dt / 0.004);
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const a = -this.k * (this.x - this.t) - this.c * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
  }
  snap(x: number) {
    this.x = x;
    this.t = x;
    this.v = 0;
  }
}

export const clamp = (v: number, a: number, b: number) =>
  Math.max(a, Math.min(b, v));
export const smooth = (x: number) => {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
};
/** 0 → 1 → 0 over [a, b], flat at both ends. */
export const seg = (t: number, a: number, b: number) => {
  const x = (t - a) / (b - a);
  return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x) ** 2;
};
/** Rise over `r`, hold, fall over `r`: a held expression. */
export const hold = (t: number, a: number, b: number, r = 0.18) =>
  smooth((t - a) / r) * (1 - smooth((t - b) / r));
/** Decaying wobble. */
export const osc = (t: number, hz: number, decay: number) =>
  Math.sin(2 * Math.PI * hz * t) * Math.exp(-decay * t);

export const KEYS = [
  'lid',
  'lidL',
  'lidR',
  'smile',
  'size',
  'tilt',
  'by',
  'sx',
  'sy',
  'yaw',
  'pitch',
  'speed',
  'sat',
  'roll',
  'browL',
  'browR',
  'low',
  'wide',
  'wideL',
  'wideR',
  'bobL',
  'bobR',
  'drain',
  'brand',
  'droop',
] as const;
export type Key = (typeof KEYS)[number];
export type Pose = Record<Key, number>;
export type Delta = Partial<Pose>;

export const NEUTRAL: Pose = {
  lid: 0,
  lidL: 0,
  lidR: 0,
  smile: 0,
  size: 1,
  tilt: 0,
  by: 0,
  sx: 1,
  sy: 1,
  yaw: 0,
  pitch: 0,
  speed: 6,
  sat: 1,
  roll: 0,
  browL: 0,
  browR: 0,
  low: 0,
  wide: 0,
  wideL: 0,
  wideR: 0,
  bobL: 0,
  bobR: 0,
  drain: 0,
  brand: 0,
  droop: 0,
};

/** The brightest the aurora may get. */
export const MAX_SATURATION = 1.06;

export type Gaze =
  | 'pointer'
  | 'caret'
  | 'read'
  | 'write'
  | 'down'
  | 'front'
  | 'seek';

/** States H can pick for itself on top of the app's: a long-text field
 *  (focus), a sensitive one (shy), nobody around (sleep), the pointer left
 *  the window (seek). */
export type HBuddyMood =
  | HBuddyState
  | HBuddyMode
  | 'focus'
  | 'shy'
  | 'sleep'
  | 'seek';

/** Lasting postures the app sets: eyes lowered on pricing/payment (polite),
 *  a calm heartbeat while an application goes out (sending), smaller and
 *  to the side while a dialog is open (aside). */
export type HBuddyMode = 'polite' | 'sending' | 'aside';

export type StateDef = {
  pose: Delta;
  gaze: Gaze;
  /** Additive while the state is on (t = seconds in state). */
  live?: (t: number) => Delta;
  /** Additive once on entry (t = seconds since entry). */
  enter?: (t: number) => Delta;
  /** Additive on each keystroke / finding (t = seconds since the cue). */
  cue?: (t: number, sign: number) => Delta;
};

export const addInto = (into: Pose, d: Delta | undefined, w = 1) => {
  if (!d || w === 0) return;
  for (const k in d) into[k as Key] += (d[k as Key] as number) * w;
};

const breathe = (t: number): Delta => ({
  sy: 0.008 * Math.sin(2 * Math.PI * 0.24 * t),
  sx: -0.004 * Math.sin(2 * Math.PI * 0.24 * t),
});

// ── dozing off ─────────────────────────────────────────────────────────────
/** A value that eases from point to point: [seconds, value], in order. */
const along = (t: number, points: [number, number][]) => {
  const i = points.findIndex(([at]) => at > t);
  if (i === 0) return points[0][1];
  if (i < 0) return points[points.length - 1][1];
  const [t0, from] = points[i - 1];
  const [t1, to] = points[i];
  return from + (to - from) * smooth((t - t0) / (t1 - t0));
};

/** Heavy lids: a slow blink that only half reopens, then they give in. */
const LIDS_FALL: [number, number][] = [
  [0, 0.15],
  [1.1, 0.42],
  [1.8, 0.96],
  [2.1, 0.96],
  [3.2, 0.5],
  [4.4, 0.62],
  [6.2, 1],
];
/** The head follows the lids down, a beat later. */
const HEAD_FALLS: [number, number][] = [
  [0, 0.04],
  [1.3, 0.07],
  [2.2, 0.15],
  [3.4, 0.09],
  [4.8, 0.14],
  [7.4, 0.3],
];
const ASLEEP_AT = 7.4;
/** Every so often H stirs: the head sinks, lifts, the eyes open a crack and
 *  close again. */
const STIR_EVERY = 17;
const LIDS_STIR: [number, number][] = [
  [10.6, 1],
  [12, 0.66],
  [12.9, 0.7],
  [15, 1],
];
const HEAD_STIRS: [number, number][] = [
  [9, 0.3],
  [10.6, 0.36],
  [12.2, 0.16],
  [13.2, 0.17],
  [16, 0.3],
];

/** A resting breath, 0 … 1: in, then out a little slower. */
const restingBreath = (t: number) => {
  const p = (t / 4.4) % 1;
  const turn = p < 0.42 ? p / 0.84 : 0.5 + (p - 0.42) / 1.16;
  return (1 - Math.cos(2 * Math.PI * turn)) / 2;
};

const dozing = (t: number): Delta => {
  const since = (t - ASLEEP_AT) % STIR_EVERY;
  const falling = t < ASLEEP_AT;
  const lids = falling ? along(t, LIDS_FALL) : along(since, LIDS_STIR);
  const head = falling ? along(t, HEAD_FALLS) : along(since, HEAD_STIRS);
  const breath = restingBreath(t);
  return {
    droop: lids - 1,
    pitch: head - 0.3 - 0.035 * breath,
    by: 5 * (head - 0.3) - 0.7 * breath,
    roll: 14 * (head - 0.3) + 0.5 * Math.sin((2 * Math.PI * t) / 11),
    sx: 0.012 * breath,
    sy: 0.026 * breath,
  };
};

// ── the face ──────────────────────────────────────────────────────────────
// H has no mouth, no brows and nothing stuck on top: only the circle and
// the eyes. Every feeling is read from the SHAPE of the two eyes:
//   lid        upper lid comes down (tired, calm, sleepy, closed)
//   browL/R    upper lid tilts: + = outer corner drops (sad, sorry, worried),
//              − = inner corner drops (focused, determined, a bit cross)
//   low        lower lid rises flat (squint: effort, suspicion, a laugh)
//   smile      lower lid curves up into a crescent (happy, warm, proud)
//   droop      upper lid slides down over the eye to a soft line (sleepy)
//   wide/L/R   eye grows taller and rounder (surprise, awe, a raised brow)
// plus where the eyes look and how the body and colours move.
const brow = (v: number): Delta => ({ browL: v, browR: v });

export const STATES: Record<HBuddyMood, StateDef> = {
  idle: {
    pose: { speed: 6, smile: 0.08 },
    gaze: 'pointer',
    live: (t) => breathe(t),
  },
  listening: {
    // attentive: a touch bigger, eyes a touch rounder, following the caret
    pose: { size: 1.04, wide: 0.08, speed: 9 },
    gaze: 'caret',
    cue: (t, s) => ({
      yaw: 0.04 * s * seg(t, 0, 0.4),
      wide: 0.06 * seg(t, 0, 0.3),
    }),
  },
  thinking: {
    // reading the site: a working squint, one lid a little lower (one eye
    // "checking"), and now and then a glance up-right to recall something
    pose: {
      low: 0.22,
      lidR: 0.1,
      ...brow(-0.12),
      size: 0.97,
      speed: 22,
      sat: 1.04,
    },
    gaze: 'read',
    live: (t) => {
      const recall = Math.sin(Math.PI * ((t / 5.5) % 1)) ** 6;
      const impatient = smooth((t - 7) / 1.5);
      return {
        pitch: 0.04 * Math.sin(2 * Math.PI * 0.3 * t) - 0.14 * recall,
        yaw: 0.12 * recall + 0.16 * impatient * seg(t % 2.6, 0, 0.8),
        wideL: 0.14 * recall,
        low: -0.12 * recall,
      };
    },
  },
  speaking: {
    pose: { smile: 0.3, speed: 12 },
    // eyes run along the line as if H writes it
    gaze: 'write',
    cue: (t) => ({
      pitch: 0.22 * seg(t, 0, 0.4),
      smile: 0.25 * seg(t, 0, 0.6),
      wide: 0.08 * seg(t, 0, 0.3),
    }),
  },
  success: {
    // pure joy (enter: wide until H_BUDDY_TIMING.successPeakMs, then the smile): full crescents, chin up, colour at its warmest
    pose: { smile: 1, low: 0.1, size: 1.04, speed: 14, sat: MAX_SATURATION },
    gaze: 'front',
    enter: (t) => ({
      wide: 0.3 * seg(t, 0, 0.35),
      smile: -0.6 * seg(t, 0, 0.35),
      pitch: -0.25 * seg(t, 0.05, 0.6),
      by: -3 * seg(t, 0.1, 0.6),
    }),
  },
  error: {
    // sorry, not broken: worried tilt, lids lowered, a slow "no", colour out
    pose: {
      ...brow(0.75),
      lid: 0.22,
      sat: 0.15,
      speed: 0,
      size: 0.94,
      tilt: 6,
      yaw: -0.3,
      pitch: 0.45,
      by: 1.5,
    },
    gaze: 'down',
    enter: (t) => ({ yaw: 0.22 * osc(t, 1.1, 2) * smooth(t / 0.2) }),
  },
  // pricing/payment: eyes politely down, soft and warm, not peeking
  polite: {
    pose: { lid: 0.42, smile: 0.35, ...brow(0.15), pitch: 0.3, speed: 4 },
    gaze: 'down',
  },
  sending: {
    // holding its breath: eyes round, a slow heartbeat (~66 bpm)
    pose: { size: 1.02, wide: 0.14, ...brow(0.15), speed: 8 },
    gaze: 'front',
    live: (t) => {
      const b = t % 0.9;
      const k = 0.03 * seg(b, 0, 0.16) + 0.018 * seg(b, 0.2, 0.34);
      return { sx: k, sy: k };
    },
  },
  // a dialog opened: H steps aside, smaller, a polite half-smile
  aside: {
    pose: {
      sx: 0.86,
      sy: 0.86,
      by: 6,
      yaw: 0.3,
      lid: 0.15,
      smile: 0.2,
      speed: 4,
    },
    gaze: 'front',
  },
  // a long-text field: quiet focus, a soft determined squint
  focus: {
    pose: { low: 0.18, ...brow(-0.18), size: 0.98, speed: 5 },
    gaze: 'caret',
  },
  // a password: eyes shut as happy crescents, head turned away
  shy: {
    pose: { lid: 1, smile: 0.6, yaw: 0.5, pitch: 0.12, speed: 5 },
    gaze: 'front',
  },
  // nobody around, or a long wait: H dozes off, breathes, stirs now and then
  sleep: {
    pose: {
      droop: 1,
      // one lid is always a little heavier
      lidR: 0.15,
      tilt: 4,
      pitch: 0.3,
      roll: 4,
      by: 1.5,
      speed: 3,
      sat: 0.94,
    },
    gaze: 'front',
    live: dozing,
  },
  // the pointer left: eyes round, searching side to side
  seek: {
    pose: { size: 1.02, wide: 0.12, ...brow(0.2), speed: 6 },
    gaze: 'seek',
    live: (t) => ({ yaw: 0.35 * Math.sin(2 * Math.PI * 0.25 * t) }),
  },
};

export type Ctx = { side: number; you: [number, number] };
export type Reaction = {
  /** Seconds, including the 0.4s release. */
  dur: number;
  gaze?: (t: number, c: Ctx) => [number, number];
  f: (t: number, c: Ctx) => Delta;
};

const atYou = (_t: number, c: Ctx) => c.you;

export const REACTIONS: {
  hover: Record<string, Reaction>;
  click: Record<string, Reaction>;
} = {
  hover: {
    // "oh, hi": eyes open a little more as it turns to you
    'turn-to-you': {
      dur: 1.4,
      gaze: atYou,
      f: (t, c) => ({
        yaw: c.you[0] * 0.45,
        pitch: c.you[1] * 0.3,
        wide: 0.16 * seg(t, 0, 0.5),
        smile: 0.2,
      }),
    },
    // checks behind itself, then back to you
    'over-shoulder': {
      dur: 1.5,
      gaze: (t, c) => (t < 0.8 ? [-c.side * 0.9, -0.2] : c.you),
      f: (t, c) => ({
        yaw: -c.side * 0.55 * hold(t, 0, 0.8, 0.25),
        ...brow(0.25 * hold(t, 0, 0.8, 0.25)),
      }),
    },
    // "hm?": leans in with a curious squint
    'lean-in': {
      dur: 1.3,
      gaze: atYou,
      f: () => ({
        by: -1,
        sx: 0.04,
        sy: 0.04,
        size: 0.06,
        low: 0.25,
        wideL: 0.12,
      }),
    },
    // suspicious side-eye: both lids flat
    'side-eye': {
      dur: 1.5,
      gaze: (_t, c) => [c.side * 0.95, 0],
      f: (_t, c) => ({ lid: 0.3, low: 0.28, yaw: -c.side * 0.12 }),
    },
    // looks up at your pointer, eyes round
    'look-up': {
      dur: 1.3,
      gaze: () => [0, -0.85],
      f: () => ({ pitch: -0.4, wide: 0.18 }),
    },
  },
  click: {
    // a happy "yes, yes"
    'nod-yes': {
      dur: 1.1,
      gaze: atYou,
      f: (t) => ({
        pitch: 0.32 * seg(t, 0, 0.36) + 0.26 * seg(t, 0.36, 0.72),
        smile: 0.75,
      }),
    },
    // peeks over, eyes wide
    'peek-over': {
      dur: 1.6,
      gaze: (_t, c) => [c.side * 0.6, -0.3],
      f: (t, c) => ({
        yaw: c.side * 0.7 * hold(t, 0.05, 1.05, 0.28),
        by: -1.5 * hold(t, 0.05, 1.05, 0.28),
        wide: 0.2 * hold(t, 0.05, 1.05, 0.28),
      }),
    },
    // startled: eyes pop, body back, then a relieved smile
    'lean-back': {
      dur: 1.3,
      gaze: atYou,
      f: (t) => ({
        pitch: -0.3,
        by: 1,
        wide: 0.34 * hold(t, 0, 0.5, 0.25),
        smile: 0.5 * seg(t, 0.55, 1.3),
      }),
    },
    // looks around: "who, me?"
    'look-around': {
      dur: 2.2,
      gaze: (t) => [0.8 * Math.sin((2 * Math.PI * t) / 2), -0.1],
      f: (t) => ({
        yaw: 0.45 * Math.sin((2 * Math.PI * t) / 2),
        wide: 0.1,
        ...brow(0.2),
      }),
    },
    // ticklish: eyes squeeze into a laugh, chin tucked
    tuck: {
      dur: 1.7,
      gaze: () => [0, 0.6],
      f: (t) => ({
        pitch: 0.45,
        lid: 0.35,
        low: 0.25,
        smile: 0.9,
        roll: 3 * osc(t, 3, 2),
      }),
    },
  },
};

export type HBuddyMoment =
  | 'welcome'
  | 'missedYou'
  | 'remember'
  | 'curious'
  | 'proud'
  | 'empathy'
  | 'inhale'
  | 'wake'
  | 'foundYou'
  | 'dizzy'
  | 'sulk'
  | 'flinch'
  | 'yawn'
  | 'found'
  | 'money'
  | 'study'
  | 'count'
  | 'deadline'
  | 'tipHat'
  | 'graduate'
  | 'thanks'
  | 'guess'
  | 'guessRight'
  | 'hint'
  | 'calm'
  | 'dance'
  | 'teamWave';

/** One-off moments. They ride the same envelope as hover and click
 *  reactions, so any of them can interrupt any other without a jump. */
export const MOMENTS: Record<HBuddyMoment, Reaction> = {
  // first visit: H rises into place (see h-buddy-engine), opens its eyes wide, then smiles
  welcome: {
    dur: 2.1,
    gaze: atYou,
    f: (t) => ({
      wide: 0.22 * hold(t, 0.1, 0.7, 0.2),
      smile: 0.7 * hold(t, 0.75, 1.7, 0.2),
      size: 0.08 * hold(t, 0, 1.2),
      pitch: 0.2 * seg(t, 0.9, 1.3),
    }),
  },
  // back after a few days: a surprised "oh!", then two happy hops
  missedYou: {
    dur: 2.4,
    gaze: atYou,
    f: (t) => ({
      wide: 0.38 * hold(t, 0, 0.45, 0.15),
      smile: 1 * hold(t, 0.5, 2.0, 0.2),
      size: 0.1 * hold(t, 0, 1.6),
      by: -4 * seg(t, 0.5, 0.95) - 2.5 * seg(t, 1.0, 1.4),
    }),
  },
  // glances at where the member left off, a knowing half-smile
  remember: {
    dur: 1.9,
    gaze: atYou,
    f: () => ({ wideR: 0.12, smile: 0.3, lidL: 0.12 }),
  },
  // the company name: a head tilt and one "raised brow"
  curious: {
    dur: 1.7,
    gaze: atYou,
    f: (_t, c) => ({
      roll: 7 * c.side,
      yaw: c.you[0] * 0.3,
      wideL: c.side > 0 ? 0.3 : 0,
      wideR: c.side > 0 ? 0 : 0.3,
      lidL: c.side > 0 ? 0 : 0.18,
      lidR: c.side > 0 ? 0.18 : 0,
    }),
  },
  // a step done: chin up, proud crescents, a wink
  proud: {
    dur: 1.6,
    f: (t) => ({
      sx: 0.035,
      sy: 0.045,
      pitch: -0.18,
      by: -1,
      smile: 0.7,
      lidR: hold(t, 0.6, 0.9, 0.1),
    }),
  },
  // a few errors in a row: soft sorry eyes, slow "it's ok" nods
  empathy: {
    dur: 2.4,
    gaze: atYou,
    f: (t) => ({
      ...brow(0.55),
      smile: 0.35,
      lid: 0.18,
      pitch: 0.2 * seg(t, 0.1, 0.8) + 0.16 * seg(t, 0.8, 1.5),
      roll: 3,
    }),
  },
  // a breath in before big news: eyes round, body fills up
  inhale: {
    dur: 1.3,
    f: (t) => {
      const k = hold(t, 0, 0.7, 0.3);
      return { sx: 0.05 * k, sy: 0.06 * k, pitch: -0.1 * k, wide: 0.24 * k };
    },
  },
  // woken up: a blink-blink, eyes pop open
  wake: {
    dur: 1.3,
    gaze: atYou,
    f: (t) => ({
      lid: 0.8 * seg(t, 0, 0.18) + 0.8 * seg(t, 0.28, 0.46),
      wide: 0.25 * hold(t, 0.5, 0.9),
      by: -1.5 * seg(t, 0.4, 0.8),
    }),
  },
  // the pointer came back: "there you are!"
  foundYou: {
    dur: 1.3,
    gaze: atYou,
    f: (t, c) => ({
      wide: 0.25 * seg(t, 0, 0.4),
      smile: 0.75 * smooth((t - 0.3) / 0.3),
      roll: 4 * c.side,
    }),
  },
  // too many clicks: each eye wobbles on its own, a little dizzy…
  dizzy: {
    dur: 1.8,
    f: (t) => {
      const a = 2 * Math.PI * 2.2 * t;
      const d = Math.exp(-1.2 * t);
      return {
        bobL: 1.4 * Math.sin(a) * d,
        bobR: 1.4 * Math.sin(a + Math.PI) * d,
        yaw: 0.2 * osc(t, 1.6, 1.4),
        lidL: 0.25,
        lidR: 0.05,
        ...brow(0.3),
      };
    },
  },
  // …then a short sulk: cross lids, looks away, colours slow down
  sulk: {
    dur: 3,
    f: (_t, c) => ({
      yaw: -c.side * 0.6,
      pitch: 0.12,
      lid: 0.32,
      ...brow(-0.45),
      speed: -4,
    }),
  },
  // a destructive button: eyes squeeze shut, body leans back
  flinch: {
    dur: 1.1,
    gaze: atYou,
    f: (t, c) => ({
      by: 2,
      sy: -0.03,
      size: -0.06,
      yaw: -c.side * 0.25,
      lid: 0.55 * hold(t, 0, 0.5, 0.2),
      low: 0.35,
      ...brow(0.3),
    }),
  },
  // late at night: a slow squeeze-shut yawn and a stretch
  yawn: {
    dur: 2.3,
    f: (t) => {
      const k = seg(t, 0.1, 1.7);
      return {
        sy: 0.06 * k,
        sx: -0.02 * k,
        lid: 0.7 * k,
        low: 0.3 * k,
        ...brow(0.25 * k),
        pitch: -0.15 * k,
      };
    },
  },
  // a grant found: eyes light up (round + colour lifts), then happy
  found: {
    dur: 1.8,
    gaze: () => [0, 0],
    f: (t) => ({
      wide: 0.36 * hold(t, 0, 0.6, 0.15),
      smile: 0.85 * smooth((t - 0.55) / 0.35),
      sat: 0.06,
      speed: 10 * hold(t, 0, 0.9),
      by: -2 * seg(t, 0.5, 0.95),
    }),
  },
  // a big amount: "wait… really?" Eyes go huge, a slow disbelieving blink, then glee
  money: {
    dur: 2.4,
    gaze: () => [0, 0],
    f: (t) => ({
      wide: 0.5 * hold(t, 0, 1.3, 0.2),
      size: 0.06 * hold(t, 0, 1.3),
      lid: 0.95 * seg(t, 0.75, 1.05),
      pitch: -0.12 * hold(t, 0, 1.3),
      smile: 1 * smooth((t - 1.3) / 0.3),
      low: 0.15 * smooth((t - 1.3) / 0.3),
      by: -2.5 * seg(t, 1.35, 1.8),
    }),
  },
  // studying a funder: a working squint, eyes scan, then an impressed lift
  study: {
    dur: 2.4,
    gaze: (t) => [
      0.6 * Math.sin(2 * Math.PI * 1.1 * t) * hold(t, 0, 1.5, 0.2),
      0.1,
    ],
    f: (t) => ({
      low: 0.3 * hold(t, 0, 1.5, 0.2),
      ...brow(-0.2 * hold(t, 0, 1.5, 0.2)),
      wide: 0.28 * seg(t, 1.5, 2.0) * 2,
      pitch: -0.1 * seg(t, 1.5, 2.0),
    }),
  },
  // working out an amount: eyes tick up and down like a counter, then a nod
  count: {
    dur: 2.0,
    gaze: () => [0.4, -0.45],
    f: (t) => {
      const k = 1.4 * Math.sin(2 * Math.PI * 3 * t) * hold(t, 0, 1.2, 0.2);
      return {
        bobL: k,
        bobR: -k,
        lid: 0.12,
        low: 0.15,
        pitch: 0.2 * seg(t, 1.3, 1.7),
        smile: 0.4 * seg(t, 1.2, 2) * 2,
      };
    },
  },
  // a deadline close: worried eyes, nervous blinks, colours sink like sand
  deadline: {
    dur: 3.2,
    gaze: () => [0, 0.4],
    f: (t) => ({
      drain: hold(t, 0, 2.6, 0.6),
      ...brow(0.6),
      wide: 0.12,
      lid: 0.85 * (seg(t, 0.6, 0.75) + seg(t, 0.9, 1.05) + seg(t, 2.0, 2.15)),
      tilt: 5,
      pitch: 0.1,
      by: 0.5 + 0.35 * Math.sin(2 * Math.PI * 9 * t) * hold(t, 0.2, 1.6),
    }),
  },
  // a grant declined: sad eyes and a bow, a quiet beat, then a hopeful look up
  tipHat: {
    dur: 3.0,
    gaze: (t) => (t < 1.5 ? [0, 0.7] : [0, -0.3]),
    f: (t) => {
      const sad = hold(t, 0, 1.4, 0.4);
      const hope = smooth((t - 1.6) / 0.5);
      return {
        ...brow(0.8 * sad + 0.2 * hope),
        pitch: 0.45 * sad - 0.12 * hope,
        lid: 0.45 * sad,
        sat: -0.35 * hold(t, 0, 1.8, 0.5),
        wide: 0.2 * hope,
        smile: 0.35 * hope,
      };
    },
  },
  // a grant approved: eyes close into the biggest smile, two hops, colour glows
  graduate: {
    dur: 2.8,
    gaze: atYou,
    f: (t) => ({
      wide: 0.3 * hold(t, 0, 0.4, 0.15),
      smile: 1.1 * smooth((t - 0.35) / 0.3),
      low: 0.2 * smooth((t - 0.35) / 0.3),
      lid: 0.2 * smooth((t - 0.35) / 0.3),
      pitch: -0.15,
      by: -4 * seg(t, 0.4, 0.85) - 3 * seg(t, 0.9, 1.3),
      sat: 0.06,
      speed: 8,
    }),
  },
  // an answer given: a very small bow, eyes smile
  thanks: {
    dur: 1.1,
    f: (t) => ({
      pitch: 0.2 * seg(t, 0.05, 0.6),
      smile: 0.5 * hold(t, 0, 0.7),
    }),
  },
  // a glance at the option the member will probably pick (target)…
  guess: {
    dur: 1.4,
    gaze: atYou,
    f: () => ({ wideL: 0.14, lidR: 0.16, smile: 0.2 }),
  },
  // …and a small cheer when it was right
  guessRight: {
    dur: 1.2,
    f: (t) => ({ smile: 0.9, by: -2.5 * seg(t, 0, 0.45), size: 0.05 }),
  },
  // stuck: a slow look toward the next field or button (target)
  hint: {
    dur: 2.2,
    gaze: (t, c) => (t < 0.5 ? [0, 0] : c.you),
    f: (t, c) => ({
      yaw: c.you[0] * 0.35 * hold(t, 0.4, 1.6, 0.4),
      pitch: c.you[1] * 0.25 * hold(t, 0.4, 1.6, 0.4),
      wide: 0.14 * hold(t, 0.4, 1.6, 0.4),
    }),
  },
  // the application went out: a long exhale, eyes soften and close for a beat
  calm: {
    dur: 1.9,
    f: (t) => ({
      lid: 0.75 * hold(t, 0.1, 1.1, 0.3),
      smile: 0.6,
      sy: -0.03 * hold(t, 0.1, 1.1, 0.3),
      pitch: 0.08,
    }),
  },
  // a new grant season: a small sway with happy eyes
  dance: {
    dur: 2.4,
    f: (t) => ({
      roll: 5 * Math.sin(2 * Math.PI * 1.2 * t) * hold(t, 0, 1.9, 0.3),
      by: -1.5 * Math.abs(Math.sin(2 * Math.PI * 1.2 * t)),
      smile: 0.9,
    }),
  },
  // a teammate is online: a look to the corner, a little hello
  teamWave: {
    dur: 1.8,
    gaze: () => [0.9, -0.7],
    f: (t) => ({
      yaw: 0.3 * hold(t, 0, 1.2),
      pitch: -0.15 * hold(t, 0, 1.2),
      smile: 0.6,
      wide: 0.1,
      roll: 3 * seg(t, 0.4, 1.0),
    }),
  },
};

/** Shared timing, for anything that moves with H (a backdrop, a card). */
export const H_BUDDY_TIMING = {
  /** A state fades in on this spring (seconds, damping ratio). */
  stateSpring: { response: 0.7, damping: 1 },
  /** Reactions and moments: attack and release (seconds). */
  attackS: 0.22,
  releaseS: 0.4,
  /** Success: eyes pop wide, then flip into the smile here (ms after entry). */
  successPeakMs: 350,
} as const;

export const RELEASE_S = 0.4;
const ATTACK_S = H_BUDDY_TIMING.attackS;

/** When a reaction starts to let go: its natural end, or earlier if released. */
export function reactionEnd(dur: number, releasedAt: number | null) {
  const natural = dur - RELEASE_S;
  return releasedAt === null ? natural : Math.min(releasedAt, natural);
}

/** Reaction strength 0…1 at `t` seconds; smooth in and out. */
export function envelope(t: number, end: number) {
  return smooth(t / ATTACK_S) * (1 - smooth((t - end) / RELEASE_S));
}

/** Screen offset → gaze (−1…1), softly saturating with distance. */
export function toGaze(dx: number, dy: number): [number, number] {
  return [dx / (Math.abs(dx) + 160), dy / (Math.abs(dy) + 140)];
}

/** How much the head turns with the eyes. Small while the member types, so
 *  H reads along without swinging around next to the form. */
export function headFollow(typing: boolean) {
  return typing ? { yaw: 0.12, pitch: 0.08 } : { yaw: 0.42, pitch: 0.3 };
}

/** Smoothing spring (response s, damping) per channel. */
export function tuneFor(k: Key): [number, number] {
  if (k === 'speed' || k === 'sat') return [1.4, 1];
  if (k === 'yaw' || k === 'pitch') return [0.32, 0.95];
  if (k === 'lid' || k === 'lidL' || k === 'lidR') return [0.07, 1];
  if (k === 'droop') return [0.24, 1];
  if (k === 'by' || k === 'sx' || k === 'sy') return [0.22, 0.92];
  return [0.18, 1];
}

/** Eye position on the sphere: slides and foreshortens as H turns; fades
 *  out before it would pass behind. */
export function eyeOnSphere(side: -1 | 1, yaw: number, pitch: number) {
  const a = side * 0.27 + yaw;
  const c = Math.cos(a);
  return {
    x: 28 + 25 * Math.sin(a),
    y: 26 + 22 * Math.sin(pitch),
    width: Math.max(0.05, c) ** 1.1,
    opacity: clamp(c * 5, 0, 1),
  };
}

/** Blink gap that follows the member's typing: fast typing, quicker blinks. */
export function blinkGapForTyping(avgKeyMs: number | null) {
  if (avgKeyMs === null) return null;
  return clamp(avgKeyMs * 14, 1400, 5800);
}

/** 22:00–04:59 local time. */
export const isNight = (d: Date) => d.getHours() >= 22 || d.getHours() < 5;

/** First visit, back after a while, or nothing special. */
export function greetingFor(
  lastSeen: number | null,
  now: number
): 'welcome' | 'missedYou' | null {
  if (lastSeen === null) return 'welcome';
  return now - lastSeen > 3 * 24 * 3600 * 1000 ? 'missedYou' : null;
}

/** Grant season opening (Canadian fiscal year: Apr 1–7). */
export const isSeasonStart = (d: Date) =>
  d.getMonth() === 3 && d.getDate() <= 7;

/** Profile completeness → colour: a half profile reads paler. */
export const saturationForWarmth = (w: number | null) =>
  w === null ? 1 : 0.82 + 0.24 * clamp(w, 0, 1);

/** Small sizes: the eyes grow a little so the face still reads. */
export const eyeScaleFor = (size: number) =>
  size < 28 ? 1.45 : size < 44 ? 1.22 : 1;
