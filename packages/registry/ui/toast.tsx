'use client';

import * as React from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type Transition,
} from 'framer-motion';
import { createPortal } from 'react-dom';
import {
  RiAlertFill,
  RiCheckboxCircleFill,
  RiCloseLine,
  RiErrorWarningFill,
  RiInformationFill,
} from '@remixicon/react';

import * as Avatar from '@/components/ui/avatar';
import * as CompactButton from '@/components/ui/compact-button';
import * as FileFormatIcon from '@/components/ui/file-format-icon';
import * as LinkButton from '@/components/ui/link-button';
import { cn } from '@/lib/happly-ui-utils';
import { ToastScene, type ToastSceneName } from '@/lib/toast-scenes';
import {
  arrangeToasts,
  DEFAULT_LEAD,
  runToastAction,
  stayFor,
  toast,
  toastStore,
  undoToasts,
  type ToastMessage,
  type ToastPile,
  type ToastRect,
  type ToastStatus,
} from '@/lib/toast-store';

export type ToasterLabels = {
  /** Names the close button. */
  close: string;
  /** Names the region for screen readers. */
  region: string;
  /** Names the button that opens the pile. */
  more: (count: number) => string;
  /** The button of several undoable messages that became one. */
  undoAll: string;
  /** Read out with a message that has buttons. F8 moves the focus to it. */
  shortcut: string;
};

const LABELS: ToasterLabels = {
  close: 'Close message',
  region: 'Messages',
  more: (n) => `Show ${n} more messages`,
  undoAll: 'Undo all',
  shortcut: 'press F8',
};

/* ---------------------------------------------------------------- numbers */

const OUT = [0.16, 1, 0.3, 1] as const;
const OPEN = [0.32, 0.72, 0, 1] as const;
const WIDTH = 390;
/** Under this much room the card fills the width and everything is tighter. */
const NARROW = 480;
const PAD = 14;
/** The width of the window that shows the thing. */
const WINDOW = 76;
/** The air between the window and the edge of the card. */
const INSET = 4;
const GAP = 8;

type Config = {
  calm: boolean;
  narrow: boolean;
  /** The width a card can have. */
  width: number;
  labels: ToasterLabels;
};
const Context = React.createContext<Config>(null!);

const still: Transition = { duration: 0 };
const fade: Transition = { duration: 0.12, ease: 'linear' };
const move = (
  duration: number,
  ease: readonly [number, number, number, number] = OUT,
  delay = 0
): Transition => ({ duration, ease: [...ease], delay });

function useTimings() {
  const { calm } = React.useContext(Context);
  return React.useMemo(
    () => ({
      calm,
      arrive: (delay = 0) => (calm ? fade : move(0.32, OUT, delay)),
      exit: calm ? fade : move(0.15),
      settle: calm ? still : move(0.25),
      fly: (duration: number) => (calm ? still : move(duration, OPEN)),
    }),
    [calm]
  );
}

let canvas: CanvasRenderingContext2D | null | undefined;
/** How wide a line of 14px medium text is, in the font of the page. */
function textWidth(text: string) {
  canvas ??= document.createElement('canvas').getContext('2d');
  if (!canvas) return text.length * 7.4;
  canvas.font = `500 14px ${getComputedStyle(document.body).fontFamily}`;
  return canvas.measureText(text).width;
}

