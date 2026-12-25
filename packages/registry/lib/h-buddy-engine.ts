/*
 * H Buddy, the Happly assistant character.
 * Copyright (c) Happly. All rights reserved.
 *
 * H is part of the Happly brand and is for Happly products only. This file is
 * NOT covered by this repository's MIT licence: no permission is given to
 * copy, change or use the character or this code anywhere else.
 */

// H's engine: it notices, decides and moves. Plain DOM, no framework, so the
// React component and a plain script run the very same H:
//
//   const h = mountHBuddy(element, { state: 'thinking', size: 40 });
//   h.set({ state: 'success' });
//   h.moment('proud');
//   h.destroy();
//
// On its own H shows the state it is given, blinks, follows the pointer,
// and reacts to being hovered and clicked. With `aware` it also notices the
// page: the caret (reads along), a long-text field (focus), a sensitive field (eyes shut),
// the pointer leaving (looks for you), nobody around (sleeps), a dialog (steps
// aside), a destructive button (flinches), being stuck (hints at the next
// field), late hours (drowsy). Every state, reaction and moment blends through
// h-buddy-pose, so nothing ever jumps.
//
// Marks for `aware`: data-h-flinch on a destructive control, data-h-sensitive
// around fields H must look away from (password, code and card fields are
// recognised without it).
//
// H is decorative and hidden from assistive tech: the text beside it must say
// the same thing. Reduced motion: postures land at once; no reactions, moments
// or blinks. The loop rests while H is off screen, and an idle H left alone
// settles after a few seconds and rests too, until something moves.

import {
  EYE_H,
  eyePath,
  H_BUDDY_BASE,
  LID_RY,
  hBuddyBox,
  hBuddyMarkup,
} from '@/lib/h-buddy-art';
import {
  H_BUDDY_TIMING,
  KEYS,
  MAX_SATURATION,
  MOMENTS,
  NEUTRAL,
  REACTIONS,
  STATES,
  Spring,
  addInto,
  blinkGapForTyping,
  clamp,
  envelope,
  eyeOnSphere,
  eyeScaleFor,
  greetingFor,
  headFollow,
  isNight,
  isSeasonStart,
  reactionEnd,
  saturationForWarmth,
  smooth,
  toGaze,
  tuneFor,
  type Ctx,
  type HBuddyMode,
  type HBuddyMoment,
  type HBuddyMood,
  type Key,
  type Pose,
  type Reaction,
  type StateDef,
} from '@/lib/h-buddy-pose';

/** What H actually does, as it happens (after its own smoothing), so other
 *  parts of the page can move on the same beat instead of keeping timers.
 *  - state: H entered a state (given, or picked by itself).
 *  - beat 'success-peak': the success pose turns from wide eyes into the
 *    smile, H_BUDDY_TIMING.successPeakMs after entering success.
 *  - moment: a one-off started. */
export type HBuddyEvent =
  | { type: 'state'; state: HBuddyMood; at: number }
  | { type: 'beat'; name: 'success-peak'; at: number }
  | { type: 'moment'; name: HBuddyMoment; at: number };

/** What H remembers between visits. The app decides where it is kept. */
export type HBuddyMemory = {
  get: (key: 'lastSeen' | 'lastField') => string | null;
  set: (key: 'lastSeen' | 'lastField', value: string) => void;
};

/** An element, a ref to one, or a direction ([-1…1, -1…1], right and down). */
export type HBuddyLookAt =
  | Element
  | { readonly current: Element | null }
  | readonly [x: number, y: number];

/** What can change while H is on the page (see HBuddyHandle.set). */
export type HBuddyLiveOptions = {
  state?: HBuddyMood;
  /** The state is a short pulse, not a lasting one (no `onSuccess` for it). */
  pulsed?: boolean;
  /** A lasting posture that wins over `state`. */
  mode?: HBuddyMode | null;
  /** What H is talking about. Without it H follows the pointer or the state's
   *  own gaze. */
  lookAt?: HBuddyLookAt | null;
  /** Brand colour to tint toward (hex). */
  brand?: string | null;
  /** Profile completeness 0…1: a half profile reads paler. */
  warmth?: number | null;
  /** H reached a lasting success, once per mount (confetti goes here). */
  onSuccess?: (root: HTMLElement) => void;
  onEvent?: (event: HBuddyEvent) => void;
};

export type HBuddyOptions = HBuddyLiveOptions & {
  /** H's diameter in px. Defaults to 56. */
  size?: number;
  /** Put H on its white medallion (adds 2/7 to the diameter). */
  medallion?: boolean;
  /** Notice the page (see the top of this file). Off by default. */
  aware?: boolean;
  /** Greet first visits and returns, and glance at the last field. Needs
   *  `aware`. Without it nothing is stored. */
  memory?: HBuddyMemory;
};

export type HBuddyHandle = {
  /** Change what H shows. Only the options given change. */
  set: (options: HBuddyLiveOptions) => void;
  /** Play a one-off, looking toward `target` if there is one. */
  moment: (name: HBuddyMoment, target?: Element | null) => void;
  /** Play the state's small cue (a nod per finding, a glance per key). */
  cue: () => void;
  destroy: () => void;
};

const isField = (
  el: Element | null
): el is HTMLInputElement | HTMLTextAreaElement =>
  el instanceof HTMLTextAreaElement ||
  (el instanceof HTMLInputElement &&
    !['checkbox', 'radio', 'button', 'submit', 'range', 'hidden'].includes(
      el.type
    ));

/** One box of a code field. Only the first box is marked `one-time-code`. */
const isCodeBox = (el: HTMLInputElement) =>
  el.inputMode === 'numeric' &&
  !!el.parentElement?.parentElement?.querySelector(
    'input[autocomplete="one-time-code"]'
  );

