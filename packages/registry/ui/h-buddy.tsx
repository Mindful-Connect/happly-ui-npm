'use client';

/*
 * H Buddy, the Happly assistant character.
 * Copyright (c) Happly. All rights reserved.
 *
 * H is part of the Happly brand and is for Happly products only. This file is
 * NOT covered by this repository's MIT licence: no permission is given to
 * copy, change or use the character or this code anywhere else.
 */

import * as React from 'react';

import { hBuddyBox, hBuddyMarkup } from '@/lib/h-buddy-art';
import {
  isReadableTyping,
  startHBuddy,
  type HBuddyEvent,
  type HBuddyHandle,
  type HBuddyLookAt,
  type HBuddyMemory,
} from '@/lib/h-buddy-engine';
import {
  H_BUDDY_TIMING,
  type HBuddyMode,
  type HBuddyMoment,
  type HBuddyMood,
  type HBuddyState,
} from '@/lib/h-buddy-pose';
import { cn } from '@/lib/happly-ui-utils';

// H Buddy: the assistant people see. <HBuddy.Root state="thinking" /> works on
// its own. Wrap a flow in <HBuddy.Provider> when other parts of it need to talk
// to H (pulse a state, play a moment) or to move on the same beat (useEvents).

type Moment = { name: HBuddyMoment; id: number; target?: Element | null };

type Signal = {
  state: HBuddyMood;
  /** True while `state` comes from a pulse, not from the flow itself. */
  pulsed: boolean;
  cue: number;
  moment: Moment | null;
  mode: HBuddyMode | null;
  brand: string | null;
  /** 0 (empty profile) … 1 (complete); null = not tracked. */
  warmth: number | null;
};

export type HBuddyControls = {
  /** Hold `state` for `ms`. A pulse with `keep` outlives the flow's next
   *  state. */
  pulse: (state: HBuddyState, ms: number, opts?: { keep?: boolean }) => void;
  /** Play a one-off, looking toward `target` if there is one. */
  moment: (name: HBuddyMoment, opts?: { target?: Element | null }) => void;
  /** A lasting posture ("polite" on prices, "sending" while a form goes out). */
  setMode: (mode: HBuddyMode | null) => void;
  setBrand: (hex: string | null) => void;
  setWarmth: (value: number | null) => void;
};

type Bus = {
  /** H's root element, for its on-screen centre; null when unmounted. With
   *  more than one H, the newest. */
  getAnchor: () => HTMLElement | null;
  /** Register a root; returns its removal. */
  addAnchor: (el: HTMLElement) => () => void;
  subscribe: (fn: (event: HBuddyEvent) => void) => () => void;
  emit: (event: HBuddyEvent) => void;
};

const makeBus = (): Bus => {
  const fns = new Set<(event: HBuddyEvent) => void>();
  let anchors: HTMLElement[] = [];
  return {
    getAnchor: () => anchors[anchors.length - 1] ?? null,
    addAnchor: (el) => {
      anchors.push(el);
      return () => {
        anchors = anchors.filter((a) => a !== el);
      };
    },
    subscribe: (fn) => {
      fns.add(fn);
      return () => void fns.delete(fn);
    },
    emit: (event) => fns.forEach((fn) => fn(event)),
  };
};

const noop = () => {};
const BusContext = React.createContext<Bus>(makeBus());
const SignalContext = React.createContext<Signal>({
  state: 'idle',
  pulsed: false,
  cue: 0,
  moment: null,
  mode: null,
  brand: null,
  warmth: null,
});
const ControlsContext = React.createContext<HBuddyControls>({
  pulse: noop,
  moment: noop,
  setMode: noop,
  setBrand: noop,
  setWarmth: noop,
});

type HBuddyProviderProps = {
  /** What H does while nothing pulses it. While it is `idle`, typing anywhere
   *  makes H listen. */
  state?: HBuddyState;
  warmth?: number | null;
  children: React.ReactNode;
};

function HBuddyProvider({
  state: base = 'idle',
  warmth: warmthProp = null,
  children,
}: HBuddyProviderProps) {
  const [overlay, setOverlay] = React.useState<HBuddyState | null>(null);
  const [cue, setCue] = React.useState(0);
  const [moment, setMoment] = React.useState<Moment | null>(null);
  const [mode, setMode] = React.useState<HBuddyMode | null>(null);
  const [brand, setBrand] = React.useState<string | null>(null);
  const [warmthOverride, setWarmth] = React.useState<number | null>(null);
  const [bus] = React.useState(makeBus);
  const timer = React.useRef<number | undefined>(undefined);
  const keep = React.useRef(false);

  const controls = React.useMemo<HBuddyControls>(
    () => ({
      pulse: (state, ms, opts) => {
        window.clearTimeout(timer.current);
        keep.current = !!opts?.keep;
        setOverlay(state);
        setCue((c) => c + 1);
        timer.current = window.setTimeout(() => {
          keep.current = false;
          setOverlay(null);
        }, ms);
      },
      moment: (name, opts) =>
        setMoment((m) => ({
          name,
          id: (m?.id ?? 0) + 1,
          target: opts?.target,
        })),
      setMode,
      setBrand,
      setWarmth,
    }),
    []
  );

  // Typing anywhere: H listens (and reads along the caret).
  React.useEffect(() => {
    if (base !== 'idle') return;
    const onInput = (ev: Event) => {
      if (isReadableTyping(ev)) controls.pulse('listening', 1400);
    };
    document.addEventListener('input', onInput, true);
    return () => document.removeEventListener('input', onInput, true);
  }, [base, controls]);

  // A new state from the flow owns H again.
  React.useEffect(() => {
    if (keep.current) return;
    window.clearTimeout(timer.current);
    setOverlay(null);
  }, [base]);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const signal = React.useMemo(
    () => ({
      state: overlay ?? base,
      pulsed: overlay !== null,
      cue,
      moment,
      mode,
      brand,
      warmth: warmthOverride ?? warmthProp,
    }),
    [overlay, base, cue, moment, mode, brand, warmthOverride, warmthProp]
  );

  return (
    <BusContext.Provider value={bus}>
      <ControlsContext.Provider value={controls}>
        <SignalContext.Provider value={signal}>
          {children}
        </SignalContext.Provider>
      </ControlsContext.Provider>
    </BusContext.Provider>
  );
}
HBuddyProvider.displayName = 'HBuddyProvider';