/** The light a colour gives off, from 0 to 1, and its three channels. */
function luminance(color: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return undefined;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data)
    .slice(0, 3)
    .map((channel) => {
      const v = channel / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
  return { r, g, b, all: 0.2126 * r + 0.7152 * g + 0.0722 * b };
}

/**
 * The brand colour marks what changed. One that can't be seen on the card, in
 * light or in dark, or is red enough to read as a problem, gives way to the
 * text colour.
 */
function isUsableBrand(color: string, card: string) {
  const brand = luminance(color);
  const ground = luminance(card);
  if (!brand || !ground) return true;
  const [dark, light] = [brand.all, ground.all].sort((a, b) => a - b);
  const contrast = (light! + 0.05) / (dark! + 0.05);
  return contrast >= 3 && !(brand.r > 3 * Math.max(brand.g, brand.b));
}

/* ------------------------------------------------------------------ parts */

const BADGES = {
  success: [RiCheckboxCircleFill, 'text-success-base'],
  error: [RiErrorWarningFill, 'text-error-base'],
  warning: [RiAlertFill, 'text-warning-base'],
  information: [RiInformationFill, 'text-information-base'],
} as const;

/** The Alert's own status icons. One gives way to the next in the same place. */
function StatusBadge({ status }: { status: Exclude<ToastStatus, 'loading'> }) {
  const { calm } = React.useContext(Context);
  const [Icon, color] = BADGES[status];
  const small = calm
    ? { opacity: 0 }
    : { opacity: 0, scale: 0.25, filter: 'blur(4px)' };
  return (
    <span aria-hidden='true' className='relative block size-[19.2px]'>
      <AnimatePresence initial={false}>
        <motion.span
          key={status}
          className='absolute inset-0 flex items-center justify-center'
          initial={small}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={small}
          transition={calm ? fade : { duration: 0.3, ease: [0.2, 0, 0, 1] }}
        >
          <Icon
            className={cn(
              'size-[19.2px] shrink-0',
              color,
              // The triangle has no round white edge, so it draws its own.
              status === 'warning' &&
                'stroke-bg-white-0 overflow-visible stroke-[5] [paint-order:stroke] [stroke-linejoin:round]'
            )}
          />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** What the window is telling right now. */
type Mode = 'work' | 'progress' | 'undo' | 'rest';

const TINTS: Record<ToastStatus, string> = {
  success: 'bg-success-lighter',
  error: 'bg-error-lighter',
  warning: 'bg-warning-lighter',
  information: 'bg-information-lighter',
  loading:
    'bg-[color-mix(in_oklab,var(--toast-ring)_16%,var(--color-bg-white-0))]',
};

/**
 * The thing itself: its picture, logo, person or file, or a drawing of what
 * changed. The colour tells the time: it rises as work gets done, and drains
 * as the way back runs out. A picture that never comes stays a drawing.
 */
function Lead({
  message,
  known,
  level,
  mode,
}: {
  message: ToastMessage;
  /** The picture was on the page already. */
  known: boolean;
  level: MotionValue<number>;
  mode: Mode;
}) {
  const { calm, narrow } = React.useContext(Context);
  const lead = message.lead ?? DEFAULT_LEAD[message.status];
  const src = 'src' in lead ? (lead.src ?? undefined) : undefined;
  const [picture, setPicture] = React.useState<{
    src?: string;
    state: 'wait' | 'here' | 'gone';
  }>({ src, state: known ? 'here' : 'wait' });
  const state = picture.src === src ? picture.state : 'wait';
  const settle = (next: 'here' | 'gone') =>
    setPicture((p) =>
      p.src === src && p.state === next ? p : { src, state: next }
    );
  const image = (e: HTMLImageElement | null) => {
    // An SVG without a size of its own has no natural width and is fine, so
    // only onError says that a picture is gone.
    if (e?.complete && e.naturalWidth) settle('here');
  };

  const clip = useTransform(level, (v) => `inset(${(1 - v) * 100}% 0% 0% 0%)`);
  const scene = (name: ToastSceneName) => (
    <ToastScene
      key={`${name}-${message.bump}`}
      name={name}
      size={narrow ? 48 : 56}
      calm={calm}
      delay={message.fromRect ? 0.3 : 0.14}
      busy={message.status === 'loading'}
      reverse={lead.kind === 'scene' ? lead.reverse : undefined}
      letters={lead.kind === 'scene' ? lead.letters : undefined}
    />
  );

  const shown = !!src && state !== 'gone' && lead.kind !== 'person';
  const logo = lead.kind === 'logo';
  const img = () => (
    <motion.img
      ref={image}
      src={src}
      alt=''
      draggable={false}
      onLoad={() => settle('here')}
      onError={() => settle('gone')}
      initial={{ opacity: known ? 1 : 0 }}
      animate={{ opacity: state === 'here' ? 1 : 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'absolute',
        logo
          ? 'bg-bg-white-0 inset-0 m-auto size-12 rounded-xl object-contain'
          : 'inset-0 size-full object-cover'
      )}
    />
  );

  let drawn: React.ReactNode;
  if (lead.kind === 'scene') drawn = scene(lead.name);
  else if (lead.kind === 'file')
    drawn = (
      <FileFormatIcon.Root
        format={(lead.name.split('.').pop() ?? '').slice(0, 4).toUpperCase()}
        size='medium'
      />
    );
  else if (lead.kind === 'person')
    drawn = (
      <Avatar.Root size='48' color='blue'>
        {src && state !== 'gone' ? (
          <Avatar.Image src={src} alt='' onError={() => settle('gone')} />
        ) : (
          lead.name
            .split(' ')
            .filter(Boolean)
            .map((word) => word[0])
            .slice(0, 2)
            .join('')
        )}
      </Avatar.Root>
    );
  else drawn = scene('photo');

  return (
    <span className='bg-bg-weak-50 relative flex size-full items-center justify-center overflow-hidden rounded-[inherit]'>
      {shown && mode !== 'rest' && (
        <span className='absolute inset-0 opacity-45 grayscale'>{img()}</span>
      )}
      {/* The colour level: a band that passes while the end isn't known. */}
      <motion.span
        key={mode === 'work' ? 'band' : 'level'}
        className={cn(
          'absolute inset-0',
          shown ? logo && 'bg-bg-white-0' : TINTS[message.status]
        )}
        {...(mode !== 'work'
          ? { style: { clipPath: clip } }
          : calm
            ? {
                animate: { opacity: [1, 0.4, 1] },
                transition: { duration: 1.6, repeat: Infinity, ease: 'linear' },
              }
            : {
                initial: { clipPath: 'inset(0% 100% 0% 0%)' },
                animate: {
                  clipPath: [
                    'inset(0% 100% 0% 0%)',
                    'inset(0% 0% 0% 0%)',
                    'inset(0% 0% 0% 100%)',
                  ],
                },
                transition: {
                  duration: 1.7,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              })}
      >
        {shown && img()}
      </motion.span>
      <span
        className={cn(
          'relative transition-opacity duration-150',
          shown && state === 'here' && 'opacity-0'
        )}
      >
        {drawn}
      </span>
      <span className='outline-image-outline absolute inset-0 rounded-[inherit] outline outline-1 -outline-offset-1' />
    </span>
  );
}

/** Words that change in place. */
function Swap({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { calm } = React.useContext(Context);
  const off = (y: number) =>
    calm ? { opacity: 0 } : { opacity: 0, y, filter: 'blur(3px)' };
  return (
    <span className={cn('relative block min-w-0', className)}>
      <AnimatePresence initial={false} mode='popLayout'>
        <motion.span
          key={id}
          className='block'
          initial={off(6)}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ ...off(-6), transition: calm ? fade : move(0.1) }}
          transition={calm ? fade : move(0.22)}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Time left, 1 to 0. It waits while someone points at the messages, holds one,
 * tabs into one, or looks at another tab.
 */
function useClock(
  ms: number | null,
  key: string,
  covered: boolean,
  isHeld: () => boolean,
  onEnd: () => void
) {
  const left = useMotionValue(1);
  const now = React.useRef({ covered, isHeld, onEnd });
  React.useEffect(() => {
    now.current = { covered, isHeld, onEnd };
  });
  React.useEffect(() => {
    left.set(1);
    if (ms === null) return;
    let rest = ms;
    let last = performance.now();
    let frame = 0;
    const tick = (at: number) => {
      // Frames stop in a hidden tab: the time away is not time on screen.
      const passed = Math.min(100, Math.max(0, at - last));
      last = at;
      if (!now.current.isHeld() && document.visibilityState !== 'hidden') {
        // A covered message keeps three seconds for when it gets to the front.
        rest = now.current.covered
          ? Math.min(rest, Math.max(3000, rest - passed))
          : rest - passed;
      }
      left.set(Math.max(0, rest / ms));
      if (rest <= 0) now.current.onEnd();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ms, key, left]);
  return left;
}

function useHeight() {
  const [height, setHeight] = React.useState(0);
  const observer = React.useRef<ResizeObserver | null>(null);
  const ref = React.useCallback((element: HTMLElement | null) => {
    observer.current?.disconnect();
    if (!element) return;
    const read = () => setHeight(element.offsetHeight);
    read();
    observer.current = new ResizeObserver(read);
    observer.current.observe(element);
  }, []);
  return [ref, height] as const;
}

/* ---------------------------------------------------------------- the thing */

/** The picture. It comes from where the thing is, and goes back there. */
function Flyer({
  message,
  order,
  count,
  width,
  height,
  level,
  mode,
}: {
  message: ToastMessage;
  /** 0 is the newest. */
  order: number;
  count: number;
  width: number;
  height: number;
  level: MotionValue<number>;
  mode: Mode;
}) {
  const t = useTimings();
  const ref = React.useRef<HTMLDivElement>(null);
  const { fromRect, homeRect } = message;
  const flies = !!fromRect && !t.calm;
  const home = message.leaving === 'home';
  // Several at once share the window as panes.
  const pane = (width - (count - 1) * 2) / count;
  const seat = (count - 1 - order) * (pane + 2);

  const x = useMotionValue(seat);
  const y = useMotionValue(0);
  const w = useMotionValue(pane);
  const h = useMotionValue(height);
  const opacity = useMotionValue(flies ? 1 : 0);
  const [landed, setLanded] = React.useState(!flies);

  const inSlot = ([left, top, wide, high]: ToastRect): ToastRect => {
    const slot = ref.current!.parentElement!.getBoundingClientRect();
    return [left - slot.left, top - slot.top, wide, high];
  };

  React.useLayoutEffect(() => {
    if (!flies) {
      animate(opacity, 1, t.calm ? fade : move(0.2));
      return;
    }
    const [left, top, wide, high] = inSlot(fromRect);
    x.set(left);
    y.set(top);
    w.set(wide);
    h.set(high);
    // Sideways lands just before down: it curves in instead of sliding along
    // a straight line.
    animate(x, seat, t.fly(0.36));
    animate(y, 0, t.fly(0.44));
    animate(w, pane, t.fly(0.38));
    animate(h, height, t.fly(0.38));
    const timer = setTimeout(() => setLanded(true), 450);
    return () => clearTimeout(timer);
    // Once, when it arrives: later moves have their own effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!landed || home) return;
    animate(h, height, t.settle);
    animate(x, seat, t.settle);
    animate(w, pane, t.settle);
  }, [landed, height, seat, pane, home, t, h, x, w]);

  React.useEffect(() => {
    if (!home) return;
    if (t.calm || !homeRect) {
      animate(opacity, 0, t.exit);
      return;
    }
    const [left, top, wide, high] = inSlot(homeRect);
    animate(x, left, t.fly(0.42));
    animate(y, top, t.fly(0.36));
    animate(w, wide, t.fly(0.4));
    animate(h, high, t.fly(0.4));
  }, [home, homeRect, t, opacity, x, y, w, h]);

  return (
    <motion.div
      ref={ref}
      style={{ x, y, width: w, height: h, opacity, zIndex: 3 - order }}
      className={cn(
        'bg-bg-white-0 absolute top-0 left-0 overflow-hidden',
        count > 1 ? 'rounded' : 'rounded-lg'
      )}
    >
      <Lead message={message} known={flies} level={level} mode={mode} />
    </motion.div>
  );
}

/* ---------------------------------------------------------------- one card */

type CardProps = {
  list: ToastMessage[];
  y: number;
  /** 0 is the front of the pile, -1 a problem above it. */
  depth: number;
  open: boolean;
  frontHeight: number;
  /** As wide as its words. */
  hug: boolean;
  /** Then it stands in the middle. */
  center: boolean;
  isHeld: () => boolean;
  onHeight: (height: number) => void;
  onClose: () => void;
  onHome: () => void;
  onPress: () => void;
};

function Card({
  list,
  y,
  depth,
  open,
  frontHeight,
  hug,
  center,
  isHeld,
  onHeight,
  onClose,
  onHome,
  onPress,
}: CardProps) {
  const { calm, narrow, width, labels } = React.useContext(Context);
  const t = useTimings();
  const last = list[list.length - 1]!;
  const count = list.length;
  const tucked = depth > 0 && !open;
  const home = last.leaving === 'home';

  const clock = useClock(
    stayFor(last),
    [last.id, last.status, last.bump, last.title, count, !!last.undo].join(),
    depth > 0,
    isHeld,
    onClose
  );
  const [box, height] = useHeight();
  const report = React.useRef(onHeight);
  React.useEffect(() => {
    report.current = onHeight;
  });
  React.useLayoutEffect(() => {
    if (height) report.current(height);
  }, [height]);

  const goneHome = React.useRef(onHome);
  React.useEffect(() => {
    goneHome.current = onHome;
  });
  React.useEffect(() => {
    if (!home) return;
    const timer = setTimeout(() => goneHome.current(), calm ? 120 : 420);
    return () => clearTimeout(timer);
  }, [home, calm]);

  // `inert` as a prop means different things in React 18 and 19.
  const frame = React.useRef<HTMLDivElement | null>(null);
  React.useLayoutEffect(() => {
    frame.current?.toggleAttribute('inert', tucked);
  }, [tucked]);

  /* words */
  const window_ = narrow ? 60 : WINDOW;
  const pad = narrow ? 12 : PAD;
  const start = window_ + INSET + 12;
  const title = count > 1 && last.many ? last.many(count) : last.title;
  const text = count > 1 ? undefined : last.text;
  const line = typeof text === 'string' ? text : undefined;
  const busy = last.status === 'loading' || home;
  const actions = busy
    ? []
    : last.undo
      ? [
          {
            label: count > 1 ? labels.undoAll : last.undo.label,
            run: () => void undoToasts(list),
          },
        ]
      : (last.actions ?? []).slice(0, 2).map((action) => ({
          label: action.label,
          run: () => runToastAction(last.id, action),
        }));

  // One short button sits beside the words, as in the design system's one
  // line alert. More of them, or a long message, and they go under it.
  const { below, tall, heavy } = React.useMemo(() => {
    const room = width - start - pad - 36;
    const wide = textWidth(title);
    // A long message with nothing under it is a sentence, not a heading.
    const sentence = !text && (/[.!?]$/.test(title) || wide > room * 1.35);
    const help =
      text !== undefined && (line === undefined || /[.!?]$/.test(line));
    const first = actions[0];
    const isBelow =
      actions.length > 1 ||
      (!!first &&
        (sentence || help || wide > room - 12 - textWidth(first.label)));
    return {
      heavy: !sentence,
      below: isBelow,
      tall:
        isBelow ||
        wide > room ||
        (help && (line === undefined || textWidth(line) > room)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, text, width, start, pad, actions.map((a) => a.label).join()]);
  // An address is there to be copied by hand: whole, and it can be selected.
  const isLink = line !== undefined && /^https?:\/\/\S+$/.test(line);
  const isName = line !== undefined && !isLink && !/[.!?]$/.test(line);

  /* time */
  const mode: Mode =
    last.status === 'loading'
      ? last.progress !== undefined
        ? 'progress'
        : 'work'
      : last.undo && !home
        ? 'undo'
        : 'rest';
  const level = useMotionValue(mode === 'progress' ? (last.progress ?? 0) : 1);
  React.useEffect(() => {
    if (home) return;
    if (mode === 'undo') {
      level.set(clock.get());
      return clock.on('change', (v) => level.set(v));
    }
    const run = animate(
      level,
      mode === 'progress' ? (last.progress ?? 0) : 1,
      calm ? still : move(0.3)
    );
    return () => run.stop();
  }, [mode, last.progress, home, calm, clock, level]);
  const edge = useTransform(level, (v) => `${(1 - v) * 100}%`);

  // Work that ends in a problem gives the picture one small shake.
  const nudge = useMotionValue(0);
  const before = React.useRef(last.status);
  React.useEffect(() => {
    if (before.current === 'loading' && last.status === 'error' && !calm)
      animate(nudge, [0, -4, 4, -2, 2, 0], {
        duration: 0.32,
        ease: 'easeOut',
      });
    before.current = last.status;
  }, [last.status, calm, nudge]);

  const dragged = React.useRef(false);
  const slot = Math.max(0, height - INSET * 2);
  const folded = `inset(0px calc(100% - ${window_ + INSET * 2}px) 0px 0px round 12px)`;
  const unfolded = 'inset(-40px -40px -60px -40px round 12px)';
  const hidden = { opacity: tucked ? 0 : 1 };
  const quick = { duration: 0.12 };
  // The buttons are small to look at and big to hit.
  const target = cn(
    'relative after:absolute after:-inset-x-2',
    narrow ? 'after:-inset-y-3' : 'after:-inset-y-2.5'
  );
  const comesFromPage = last.fromRect && !calm;

  return (
    <motion.div
      ref={frame}
      data-toast={last.id}
      className={cn(
        'absolute bottom-0',
        !hug
          ? 'inset-x-0'
          : center
            ? 'inset-x-0 mx-auto w-fit'
            : 'end-0 max-w-full',
        tucked ? 'pointer-events-none' : 'pointer-events-auto'
      )}
      style={{ zIndex: 20 - depth, originX: 0.5, originY: 0 }}
      initial={{ y }}
      animate={{
        y,
        scale: tucked ? 1 - depth * 0.04 : 1,
        opacity: depth > 2 && !open ? 0 : 1,
      }}
      transition={t.settle}
      exit={
        home
          ? { opacity: 0, transition: { duration: 0.01 } }
          : calm
            ? { opacity: 0, transition: fade }
            : { opacity: 0, x: 24, transition: t.exit }
      }
    >
      <motion.div
        drag={calm ? false : 'x'}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.04, right: 0.9 }}
        onPointerDown={() => {
          dragged.current = false;
          onPress();
        }}
        onDragStart={() => (dragged.current = true)}
        // Letting go over a button it was dragged by is not a press.
        onClickCapture={(e) => {
          if (dragged.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
          }
          dragged.current = false;
        }}
        onDragEnd={(_, { offset, velocity }) => {
          if (offset.x > 90 || velocity.x > 350) onClose();
        }}
        className='relative touch-pan-y'
      >
        <motion.div
          className='bg-bg-white-0 shadow-regular-md ring-stroke-soft-200 overflow-hidden rounded-xl ring-1'
          initial={
            calm
              ? { opacity: 0 }
              : { opacity: 0, clipPath: folded, height: height || 'auto' }
          }
          animate={{
            opacity: home ? 0 : 1,
            height: tucked && frontHeight ? frontHeight : height || 'auto',
            ...(calm ? {} : { clipPath: home ? folded : unfolded }),
          }}
          transition={{
            ...(home ? t.exit : t.arrive(comesFromPage ? 0.13 : 0)),
            height: t.settle,
            opacity: calm
              ? fade
              : { duration: 0.06, delay: home || !comesFromPage ? 0 : 0.13 },
          }}
        >
          <motion.div
            ref={box}
            animate={hidden}
            transition={quick}
            className='flex items-start gap-3'
            style={{
              paddingBlock: pad,
              paddingInlineStart: start,
              paddingInlineEnd: pad,
            }}
          >
            <div className='flex min-h-10 min-w-0 flex-1 flex-col justify-center'>
              <Swap
                id={title + last.status}
                className={cn(
                  'text-text-strong-950 text-pretty break-words',
                  heavy ? 'text-label-sm' : 'text-paragraph-sm'
                )}
              >
                {title}
              </Swap>
              {text !== undefined && text !== '' && (
                <Swap
                  id={line ?? 'text'}
                  className='text-paragraph-sm text-text-sub-600 text-pretty break-words'
                >
                  <span
                    // A name may be cut and kept in full in its title. Help
                    // is never cut.
                    className={
                      isLink
                        ? 'block cursor-text select-all'
                        : isName
                          ? 'line-clamp-2'
                          : 'block'
                    }
                    // Dragging over it selects it and doesn't move the toast.
                    onPointerDownCapture={
                      isLink ? (e) => e.stopPropagation() : undefined
                    }
                    title={isName ? line : undefined}
                  >
                    {text}
                  </span>
                </Swap>
              )}
              {below && (
                <motion.div
                  className={cn(
                    'flex flex-wrap items-center gap-y-2 pt-2.5',
                    narrow ? 'gap-x-5' : 'gap-x-2'
                  )}
                  initial={calm ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={t.arrive(0.08)}
                >
                  {actions.map((action, i) => (
                    <React.Fragment key={action.label}>
                      {i > 0 && !narrow && (
                        <span
                          aria-hidden='true'
                          className='text-paragraph-sm text-text-sub-600'
                        >
                          ∙
                        </span>
                      )}
                      <LinkButton.Root
                        type='button'
                        variant={i ? 'gray' : 'black'}
                        size='medium'
                        underline={!i}
                        className={target}
                        onClick={action.run}
                      >
                        {action.label}
                      </LinkButton.Root>
                    </React.Fragment>
                  ))}
                </motion.div>
              )}
            </div>
            <div
              className={cn(
                'flex shrink-0 items-center gap-3',
                tall ? 'h-5' : 'h-10'
              )}
            >
              {mode === 'progress' && (
                <span className='text-paragraph-sm text-text-sub-600 tabular-nums'>
                  {Math.round((last.progress ?? 0) * 100)}%
                </span>
              )}
              {!below && actions[0] && (
                <LinkButton.Root
                  type='button'
                  variant='black'
                  size='medium'
                  underline
                  className={target}
                  onClick={actions[0].run}
                >
                  {actions[0].label}
                </LinkButton.Root>
              )}
              <CompactButton.Root
                type='button'
                variant='ghost'
                size='large'
                data-toast-close=''
                aria-label={labels.close}
                onClick={onClose}
                className='relative after:absolute after:-inset-2'
              >
                <CompactButton.Icon as={RiCloseLine} />
              </CompactButton.Root>
            </div>
          </motion.div>
        </motion.div>

        {/* Outside the clipped card, so the picture can fly in and out. */}
        <motion.div
          aria-hidden='true'
          className='pointer-events-none absolute isolate'
          animate={hidden}
          transition={quick}
          style={{
            width: window_,
            height: slot,
            top: INSET,
            insetInlineStart: INSET,
            x: nudge,
          }}
        >
          {slot > 0 &&
            list
              .slice(-3)
              .map((message, i, all) => (
                <Flyer
                  key={message.id}
                  message={message}
                  order={all.length - 1 - i}
                  count={all.length}
                  width={window_}
                  height={slot}
                  level={level}
                  mode={mode}
                />
              ))}
          {!home && (mode === 'undo' || mode === 'progress') && (
            <span className='absolute inset-0 z-[4] overflow-hidden rounded-lg'>
              <motion.span
                className={cn(
                  'absolute inset-x-0 h-0.5 -translate-y-1/2',
                  mode === 'undo'
                    ? 'bg-text-strong-950'
                    : 'bg-[var(--toast-ring)]'
                )}
                style={{ top: edge }}
              />
            </span>
          )}
        </motion.div>

        <motion.div
          className='pointer-events-none absolute z-10 size-5'
          animate={hidden}
          transition={quick}
          style={{ insetInlineStart: window_ - 11, bottom: 7 }}
        >
          <AnimatePresence>
            {last.status !== 'loading' && !home && (
              // 16px of colour on a 20px round of the toast's own white:
              // two even pixels all the way round.
              <motion.span
                className={cn(
                  'flex size-5 items-center justify-center rounded-full',
                  last.status !== 'warning' && 'bg-bg-white-0'
                )}
                initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.25 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={
                  calm ? fade : move(0.3, OUT, comesFromPage ? 0.36 : 0.3)
                }
              >
                <StatusBadge status={last.status} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ----------------------------------------------------------- what is heard */

const trim = (s: string) => s.replace(/[.…]+$/, '');

type Said = { status: string; alert: string };

/** New words only. A problem has its own voice, so good news can't drown it. */
function useAnnouncer(messages: ToastMessage[], labels: ToasterLabels): Said {
  const [said, setSaid] = React.useState<Said>({ status: '', alert: '' });
  const old = React.useRef<ToastMessage[]>([]);
  // By card, so one that changes twice in a moment is heard once.
  const queue = React.useRef({
    status: new Map<string, string>(),
    alert: new Map<string, string>(),
  });
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  React.useEffect(
    () => () => {
      clearTimeout(timer.current);
      timer.current = undefined;
    },
    []
  );
  React.useEffect(() => {
    const before = old.current;
    old.current = messages;
    const fresh = messages.filter((now) => {
      const was = before.find((b) => b.id === now.id);
      return (
        !was ||
        was.title !== now.title ||
        (typeof now.text === 'string' && was.text !== now.text) ||
        was.status !== now.status ||
        was.bump !== now.bump ||
        was.leaving !== now.leaving
      );
    });
    if (!fresh.length) return;

    for (const m of fresh) {
      const count = messages.filter((o) => o.card === m.card).length;
      const many = count > 1 && m.many;
      const buttons = m.undo
        ? many
          ? labels.undoAll
          : m.undo.label
        : m.status === 'loading'
          ? undefined
          : m.actions?.map((a) => a.label).join(', ');
      const parts = m.leaving
        ? [m.undone]
        : [
            many ? m.many!(count) : m.title,
            many || typeof m.text !== 'string' ? undefined : m.text,
            buttons ? `${buttons}, ${labels.shortcut}` : undefined,
          ];
      const voice = m.status === 'error' ? 'alert' : 'status';
      queue.current[voice].set(
        m.card,
        `${parts
          .filter((part): part is string => !!part)
          .map(trim)
          .join('. ')}.`
      );
      // Emptied first, or the same words twice would be heard once.
      setSaid((now) => ({ ...now, [voice]: '' }));
    }
    timer.current ??= setTimeout(() => {
      timer.current = undefined;
      const { status, alert } = queue.current;
      const next = {
        status: Array.from(status.values()),
        alert: Array.from(alert.values()),
      };
      status.clear();
      alert.clear();
      setSaid((now) => ({
        status: next.status.join(' ') || now.status,
        alert: next.alert.join(' ') || now.alert,
      }));
    }, 60);
  }, [messages, labels]);
  return said;
}

/* ---------------------------------------------------------------- the pile */

export type ToasterProps = {
  labels?: Partial<ToasterLabels>;
  /**
   * Where the messages stand. `center` is for a page whose own controls live
   * in the corner.
   */
  align?: 'end' | 'center';
  /** Room for what already stands at the bottom, such as a chat bubble. */
  bottom?: number | string;
  /** The distance to the side, in pixels. */
  side?: number;
  /**
   * An element of the page to stand in, for a small panel where every button
   * counts: on its bottom edge, as wide as it is. It is given the height the
   * messages need, so they cover nothing. `align`, `bottom` and `side` are for
   * messages without one.
   */
  slot?: HTMLElement | null;
  className?: string;
  /** The brand colour, when it isn't `primary-base`. */
  brandColor?: string;
};

function useWindowWidth() {
  return React.useSyncExternalStore(
    (notify) => {
      window.addEventListener('resize', notify);
      return () => window.removeEventListener('resize', notify);
    },
    () => document.documentElement.clientWidth,
    () => 1280
  );
}

type Place = { left: number; width: number; bottom: number };

/** Where the slot is in the window. It is followed while messages are up. */
function usePlace(slot: HTMLElement | null | undefined, live: boolean) {
  const [place, setPlace] = React.useState<Place | null>(null);
  React.useLayoutEffect(() => {
    if (!slot || !live) return;
    let frame = 0;
    const read = () => {
      const r = slot.getBoundingClientRect();
      const bottom = document.documentElement.clientHeight - r.bottom;
      setPlace((p) =>
        p && p.left === r.left && p.width === r.width && p.bottom === bottom
          ? p
          : { left: r.left, width: r.width, bottom }
      );
      frame = requestAnimationFrame(read);
    };
    read();
    return () => cancelAnimationFrame(frame);
  }, [slot, live]);
  return slot ? place : null;
}

const length = (value: number | string) =>
  typeof value === 'number' ? `${value}px` : value;

function Pile({
  labels: given,
  align = 'end',
  bottom,
  side,
  slot,
  className,
  brandColor = 'var(--color-primary-base)',
  host,
}: ToasterProps & { host: HTMLElement }) {
  const messages = React.useSyncExternalStore(
    toastStore.subscribe,
    toastStore.get,
    toastStore.getServer
  );
  const calm = !!useReducedMotion();
  const labels = React.useMemo(() => ({ ...LABELS, ...given }), [given]);
  const said = useAnnouncer(messages, labels);

  const root = React.useRef<HTMLElement>(null);
  const cameFrom = React.useRef<HTMLElement | null>(null);
  const pressed = React.useRef(false);
  const [hover, setHover] = React.useState(false);
  const [focus, setFocus] = React.useState(false);
  const [tapped, setTapped] = React.useState(false);
  const [heights, setHeights] = React.useState<Record<string, number>>({});

  const screen = useWindowWidth();
  const place = usePlace(slot, messages.length > 0);
  const narrow = (place?.width ?? screen) < NARROW;
  const gap = side ?? (narrow ? 12 : 20);
  const width = place?.width ?? (narrow ? screen - gap * 2 : WIDTH);
  const config = React.useMemo<Config>(
    () => ({ calm, narrow, width, labels }),
    [calm, narrow, width, labels]
  );

  const { stuck, pile } = arrangeToasts(messages);
  const cards = [...stuck, ...pile];
  const total = cards.length;
  const n = pile.length;
  const open = (hover || focus || tapped) && n > 1;

  // A leftover hover or tap would hold the next message for ever.
  if (total === 0 && hover) setHover(false);
  if (n < 2 && tapped) setTapped(false);

  // The brand can change while the page is open, so it is read per message.
  const [ring, setRing] = React.useState(brandColor);
  React.useEffect(() => {
    if (!total || !root.current) return;
    const probe = document.createElement('span');
    probe.style.color = brandColor;
    probe.style.backgroundColor = 'var(--color-bg-white-0)';
    root.current.append(probe);
    const { color, backgroundColor } = getComputedStyle(probe);
    probe.remove();
    setRing(
      isUsableBrand(color, backgroundColor)
        ? brandColor
        : 'var(--color-text-strong-950)'
    );
  }, [total, brandColor]);

  React.useEffect(() => {
    if (!tapped) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setTapped(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [tapped]);

  const escape = React.useRef<(target: HTMLElement) => boolean>(() => false);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && escape.current(e.target as HTMLElement)) {
        e.stopImmediatePropagation();
        return;
      }
      if (e.key !== 'F8' || !root.current?.querySelector('[data-toast]'))
        return;
      e.preventDefault();
      const up = Array.from(
        root.current.querySelectorAll<HTMLElement>('[data-toast]:not([inert])')
      );
      const newest = [...toastStore.get()]
        .reverse()
        .map((m) => up.find((element) => element.dataset.toast === m.id))
        .find(Boolean);
      newest?.querySelector<HTMLElement>('button')?.focus();
    };
    // On the window and before anyone else: Escape in here closes the message,
    // not the dialog under it, and F8 works in a dialog that keeps every key.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  // A press or a focus in here is not "outside" to a dialog under it: the
  // dialog neither closes nor takes the focus back.
  React.useEffect(() => {
    const keep = (e: Event) => e.stopPropagation();
    host.addEventListener('pointerdown', keep);
    host.addEventListener('focusin', keep);
    // The dialog also hears its own element lose the focus.
    const leave = (e: FocusEvent) => {
      if (host.contains(e.relatedTarget as Node | null))
        e.stopImmediatePropagation();
    };
    document.addEventListener('focusout', leave);
    return () => {
      document.removeEventListener('focusout', leave);
      host.removeEventListener('pointerdown', keep);
      host.removeEventListener('focusin', keep);
    };
  }, [host]);

  // After Undo by keyboard the button goes without a blur event, so the real
  // focus is read here.
  const isHeld = React.useCallback(
    () =>
      hover ||
      tapped ||
      pressed.current ||
      !!root.current?.querySelector(':focus-visible'),
    [hover, tapped]
  );

  /** Held down anywhere on a card, until it is let go of anywhere at all. */
  const press = () => {
    pressed.current = true;
    const letGo = () => {
      pressed.current = false;
      window.removeEventListener('pointerup', letGo);
      window.removeEventListener('pointercancel', letGo);
    };
    window.addEventListener('pointerup', letGo);
    window.addEventListener('pointercancel', letGo);
  };

  const leave = (card: ToastPile) => {
    pressed.current = false;
    toast.close(card.list.map((m) => m.id));
  };

  React.useEffect(() => {
    escape.current = (target) => {
      if (!root.current?.contains(target)) return false;
      const id =
        target.closest<HTMLElement>('[data-toast]')?.dataset.toast ?? '';
      const mine = cards.find((c) => c.list.some((m) => m.id === id));
      if (mine) leave(mine);
      return !!mine;
    };
  });

  // The keyboard never ends up nowhere, and no blur event tells when it would.
  const focused = React.useRef<HTMLElement | null>(null);
  React.useLayoutEffect(() => {
    const mine = focused.current;
    if (!mine) return;
    const isUp = (id?: string) =>
      cards.some((c) => c.list.some((m) => m.id === id));
    if (isUp(mine.dataset.toast)) {
      // A button that goes once it is pressed, such as Undo, leaves it to the
      // close button beside it.
      if (document.activeElement === document.body)
        mine
          .querySelector<HTMLElement>('[data-toast-close]')
          ?.focus({ preventScroll: true });
      return;
    }
    // The message went: on to the next one, or back to where it came from.
    focused.current = null;
    const next = Array.from(
      root.current?.querySelectorAll<HTMLElement>('[data-toast]') ?? []
    )
      .find((e) => e !== mine && isUp(e.dataset.toast))
      ?.querySelector<HTMLElement>('[data-toast-close]');
    const target = next ?? cameFrom.current;
    requestAnimationFrame(() => {
      // Unless the button that was pressed has put it somewhere itself.
      const now = document.activeElement;
      if (now === document.body || root.current?.contains(now))
        target?.focus({ preventScroll: true });
      if (!next) setFocus(false);
    });
  });

  const heightOf = (card: ToastPile) => heights[card.key] ?? 0;
  const frontHeight = n ? heightOf(pile[n - 1]!) : 0;
  const liftOf = (depth: number) => {
    if (!open) return -GAP * depth;
    let y = 0;
    for (let d = 0; d < depth; d++) y += heightOf(pile[n - 1 - d]!) + GAP;
    return -y;
  };
  const rest = n ? frontHeight + GAP * n : 0;
  let top = open
    ? pile.reduce((sum, card) => sum + heightOf(card) + GAP, 0)
    : rest;
  const above = new Map<string, number>();
  for (const card of [...stuck].reverse()) {
    above.set(card.key, -top);
    top += heightOf(card) + GAP;
  }

  // The room in the page is for the closed pile: one that opens under the
  // pointer lies over the page, or the page would move under that pointer.
  const room = Math.max(
    0,
    rest + stuck.reduce((sum, card) => sum + heightOf(card) + GAP, 0) - GAP
  );
  React.useLayoutEffect(() => {
    if (!slot) return;
    slot.style.setProperty('height', `${room}px`);
    return () => {
      slot.style.removeProperty('height');
    };
  }, [slot, room]);

  // One short line on its own is as wide as its words. That is settled when it
  // arrives: a card that changed its width later would jump.
  const [hugging, setHugging] = React.useState<Record<string, boolean>>({});
  const unsettled = cards.filter((card) => !(card.key in hugging));
  const crowded = total > 1 && cards.some((card) => hugging[card.key]);
  if (unsettled.length || crowded) {
    const next: Record<string, boolean> = {};
    for (const card of cards) {
      const m = card.list[0]!;
      next[card.key] =
        total === 1 &&
        (hugging[card.key] ??
          ((!m.lead || m.lead.kind === 'scene') &&
            !m.text &&
            !m.actions?.length &&
            !m.undo &&
            m.title.length < 44));
    }
    setHugging(next);
  }

  const card = (c: ToastPile, y: number, depth: number) => (
    <Card
      key={c.key}
      list={c.list}
      y={y}
      depth={depth}
      open={open || depth < 0}
      frontHeight={frontHeight}
      hug={!place && !narrow && !!hugging[c.key]}
      center={align === 'center'}
      isHeld={isHeld}
      onHeight={(height) =>
        setHeights((all) =>
          all[c.key] === height ? all : { ...all, [c.key]: height }
        )
      }
      onClose={() => leave(c)}
      onHome={() => leave(c)}
      onPress={press}
    />
  );

  return (
    <Context.Provider value={config}>
      <section
        ref={root}
        aria-label={labels.region}
        // Says nothing itself. A dialog hides the rest of the page from screen
        // readers but spares what has this.
        aria-live='off'
        className={cn(
          'fixed z-[99999]',
          align === 'center' && !place && 'left-1/2 -translate-x-1/2',
          className
        )}
        style={
          {
            width,
            left: place?.left,
            insetInlineEnd: align === 'end' && !place ? gap : undefined,
            bottom:
              place?.bottom ??
              `calc(${length(bottom ?? (narrow ? 12 : 20))} + env(safe-area-inset-bottom, 0px))`,
            '--toast-ring': ring,
          } as React.CSSProperties
        }
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(false)}
        onFocus={(e) => {
          const from = e.relatedTarget as HTMLElement | null;
          const entered = !focused.current && !e.currentTarget.contains(from);
          focused.current = null;
          if (!e.target.matches(':focus-visible')) return;
          focused.current = e.target.closest<HTMLElement>('[data-toast]');
          if (entered) cameFrom.current = from;
          setFocus(true);
        }}
        onBlur={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
          focused.current = null;
          setFocus(false);
        }}
      >
        {/* Keeps the gaps between open messages from letting go of the pointer. */}
        {open && (
          <span
            className='pointer-events-auto absolute inset-x-0 bottom-0'
            style={{ height: top }}
          />
        )}
        {n > 1 && !open && (
          <button
            type='button'
            tabIndex={-1}
            aria-label={labels.more(n - 1)}
            onClick={() => setTapped(true)}
            className='focus-visible:shadow-button-important-focus pointer-events-auto absolute inset-x-0 z-30 h-7 rounded-lg outline-none'
            style={{ bottom: frontHeight - 4 }}
          />
        )}
        <AnimatePresence>
          {stuck.map((c) => card(c, above.get(c.key)!, -1))}
          {pile.map((c, i) => card(c, liftOf(n - 1 - i), n - 1 - i))}
        </AnimatePresence>
      </section>
      <div role='status' aria-live='polite' className='sr-only'>
        {said.status}
      </div>
      <div role='alert' aria-live='assertive' className='sr-only'>
        {said.alert}
      </div>
    </Context.Provider>
  );
}

// The messages are shown once, by the Toaster that came last. So a page can
// put its own in the middle while the app's one stands in the corner.
let toasters: HTMLElement[] = [];
const toasterListeners = new Set<() => void>();
const setToasters = (next: HTMLElement[]) => {
  toasters = next;
  toasterListeners.forEach((listener) => listener());
};

/**
 * Shows the messages of `toast()`. Put one in the app, near the root. It lives
 * in its own element at the end of the page, above dialogs.
 */
function Toaster(props: ToasterProps) {
  const [host, setHost] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => {
    const element = document.createElement('div');
    element.dataset.happlyToaster = '';
    // A modal dialog takes clicks from the whole page except its own.
    element.style.pointerEvents = 'none';
    document.body.append(element);
    setHost(element);
    setToasters([...toasters, element]);
    return () => {
      setToasters(toasters.filter((other) => other !== element));
      element.remove();
    };
  }, []);
  const isLast = React.useSyncExternalStore(
    (notify) => {
      toasterListeners.add(notify);
      return () => void toasterListeners.delete(notify);
    },
    () => !!host && toasters[toasters.length - 1] === host,
    () => false
  );
  return host && isLast
    ? createPortal(<Pile {...props} host={host} />, host)
    : null;
}

export type OfflineLabels = {
  offlineTitle: string;
  offlineText: string;
  onlineTitle: string;
  onlineText: string;
};

/** Says when the connection goes, and when it is back. */
export function useOfflineToast(labels: OfflineLabels) {
  const words = React.useRef(labels);
  React.useEffect(() => {
    words.current = labels;
  });
  React.useEffect(() => {
    const id = 'happly-offline';
    let away = false;
    const goOffline = () => {
      away = true;
      toast({
        id,
        status: 'warning',
        keep: true,
        title: words.current.offlineTitle,
        text: words.current.offlineText,
        lead: { kind: 'scene', name: 'offline' },
      });
    };
    const goOnline = () => {
      if (!away) return;
      away = false;
      toast({
        id,
        status: 'success',
        title: words.current.onlineTitle,
        text: words.current.onlineText,
        lead: { kind: 'scene', name: 'online' },
      });
    };
    if (!navigator.onLine) goOffline();
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
      // Nobody would be left to say that it is back.
      if (away) toast.close(id);
    };
  }, []);
}

export { Toaster, toast };
export type {
  ToastAction,
  ToastLead,
  ToastOptions,
  ToastPromiseOptions,
  ToastStatus,
  ToastUndo,
} from '@/lib/toast-store';
export type { ToastSceneName } from '@/lib/toast-scenes';