/** A password, one-time code or card field, or anything typed inside
 *  `data-h-sensitive`: H looks away and never reacts to its keystrokes, so it
 *  can't give away a secret's length. */
export const isSensitive = (el: Element | null) => {
  if (!el) return false;
  const typed =
    isField(el) || (el instanceof HTMLElement && el.isContentEditable);
  return (
    (typed && el.closest('[data-h-sensitive]') !== null) ||
    (el instanceof HTMLInputElement &&
      (el.type === 'password' ||
        /one-time-code|cc-|new-password|current-password/.test(
          el.autocomplete
        ) ||
        isCodeBox(el)))
  );
};

/** Where an event really happened, also inside an open shadow root. */
const targetOf = (ev: Event) => {
  const el = ev.composedPath()[0];
  return el instanceof Element ? el : null;
};

/** Typing H may react to. A field H can't see into (a closed shadow root)
 *  doesn't count: it could be a password. */
export const isReadableTyping = (ev: Event) => {
  const el = targetOf(ev);
  return (
    !isSensitive(el) &&
    (isField(el) || (el instanceof HTMLElement && el.isContentEditable))
  );
};

const focusedElement = () => {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el;
};

/** `into` with the options that were really given. */
const assignGiven = <T extends object>(into: T, given: Partial<T>) => {
  for (const key in given) {
    if (given[key] !== undefined) into[key] = given[key] as T[typeof key];
  }
  return into;
};

type Layer = { def: StateDef; t0: number; w: Spring };
type Active = { r: Reaction; t0: number; ctx: Ctx; rel: number | null };
type Cue = { f: NonNullable<StateDef['cue']>; t0: number; sign: number };

const SLEEP_AFTER_MS = 45_000;
const HINT_AFTER_MS = 15_000;

// ── page-level pointer and caret ──────────────────────────────────────────
type Pt = { x: number; y: number; at: number };
const look: { pointer: Pt | null; caret: Pt | null } = {
  pointer: null,
  caret: null,
};
let measureCtx: CanvasRenderingContext2D | null = null;

function caretPoint(el: HTMLInputElement | HTMLTextAreaElement): Pt {
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  measureCtx ??= document.createElement('canvas').getContext('2d');
  let w = 0;
  if (measureCtx) {
    measureCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    // Some input types (email, number) have no selection API.
    let end = el.value.length;
    try {
      end = el.selectionStart ?? end;
    } catch {
      // Read along at the end of the text instead.
    }
    w = measureCtx.measureText(el.value.slice(0, end)).width;
  }
  const x = Math.min(
    r.left + parseFloat(cs.paddingLeft) + w - el.scrollLeft,
    r.right - 4
  );
  return { x, y: r.top + r.height / 2, at: performance.now() };
}

const signature = (v: string) => {
  let h = v.length;
  for (let i = 0; i < v.length; i++) h = (h * 31 + v.charCodeAt(i)) | 0;
  return h;
};

/** Page listeners that every H shares: on with the first, off with the last. */
function shared(start: () => () => void) {
  let users = 0;
  let stop = () => {};
  return () => {
    users += 1;
    if (users === 1) stop = start();
    let released = false;
    return () => {
      if (released) return;
      released = true;
      users -= 1;
      if (users === 0) stop();
    };
  };
}

/** Every H at rest, waiting for the pointer to move. */
const resters = new Set<() => void>();