type HBuddyRootProps = Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  'children' | 'dangerouslySetInnerHTML'
> & {
  /** What H is doing. Defaults to the Provider's state, or `idle`. */
  state?: HBuddyMood;
  /** H's diameter in px. Under 44 the eyes grow a little so the face reads. */
  size?: number;
  /** Put H on its white medallion (adds 2/7 to the diameter). */
  medallion?: boolean;
  /** What H is talking about: an element, a ref, or a direction
   *  ([-1…1, -1…1], right and down). */
  lookAt?: HBuddyLookAt | null;
  /** Notice the page: long-text and sensitive fields, dialogs, the pointer
   *  leaving, nobody around, being stuck. For a page where H is the host. */
  aware?: boolean;
  /** Greet first visits and returns. Needs `aware`. Without it nothing is
   *  stored. */
  memory?: HBuddyMemory;
  /** H reached a lasting success, once per mount (confetti goes here). */
  onSuccess?: (root: HTMLElement) => void;
};

const useIsoLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

function HBuddyRoot({
  state,
  size = 56,
  medallion = false,
  lookAt = null,
  aware = false,
  memory,
  onSuccess,
  className,
  style,
  ...rest
}: HBuddyRootProps) {
  const signal = React.useContext(SignalContext);
  const bus = React.useContext(BusContext);
  const root = React.useRef<HTMLSpanElement>(null);
  const handle = React.useRef<HBuddyHandle | null>(null);
  const uid = `h${React.useId().replace(/[^\w-]/g, '')}`;
  // One stable object: React must not rebuild the drawing H is moving.
  const html = React.useMemo(
    () => ({ __html: hBuddyMarkup({ uid, size, medallion }) }),
    [uid, size, medallion]
  );
  const box = hBuddyBox(size, medallion);

  const succeeded = React.useRef(false);
  const remembers = memory !== undefined;

  const live = {
    state: state ?? signal.state,
    pulsed: state === undefined && signal.pulsed,
    mode: signal.mode,
    brand: signal.brand,
    warmth: signal.warmth,
    lookAt,
    // The engine restarts with a new size; the win is still the same one.
    onSuccess: (el: HTMLElement) => {
      if (succeeded.current) return;
      succeeded.current = true;
      onSuccess?.(el);
    },
    onEvent: bus.emit,
  };
  const latest = React.useRef({ live, memory });
  useIsoLayoutEffect(() => {
    latest.current = { live, memory };
  });

  // Others (a backdrop) read H's centre from here.
  useIsoLayoutEffect(() => {
    if (root.current) return bus.addAnchor(root.current);
  }, [bus]);

  React.useEffect(() => {
    if (!root.current) return;
    const h = startHBuddy(root.current, {
      ...latest.current.live,
      size,
      aware,
      memory: remembers
        ? {
            get: (key) => latest.current.memory?.get(key) ?? null,
            set: (key, value) => latest.current.memory?.set(key, value),
          }
        : undefined,
    });
    handle.current = h;
    return () => {
      h.destroy();
      handle.current = null;
    };
  }, [html, size, aware, remembers]);

  // Every render: cheap, and H always has the latest callbacks and target.
  React.useEffect(() => {
    handle.current?.set(live);
  });

  const seenCue = React.useRef(signal.cue);
  React.useEffect(() => {
    if (signal.cue === seenCue.current) return;
    seenCue.current = signal.cue;
    handle.current?.cue();
  }, [signal.cue]);

  const seenMoment = React.useRef(signal.moment?.id ?? 0);
  React.useEffect(() => {
    const m = signal.moment;
    if (!m || m.id === seenMoment.current) return;
    seenMoment.current = m.id;
    handle.current?.moment(m.name, m.target);
  }, [signal.moment]);

  return (
    // A tiny press on click/tap. On the root: H's own transform is written
    // every frame, one level down.
    <span
      ref={root}
      aria-hidden
      className={cn(
        'relative flex shrink-0 transition-transform duration-150 ease-out active:scale-[0.96] active:duration-100 motion-reduce:active:scale-100',
        className
      )}
      style={{ width: box, height: box, ...style }}
      {...rest}
      dangerouslySetInnerHTML={html}
    />
  );
}
HBuddyRoot.displayName = 'HBuddyRoot';

/** Pulse H, play a moment, set a posture. Needs a Provider. */
const useControls = () => React.useContext(ControlsContext);

/** H's live events and its root element. */
const useBus = () => React.useContext(BusContext);

/** Run `fn` on everything H does; the latest `fn` is always used. */
function useEvents(fn: (event: HBuddyEvent) => void) {
  const bus = useBus();
  const latest = React.useRef(fn);
  useIsoLayoutEffect(() => {
    latest.current = fn;
  });
  React.useEffect(() => bus.subscribe((event) => latest.current(event)), [bus]);
}

export {
  HBuddyRoot as Root,
  HBuddyProvider as Provider,
  H_BUDDY_TIMING as TIMING,
  useBus,
  useControls,
  useEvents,
};
export type { HBuddyEvent, HBuddyMode, HBuddyMoment, HBuddyMood, HBuddyState };