const trackPointer = shared(() => {
  const onMove = (e: PointerEvent) => {
    look.pointer = { x: e.clientX, y: e.clientY, at: performance.now() };
    resters.forEach((wakeUp) => wakeUp());
    resters.clear();
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  return () => window.removeEventListener('pointermove', onMove);
});

const trackCaret = shared(() => {
  const onCaret = () => {
    const el = focusedElement();
    // Never measure a password or code field: its caret would give away the length.
    look.caret = isField(el) && !isSensitive(el) ? caretPoint(el) : null;
  };
  const onBlur = () =>
    window.setTimeout(() => {
      if (!isField(focusedElement())) look.caret = null;
    }, 0);
  document.addEventListener('input', onCaret, true);
  document.addEventListener('focusin', onCaret, true);
  document.addEventListener('selectionchange', onCaret);
  document.addEventListener('focusout', onBlur, true);
  return () => {
    look.caret = null;
    document.removeEventListener('input', onCaret, true);
    document.removeEventListener('focusin', onCaret, true);
    document.removeEventListener('selectionchange', onCaret);
    document.removeEventListener('focusout', onBlur, true);
  };
});

/** An idle H with nothing going on settles after this long, over this long. */
const REST_AFTER_MS = 6000;
const SETTLE_S = 1.4;
const STIR_S = 0.6;
const atRest = (s: Spring) =>
  Math.abs(s.x - s.t) < 0.001 && Math.abs(s.v) < 0.001;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
type Engine = {
  ch: Record<Key, Spring>;
  layers: Layer[];
  acts: Active[];
  cues: Cue[];
  gx: Spring;
  gy: Spring;
  current: HBuddyMood | null;
  blinkAt: number;
  nextBlink: number;
  nextGlance: number;
  glance: [number, number];
  readX: number;
  readLine: number;
  nextRead: number;
  writeX: number;
  /** Gaze mode glide: where the eyes were when the mode changed, and when. */
  gazeMode: string;
  gazeFrom: [number, number];
  gazeAt: number;
  a1: number;
  a2: number;
  last: { hover: string; click: string };
  // what H notices on its own
  lastActivity: number;
  dialogDirty: boolean;
  peakTimer: number | undefined;
  checkDialog: (() => void) | null;
  rect: DOMRect | null;
  lookRect: DOMRect | null;
  rectDirty: boolean;
  rectAt: number;
  sleeping: boolean;
  pointerOut: boolean;
  dialog: boolean;
  clicks: number[];
  dizzyAt: number;
  sulkUntil: number;
  errors: number;
  hintAt: number;
  flinchAt: number;
  thanksAt: number;
  curiousDone: boolean;
  keyTimes: number[];
  nextYawn: number;
  scrollKick: number;
  tilt: [number, number] | null;
  succeeded: boolean;
  /** 0: lively, 1: settled and still. */
  settled: number;
  /** The last thing that happened to H itself. */
  stirredAt: number;
};

function createEngine(): Engine {
  const ch = {} as Record<Key, Spring>;
  KEYS.forEach((k) => {
    const [r, d] = tuneFor(k);
    ch[k] = new Spring(NEUTRAL[k], r, d);
  });
  return {
    ch,
    layers: [],
    acts: [],
    cues: [],
    gx: new Spring(0, 0.11, 0.92),
    gy: new Spring(0, 0.11, 0.92),
    current: null,
    blinkAt: -1,
    nextBlink: 0,
    nextGlance: 0,
    glance: [0, 0],
    readX: -0.7,
    readLine: 0,
    nextRead: 0,
    writeX: -0.8,
    gazeMode: 'pointer',
    gazeFrom: [0, 0],
    gazeAt: -1e9,
    a1: 0,
    a2: 0,
    last: { hover: '', click: '' },
    lastActivity: 0,
    dialogDirty: false,
    peakTimer: undefined,
    checkDialog: null,
    rect: null,
    lookRect: null,
    rectDirty: true,
    rectAt: 0,
    sleeping: false,
    pointerOut: false,
    dialog: false,
    clicks: [],
    dizzyAt: -1e9,
    sulkUntil: 0,
    errors: 0,
    hintAt: 0,
    flinchAt: 0,
    thanksAt: 0,
    curiousDone: false,
    keyTimes: [],
    nextYawn: 0,
    scrollKick: 0,
    tilt: null,
    succeeded: false,
    settled: 0,
    stirredAt: 0,
  };
}

const lookElement = (at: Exclude<HBuddyLookAt, readonly [number, number]>) =>
  at instanceof Element ? at : at.current;
const isDirection = (at: HBuddyLookAt): at is readonly [number, number] =>
  Array.isArray(at);

/** Bring to life the markup already inside `root` (see hBuddyMarkup). */
export function startHBuddy(
  root: HTMLElement,
  {
    size = H_BUDDY_BASE,
    aware = false,
    memory,
    ...initial
  }: Omit<HBuddyOptions, 'medallion'> = {}
): HBuddyHandle {
  const e = createEngine();
  const live = assignGiven<HBuddyLiveOptions & { state: HBuddyMood }>(
    { state: 'idle' },
    initial
  );
  const scale = size / H_BUDDY_BASE;
  const eyeScale = eyeScaleFor(size);
  const stops: (() => void)[] = [];

  const parts = <T extends Element>(name: string) =>
    Array.from(root.querySelectorAll<T>(`[data-h-part="${name}"]`));
  const part = <T extends Element>(name: string): T | undefined =>
    parts<T>(name)[0];
  const body = part<HTMLElement>('body');
  const tint = part<HTMLElement>('tint');
  const orb = part<SVGSVGElement>('orb');
  const auroraA = part('aurora-a');
  const auroraB = part('aurora-b');
  const hlTop = part('highlight-top');
  const hlBottom = part('highlight-bottom');
  const eyeEls = parts<SVGGElement>('eye');
  const lensEls = parts('lens');
  let drawnDroop: number | undefined;
  const smileEls = parts('smile');
  const browEls = parts('brow');
  const lowEls = parts('low');

  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const emit = (event: HBuddyEvent) => live.onEvent?.(event);

  // ── the loop: rests off screen, once a still H has its posture, and once an
  // idle H has settled ──────────────────────────────────────────────────────
  let raf = 0;
  let onScreen = true;
  let stopped = false;
  const wake = () => {
    if (!raf && !stopped) raf = requestAnimationFrame(frame);
  };
  const wakeIfSeen = () => {
    if (onScreen) wake();
  };

  const ctxToward = (target?: Element | null): Ctx => {
    const r = root.getBoundingClientRect();
    const p = target?.getBoundingClientRect();
    const at =
      p && (p.width || p.height)
        ? { x: p.left + p.width / 2, y: p.top + p.height / 2 }
        : look.pointer;
    if (!at) return { side: 1, you: [0, 0] };
    const dx = at.x - (r.left + r.width / 2);
    const dy = at.y - (r.top + r.height / 2);
    return { side: dx < 0 ? -1 : 1, you: toGaze(dx, dy) };
  };

  /** Start a reaction or moment; whatever runs lets go smoothly. */
  const play = (r: Reaction, ctx: Ctx) => {
    if (motionQuery?.matches) return;
    const now = performance.now();
    e.acts.forEach((a) => (a.rel ??= now));
    e.acts.push({ r, t0: now, ctx, rel: null });
    e.stirredAt = now;
    wakeIfSeen();
  };
  const playMoment = (name: HBuddyMoment, target?: Element | null) => {
    emit({ type: 'moment', name, at: performance.now() });
    play(MOMENTS[name], ctxToward(target));
  };

  const react = (kind: 'hover' | 'click') => {
    const now = performance.now();
    if (kind === 'click') {
      // click spam: dizzy, then a short sulk that ignores you
      e.clicks = [...e.clicks.filter((t) => now - t < 1800), now];
      if (now < e.sulkUntil) return;
      if (now - e.dizzyAt < 2600 && e.clicks.length >= 3) {
        e.sulkUntil = now + 3000;
        e.clicks = [];
        return playMoment('sulk');
      }
      if (e.clicks.length >= 4) {
        e.dizzyAt = now;
        e.clicks = [];
        return playMoment('dizzy');
      }
    }
    if (now < e.sulkUntil) return;
    const set = REACTIONS[kind];
    const options = Object.keys(set).filter((n) => n !== e.last[kind]);
    const pick = options[Math.floor(Math.random() * options.length)];
    e.last[kind] = pick;
    play(set[pick], ctxToward());
  };

  // ── things H notices on its own ──────────────────────────────────────────
  const noticePage = () => {
    const now = () => performance.now();
    e.lastActivity = now();
    const activity = () => {
      e.lastActivity = now();
      if (e.sleeping) {
        e.sleeping = false;
        playMoment('wake');
      }
    };
    const onMove = () => {
      activity();
      if (e.pointerOut) {
        e.pointerOut = false;
        playMoment('foundYou');
      }
    };
    const onOut = (ev: MouseEvent) => {
      if (!ev.relatedTarget) e.pointerOut = true;
    };
    const thanks = () => {
      const t = now();
      if (t - e.thanksAt < 4000) return;
      e.thanksAt = t;
      playMoment('thanks');
    };
    // Nothing about typing in a password or code field may show, not even that
    // a key was pressed.
    const onKey = (ev: Event) => {
      if (!isSensitive(targetOf(ev))) activity();
    };
    const onInput = (ev: Event) => {
      if (!isReadableTyping(ev)) return;
      activity();
      // Typing means the member is here, wherever the mouse went.
      e.pointerOut = false;
      const t = now();
      e.keyTimes = [...e.keyTimes.filter((k) => t - k < 4000), t].slice(-7);
      const el = targetOf(ev) as HTMLInputElement | null;
      // a curious tilt at the company name, once
      if (
        !e.curiousDone &&
        /company|business|organi[sz]ation/i.test(el?.name ?? '')
      ) {
        e.curiousDone = true;
        playMoment('curious');
      }
    };
    const onChange = (ev: Event) => {
      const el = ev.target;
      // a small bow for an answer picked (select, radio, checkbox)
      if (
        el instanceof HTMLInputElement &&
        ['radio', 'checkbox'].includes(el.type)
      )
        thanks();
      if (el instanceof HTMLSelectElement) thanks();
    };
    const onFocusIn = (ev: FocusEvent) => {
      const el = ev.target as Element | null;
      if (isField(el) && el.name) memory?.set('lastField', el.name);
    };
    const thanked = new WeakMap<Element, number>();
    const onFocusOut = (ev: FocusEvent) => {
      const el = targetOf(ev);
      if (!el) return;
      if (isSensitive(el)) e.lastActivity = now();
      // a couple of mistakes: H shows it's on your side
      window.setTimeout(() => {
        if (stopped) return;
        if (el.getAttribute('aria-invalid') === 'true') {
          e.errors += 1;
          if (e.errors === 2 || (e.errors > 2 && e.errors % 3 === 2))
            playMoment('empathy');
        } else if (isField(el) && !isSensitive(el) && el.value.trim()) {
          // Remember only a length + checksum, never the value itself.
          const sig = signature(el.value);
          if (thanked.get(el) === sig) return;
          thanked.set(el, sig);
          thanks();
        }
      }, 120);
    };
    const onOver = (ev: PointerEvent) => {
      // leans back from a destructive button
      const t = now();
      if (ev.pointerType !== 'mouse' || t - e.flinchAt < 2500) return;
      if ((ev.target as Element | null)?.closest?.('[data-h-flinch]')) {
        e.flinchAt = t;
        playMoment('flinch');
      }
    };
    const scrollTops = new WeakMap<Element, number>();
    const onScroll = (ev: Event) => {
      activity();
      e.rectDirty = true;
      const el =
        ev.target instanceof Element ? ev.target : document.scrollingElement;
      if (!el) return;
      const prev = scrollTops.get(el) ?? el.scrollTop;
      scrollTops.set(el, el.scrollTop);
      // eyes follow the content with a little lag
      e.scrollKick = clamp(
        e.scrollKick + (el.scrollTop - prev) * 0.006,
        -0.8,
        0.8
      );
    };
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const onTilt = (ev: DeviceOrientationEvent) => {
      // phones: tilt to move the gaze (where the browser allows it)
      if (ev.gamma === null || ev.beta === null) return;
      e.tilt = [clamp(ev.gamma / 35, -1, 1), clamp((ev.beta - 45) / 35, -1, 1)];
    };
    // a dialog opens: H makes room
    const checkDialog = () => {
      // Only an open, modal dialog that is actually on screen counts.
      const open = document.querySelectorAll<HTMLElement>(
        '[role="dialog"][aria-modal="true"], [role="alertdialog"], dialog[open]'
      );
      e.dialog = Array.from(open).some(
        (d) =>
          d.getAttribute('data-state') !== 'closed' &&
          !d.hidden &&
          d.getClientRects().length > 0 &&
          (!(d instanceof HTMLDialogElement) || d.matches(':modal')) &&
          // H inside the dialog is part of it, not in its way.
          !d.contains(root)
      );
    };
    // The observer only marks the check as due; the frame loop runs it, so
    // DOM bursts (framer-motion, React commits) never force a layout here.
    e.checkDialog = checkDialog;
    const mo = new MutationObserver(() => {
      e.dialogDirty = true;
      e.rectDirty = true;
    });
    const markRect = () => (e.rectDirty = true);
    const ro = new ResizeObserver(markRect);
    ro.observe(document.documentElement);
    window.addEventListener('resize', markRect, { passive: true });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open', 'role', 'aria-modal', 'data-state', 'hidden'],
    });
    checkDialog();

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseout', onOut);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('touchstart', activity, { passive: true });
    document.addEventListener('input', onInput, true);
    document.addEventListener('change', onChange, true);
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('pointerover', onOver, true);
    document.addEventListener('scroll', onScroll, {
      capture: true,
      passive: true,
    });
    if (coarse) window.addEventListener('deviceorientation', onTilt);

    // With memory: a welcome on the first visit, a happy "oh!" after a few
    // days away, and a glance at the field where the member left off.
    const timers: number[] = [];
    const greet = memory
      ? greetingFor(Number(memory.get('lastSeen')) || null, Date.now())
      : null;
    const seen = () => memory?.set('lastSeen', String(Date.now()));
    if (greet === 'welcome' && !motionQuery?.matches) {
      // rises into place from a little below, looking up
      e.ch.by.snap(10);
      e.ch.pitch.snap(0.45);
      e.ch.sy.snap(0.94);
    }
    // Seen only once greeted: a restart before that greets again.
    if (greet) {
      timers.push(
        window.setTimeout(() => {
          seen();
          playMoment(greet);
        }, 250)
      );
    } else {
      seen();
    }
    const field = greet !== 'welcome' ? memory?.get('lastField') : null;
    if (field) {
      timers.push(
        window.setTimeout(
          () => {
            const el = document.querySelector(`[name="${CSS.escape(field)}"]`);
            if (el) playMoment('remember', el);
          },
          greet ? 2400 : 900
        )
      );
    }
    const today = new Date();
    if (isSeasonStart(today))
      timers.push(window.setTimeout(() => playMoment('dance'), 4200));
    e.nextYawn = performance.now() + rnd(40_000, 70_000);

    return () => {
      timers.forEach(window.clearTimeout);
      mo.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', markRect);
      e.checkDialog = null;
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('touchstart', activity);
      document.removeEventListener('input', onInput, true);
      document.removeEventListener('change', onChange, true);
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('focusout', onFocusOut, true);
      document.removeEventListener('pointerover', onOver, true);
      document.removeEventListener('scroll', onScroll, true);
      if (coarse) window.removeEventListener('deviceorientation', onTilt);
    };
  };

  // ── frame loop ───────────────────────────────────────────────────────────
  const target = { ...NEUTRAL };
  e.nextBlink = performance.now() + 1800;
  let last = performance.now();

  const enter = (s: HBuddyMood, now: number, red: boolean) => {
    const first = e.layers.length === 0;
    e.current = s;
    e.stirredAt = now;
    emit({ type: 'state', state: s, at: now });
    window.clearTimeout(e.peakTimer);
    if (s === 'success') {
      e.peakTimer = window.setTimeout(
        () =>
          emit({ type: 'beat', name: 'success-peak', at: performance.now() }),
        red ? 0 : H_BUDDY_TIMING.successPeakMs
      );
    }
    e.layers.forEach((l) => (l.w.t = 0));
    const w = new Spring(first || red ? 1 : 0, 0.7, 1);
    w.t = 1;
    e.layers.push({ def: STATES[s], t0: now, w });
    if (red) e.layers = e.layers.slice(-1);
    e.acts.forEach((a) => (a.rel ??= now));
    // A blink hides a big change, but back-to-back states (a finding every
    // second) would blink each time and read as cuts.
    if (!first && !red && now - e.blinkAt > 1600) e.blinkAt = now + 60;
  };

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const red = motionQuery?.matches ?? false;
    const {
      state: ext,
      mode,
      brand: tintHex,
      warmth: warm = null,
      lookAt,
    } = live;
    if (e.dialogDirty) {
      e.dialogDirty = false;
      e.checkDialog?.();
    }
    // H may glide with a card's layout spring (style transforms no
    // observer sees), so re-measure a few times a second as well.
    if (e.rectDirty || !e.rect || now - e.rectAt > 200) {
      e.rectAt = now;
      e.rectDirty = false;
      e.rect = root.getBoundingClientRect();
      const lookEl =
        lookAt && !isDirection(lookAt) ? lookElement(lookAt) : null;
      // Hidden or gone: nothing to look at.
      const at = lookEl?.getBoundingClientRect();
      e.lookRect = at && (at.width || at.height) ? at : null;
    }
    const r = e.rect;
    const cx = r ? r.left + r.width / 2 : 0;
    const cy = r ? r.top + r.height / 2 : 0;
    const focused = aware ? focusedElement() : null;

    // which state: the app's, or one H picked for itself
    const resting = ext === 'idle' || ext === 'listening' || ext === 'speaking';
    const calm = aware && resting;
    if (
      calm &&
      !red &&
      !isSensitive(focused) &&
      now - e.lastActivity > SLEEP_AFTER_MS
    ) {
      e.sleeping = true;
    }
    let s: HBuddyMood = ext;
    if (mode) s = mode;
    else if (e.dialog) s = 'aside';
    else if (calm && isSensitive(focused)) s = 'shy';
    else if (calm && focused instanceof HTMLTextAreaElement) s = 'focus';
    else if (calm && e.pointerOut) s = 'seek';
    else if (calm && e.sleeping) s = 'sleep';
    if (s !== e.current) enter(s, now, red);
    const st = s;

    // stuck on a step: a slow look toward the next empty field or button
    if (
      !red &&
      calm &&
      st === ext &&
      now - e.lastActivity > HINT_AFTER_MS &&
      now - e.hintAt > 30_000
    ) {
      e.hintAt = now;
      const next =
        Array.from(
          document.querySelectorAll<HTMLInputElement>(
            'input[required], input[aria-required="true"]'
          )
        ).find((el) => !el.value && el.getClientRects().length > 0) ??
        document.querySelector('form button[type="submit"]:not([disabled])');
      if (next) playMoment('hint', next);
    }
    // late at night: drowsier lids and a yawn now and then
    const night = aware && isNight(new Date());
    if (!red && night && st === 'idle' && now > e.nextYawn) {
      e.nextYawn = now + rnd(40_000, 70_000);
      playMoment('yawn');
    }

    // An idle H left alone settles: breathing, glances and blinks fade out.
    // Not with `aware`, which keeps watching the page, nor while H looks at an
    // element, which may move.
    const quiet =
      st === 'idle' &&
      !aware &&
      !red &&
      !(lookAt && !isDirection(lookAt)) &&
      now - Math.max(e.stirredAt, look.pointer?.at ?? 0) > REST_AFTER_MS;
    e.settled = clamp(e.settled + (quiet ? dt / SETTLE_S : -dt / STIR_S), 0, 1);
    const lively = 1 - smooth(e.settled);

    // state layers
    e.layers.forEach((l) => (red ? l.w.snap(l.w.t) : l.w.step(dt)));
    e.layers = e.layers.filter(
      (l, i) => i === e.layers.length - 1 || l.w.x > 0.002
    );
    let sum = 0;
    e.layers.forEach((l) => (sum += Math.max(0, l.w.x)));
    KEYS.forEach((k) => (target[k] = 0));
    e.layers.forEach((l) => {
      const w = Math.max(0, l.w.x) / (sum || 1);
      KEYS.forEach((k) => (target[k] += w * (l.def.pose[k] ?? NEUTRAL[k])));
    });
    if (!red) {
      e.layers.forEach((l) => {
        const w = clamp(l.w.x, 0, 1);
        const t = (now - l.t0) / 1000;
        const rested = l.def === STATES.idle ? lively : 1;
        addInto(target, l.def.live?.(t), w * rested);
        if (l.def.enter && t < 3) addInto(target, l.def.enter(t), w);
      });
      e.cues = e.cues.filter((c) => now - c.t0 < 1500);
      e.cues.forEach((c) => addInto(target, c.f((now - c.t0) / 1000, c.sign)));
    }
    if (night && (st === 'idle' || st === 'listening')) target.lid += 0.12;
    target.brand = tintHex ? 1 : 0;

    // reactions and moments
    let rGaze: [number, number] | null = null;
    let rW = 0;
    const endOf = (a: Active) =>
      reactionEnd(a.r.dur, a.rel === null ? null : (a.rel - a.t0) / 1000);
    e.acts = red
      ? []
      : e.acts.filter((a) => (now - a.t0) / 1000 < endOf(a) + 0.42);
    for (const a of e.acts) {
      const t = (now - a.t0) / 1000;
      const env = envelope(t, endOf(a));
      addInto(target, a.r.f(t, a.ctx), env);
      if (a.r.gaze && env > 0 && env >= rW) {
        rGaze = a.r.gaze(t, a.ctx);
        rW = env;
      }
    }

    // gaze
    const gazeMode = e.layers[e.layers.length - 1]?.def.gaze ?? 'pointer';
    if (gazeMode !== e.gazeMode) {
      e.gazeMode = gazeMode;
      e.gazeFrom = [e.gx.x, e.gy.x];
      e.gazeAt = now;
      // writing picks up from where the eyes already are
      if (gazeMode === 'write') e.writeX = clamp(e.gx.x, -0.8, 0.8);
    }
    const caret = aware ? look.caret : null;
    const typing =
      !!caret && now - caret.at < 6000 && (resting || st === 'focus');
    let g: [number, number];
    if (gazeMode === 'down') g = [0.1, 0.75];
    else if (gazeMode === 'front') g = [0, 0];
    else if (gazeMode === 'seek') g = [0.85 * Math.sin(now / 900), -0.1];
    else if (typing && caret) g = toGaze(caret.x - cx, caret.y - cy);
    else if (gazeMode === 'read') {
      // reading a page: short saccades left to right, a sweep back
      if (now > e.nextRead) {
        e.readX += rnd(0.22, 0.34);
        if (e.readX > 0.75) {
          e.readX = -0.7;
          e.readLine = (e.readLine + 1) % 4;
        }
        e.nextRead = now + (e.readX === -0.7 ? 520 : rnd(190, 300));
      }
      g =
        e.readLine === 3 && e.readX < -0.2
          ? [0.4, -0.85]
          : [e.readX, -0.5 + e.readLine * 0.12];
    } else if (gazeMode === 'write') {
      // writing the line it says: a steady run left to right
      e.writeX += dt * 0.9;
      if (e.writeX > 0.8) e.writeX = -0.8;
      g = [e.writeX, 0.35];
    } else if (look.pointer && now - look.pointer.at < 3500) {
      g = toGaze(look.pointer.x - cx, look.pointer.y - cy);
    } else if (e.tilt) g = e.tilt;
    else {
      if (quiet) {
        e.glance = [0, 0];
        e.nextGlance = now + rnd(1600, 3400);
      } else if (now > e.nextGlance) {
        e.glance =
          Math.random() < 0.45 ? [0, 0] : [rnd(-0.6, 0.6), rnd(-0.4, 0.3)];
        e.nextGlance = now + rnd(1600, 3400);
      }
      g = e.glance;
    }
    // Whatever the state does with its eyes, H looks at what it is told to.
    if (lookAt && isDirection(lookAt)) g = [lookAt[0], lookAt[1]];
    else if (lookAt && e.lookRect) {
      const at = e.lookRect;
      g = toGaze(at.left + at.width / 2 - cx, at.top + at.height / 2 - cy);
    }
    // A new gaze mode glides in with the state's weight instead of the
    // eyes snapping to it (the gaze spring is quick for saccades).
    const glide = smooth((now - e.gazeAt) / 650);
    if (glide < 1) {
      g = [
        e.gazeFrom[0] + (g[0] - e.gazeFrom[0]) * glide,
        e.gazeFrom[1] + (g[1] - e.gazeFrom[1]) * glide,
      ];
    }
    e.scrollKick *= Math.exp(-dt * 3);
    g = [g[0], clamp(g[1] + e.scrollKick, -1, 1)];
    if (rGaze) {
      const rg: [number, number] = rGaze;
      g = [g[0] + (rg[0] - g[0]) * rW, g[1] + (rg[1] - g[1]) * rW];
    }
    if (red) g = st === 'error' || st === 'polite' ? [0, 0.6] : [0, 0];
    e.gx.t = g[0];
    e.gy.t = g[1];
    if (red) {
      e.gx.snap(g[0]);
      e.gy.snap(g[1]);
    } else {
      e.gx.step(dt);
      e.gy.step(dt);
      const follow = headFollow(typing);
      target.yaw += e.gx.x * follow.yaw;
      target.pitch += e.gy.x * follow.pitch;
    }

    // blinks: every 2.6–5.8s (in step with the typing), sometimes twice
    let blink = 0;
    if (!red && st !== 'sleep' && st !== 'shy') {
      if (quiet || e.settled > 0) e.nextBlink = now + rnd(1200, 3000);
      if (now > e.nextBlink) {
        e.blinkAt = now;
        const gaps = e.keyTimes.slice(1).map((k, i) => k - e.keyTimes[i]);
        const avg =
          gaps.length >= 3
            ? gaps.reduce((a, b) => a + b, 0) / gaps.length
            : null;
        const gap = (typing ? blinkGapForTyping(avg) : null) ?? rnd(2600, 5800);
        e.nextBlink =
          now + (Math.random() < 0.16 ? 230 : gap * (night ? 1.3 : 1));
      }
      const bt = now - e.blinkAt;
      if (bt >= 0 && bt < 150)
        blink = bt < 60 ? bt / 60 : bt < 90 ? 1 : 1 - (bt - 90) / 60;
    }

    // smoothing
    const P = {} as Pose;
    KEYS.forEach((k) => {
      const sp = e.ch[k];
      sp.t = target[k];
      if (red) sp.snap(target[k]);
      else sp.step(dt);
      P[k] = sp.x;
    });

    // ── write ──
    if (body) {
      body.style.transform = `translateY(${(P.by * scale).toFixed(2)}px) rotate(${P.roll.toFixed(2)}deg) scale(${P.sx.toFixed(4)}, ${P.sy.toFixed(4)})`;
    }
    if (!red) {
      e.a1 = (e.a1 + P.speed * lively * dt) % 360;
      e.a2 = (e.a2 - P.speed * lively * 0.7 * dt) % 360;
    }
    const lx = Math.sin(P.yaw) * 1.6;
    const ly = Math.sin(P.pitch) * 1.6;
    // the deadline drain sinks the colour layers like sand
    const sink = P.drain * 14;
    auroraA?.setAttribute(
      'transform',
      `translate(${(-lx * 2.2).toFixed(2)} ${(-ly * 2.2 + sink).toFixed(2)}) rotate(${e.a1.toFixed(2)} 56 56)`
    );
    auroraB?.setAttribute(
      'transform',
      `translate(${(-lx * 3.3).toFixed(2)} ${(-ly * 3.3 + sink * 1.3).toFixed(2)}) rotate(${e.a2.toFixed(2)} 56 56)`
    );
    hlTop?.setAttribute(
      'transform',
      `translate(${(lx * 1.1).toFixed(2)} ${(ly * 0.8).toFixed(2)})`
    );
    hlBottom?.setAttribute(
      'transform',
      `translate(${(lx * 0.7).toFixed(2)} ${(ly * 0.4).toFixed(2)})`
    );
    if (orb) {
      const sat = clamp(
        P.sat * saturationForWarmth(warm) * (1 - 0.3 * P.drain),
        0,
        MAX_SATURATION
      );
      orb.style.filter = `saturate(${sat.toFixed(3)})`;
    }
    if (tint) {
      tint.style.opacity = (0.32 * clamp(P.brand, 0, 1)).toFixed(3);
      if (tintHex) tint.style.backgroundColor = tintHex;
    }
    const droop = Math.round(clamp(P.droop, 0, 1) * 1000) / 1000;
    if (droop !== drawnDroop) {
      drawnDroop = droop;
      lensEls.forEach((el) => el.setAttribute('d', eyePath(droop)));
    }
    // an eye that droop has closed has nothing left for the other lids to cut
    const lids = 1 - droop;
    for (let i = 0; i < 2; i++) {
      const el = eyeEls[i];
      if (!el) continue;
      const side = i === 0 ? -1 : 1;
      const eye = eyeOnSphere(side, P.yaw, P.pitch);
      const lid =
        lids * clamp(P.lid + (i === 0 ? P.lidL : P.lidR) + blink, 0, 1);
      const open = clamp(1 - lid * 0.94, 0.06, 1);
      // wide: taller and rounder (surprise, awe, a raised brow)
      const wide = clamp(P.wide + (i === 0 ? P.wideL : P.wideR), -0.3, 0.6);
      const eyeSize = P.size * (1 + 0.2 * wide) * eyeScale;
      const tall = 1 + 0.16 * wide;
      const bob = i === 0 ? P.bobL : P.bobR;
      el.setAttribute(
        'transform',
        `translate(${(eye.x + e.gx.x * 1.5 + side * (eyeScale - 1) * 3).toFixed(2)} ${(eye.y + e.gy.x * 1.5 + bob).toFixed(2)}) rotate(${(side * P.tilt).toFixed(2)}) scale(${(eyeSize * eye.width).toFixed(3)} ${(eyeSize * open * tall).toFixed(3)})`
      );
      el.style.opacity = eye.opacity.toFixed(3);
      // lower lid: curved (smile) and flat (squint)
      smileEls[i]?.setAttribute(
        'cy',
        (10.7 - lids * clamp(P.smile, 0, 1.1) * 7.2).toFixed(2)
      );
      lowEls[i]?.setAttribute(
        'cy',
        (
          EYE_H / 2 +
          LID_RY -
          lids * clamp(P.low, 0, 0.8) * EYE_H * 0.55
        ).toFixed(2)
      );
      // upper lid tilt; fades as the eye closes so a closed eye stays a line
      const b = clamp(i === 0 ? P.browL : P.browR, -1, 1) * open;
      browEls[i]?.setAttribute(
        'cy',
        (-EYE_H / 2 - LID_RY + Math.abs(b) * EYE_H * 0.24).toFixed(2)
      );
      browEls[i]?.setAttribute(
        'transform',
        `rotate(${(side * b * 32).toFixed(2)})`
      );
    }

    // Reduced motion without `aware`: the posture is set and nothing else can
    // change it, so the loop waits for the next `set`.
    // A settled H waits for the pointer, or for anything the app tells it.
    const still =
      e.settled === 1 &&
      e.layers.length === 1 &&
      e.acts.length + e.cues.length === 0 &&
      now - e.blinkAt > 150 &&
      [e.gx, e.gy, ...KEYS.map((k) => e.ch[k])].every(atRest);
    if (still) resters.add(wakeIfSeen);
    else if (onScreen && (aware || !red)) wake();
  }

  // ── what the app tells H ─────────────────────────────────────────────────
  let told: { state: HBuddyMood; pulsed?: boolean } | null = null;
  const onTold = () => {
    const { state, pulsed } = live;
    if (told && told.state === state && told.pulsed === pulsed) return;
    told = { state, pulsed };
    // The app's errors count toward empathy too.
    if (state === 'error') e.errors += 1;
    if (state === 'success' && !pulsed && !e.succeeded) {
      e.succeeded = true;
      live.onSuccess?.(root);
    }
  };

  // ── start ────────────────────────────────────────────────────────────────
  const onEnter = (ev: PointerEvent) => {
    if (ev.pointerType === 'mouse') react('hover');
  };
  const onClick = () => react('click');
  body?.addEventListener('pointerenter', onEnter);
  body?.addEventListener('click', onClick);
  motionQuery?.addEventListener('change', wake);
  // Missing in test environments: H then counts as always on screen.
  const io =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((entries) => {
          const seen = entries[entries.length - 1].isIntersecting;
          // Lively when it comes into view, however long it waited there.
          if (seen && !onScreen) e.stirredAt = performance.now();
          onScreen = seen;
          e.rectDirty = true;
          if (onScreen) wake();
        });
  io?.observe(root);
  stops.push(() => {
    body?.removeEventListener('pointerenter', onEnter);
    body?.removeEventListener('click', onClick);
    motionQuery?.removeEventListener('change', wake);
    io?.disconnect();
  }, trackPointer());
  if (aware) stops.push(trackCaret(), noticePage());
  onTold();
  wake();

  return {
    set(options) {
      assignGiven(live, options);
      e.rectDirty = true;
      onTold();
      // Even off screen, one frame enters the new state and says so.
      wake();
    },
    moment: playMoment,
    cue() {
      if (motionQuery?.matches) return;
      // Read the incoming state: the loop has not switched e.current yet.
      const f =
        STATES[live.state].cue ??
        (e.current ? STATES[e.current].cue : undefined);
      if (!f) return;
      e.cues.push({
        f,
        t0: performance.now(),
        sign: Math.random() < 0.5 ? -1 : 1,
      });
      e.stirredAt = performance.now();
      wakeIfSeen();
    },
    destroy() {
      stopped = true;
      cancelAnimationFrame(raf);
      resters.delete(wakeIfSeen);
      window.clearTimeout(e.peakTimer);
      stops.forEach((stop) => stop());
    },
  };
}

let mounted = 0;

/** Draw H into an empty element and start it. No framework, no stylesheet. */
export function mountHBuddy(
  host: HTMLElement,
  { medallion = false, ...options }: HBuddyOptions = {}
): HBuddyHandle {
  const size = options.size ?? H_BUDDY_BASE;
  const box = `${hBuddyBox(size, medallion)}px`;
  const root = document.createElement('span');
  root.setAttribute('aria-hidden', 'true');
  Object.assign(root.style, {
    position: 'relative',
    display: 'flex',
    flexShrink: '0',
    width: box,
    height: box,
  });
  mounted += 1;
  root.innerHTML = hBuddyMarkup({ uid: `h-buddy-${mounted}`, size, medallion });
  host.append(root);
  const handle = startHBuddy(root, options);
  return {
    ...handle,
    destroy() {
      handle.destroy();
      root.remove();
    },
  };
}
