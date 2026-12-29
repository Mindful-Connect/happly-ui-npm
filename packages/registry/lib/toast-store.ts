import type { ReactNode } from 'react';

import type { ToastSceneName } from '@/lib/toast-scenes';

export type ToastStatus =
  | 'success'
  | 'information'
  | 'warning'
  | 'error'
  | 'loading';

/** What the message is about: its own picture, or a drawing of what changed. */
export type ToastLead =
  | {
      kind: 'scene';
      name: ToastSceneName;
      /** The other way: a `switch` goes off, a page leaves the `bin`. */
      reverse?: boolean;
      /** For `language`: the old and the new one, such as `['EN', 'FR']`. */
      letters?: [string, string];
    }
  | { kind: 'picture' | 'logo'; src?: string | null }
  | { kind: 'person'; name: string; src?: string | null }
  | { kind: 'file'; name: string };

export type ToastAction = {
  label: string;
  /** The toast closes after this, unless it was updated in the meantime. */
  onClick: () => void;
};

export type ToastUndo = {
  label: string;
  /** Takes it back. The toast waits for the promise. */
  onUndo: () => unknown;
  /** Said when the thing is back but not in view, such as "Back in drafts". */
  doneTitle: string;
  /** The same for several at once. */
  doneTitleMany?: (count: number) => string;
  /** Said when it could not be taken back. */
  failedTitle?: string;
  /** The label of the button that tries once more. */
  retryLabel?: string;
  /**
   * Where the thing is once it is back. If that is in view, the picture flies
   * there and the toast closes: watching it go home is the answer.
   */
  home?: () => Element | null | undefined;
};

export type ToastOptions = {
  /** The same id updates the message that is up instead of adding one. */
  id?: string;
  title: string;
  /** The name of the thing, or one line of help. */
  text?: ReactNode;
  status?: ToastStatus;
  lead?: ToastLead;
  /** Where the thing is on the page. Its picture flies out of there. */
  from?: Element | null;
  /** The main one first. Two at most. */
  actions?: ToastAction[];
  undo?: ToastUndo;
  /** 0 to 1, for work whose progress is known. */
  progress?: number;
  /** Undoable messages of one group become one, and `many` is its title. */
  group?: string;
  many?: (count: number) => string;
  /** Stays until it is closed. Problems and running work always do. */
  keep?: boolean;
  /** Milliseconds on screen, when the length of the text is no guide. */
  duration?: number;
  /** When it goes, for whatever reason. */
  onClose?: () => void;
};

/** left, top, width, height in the window */
export type ToastRect = [number, number, number, number];

export type ToastMessage = Omit<ToastOptions, 'id' | 'status' | 'from'> & {
  id: string;
  status: ToastStatus;
  fromRect?: ToastRect;
  homeRect?: ToastRect;
  /** Counts how often the same message came. */
  bump: number;
  /** The card it is on. Undoable messages of one group share one. */
  card: string;
  /** Its undo has begun. */
  undoing?: boolean;
  /** The picture is on its way back to where it came from. */
  leaving?: 'home';
  /** What is true once it is back, for those who can't see it fly. */
  undone?: string;
};

export type ToastPile = { key: string; list: ToastMessage[] };

const MAX_CARDS = 3;
/** The drawing of a message that names nothing to show. */
export const DEFAULT_LEAD: Record<ToastStatus, ToastLead> = {
  success: { kind: 'scene', name: 'save' },
  information: { kind: 'scene', name: 'note' },
  warning: { kind: 'scene', name: 'stuck' },
  error: { kind: 'scene', name: 'stuck' },
  loading: { kind: 'scene', name: 'save' },
};

/** The part of an element that is in view, or nothing under a third of it. */
export function visibleRect(
  element: Element | null | undefined
): ToastRect | undefined {
  if (!element?.isConnected) return undefined;
  const r = element.getBoundingClientRect();
  let [left, top] = [Math.max(r.left, 0), Math.max(r.top, 0)];
  let right = Math.min(r.right, window.innerWidth);
  let bottom = Math.min(r.bottom, window.innerHeight);
  // Scrolled out of a list or a row of cards is out of view as well.
  for (
    let box = element.parentElement;
    box && box !== document.body;
    box = box.parentElement
  ) {
    const { overflowX, overflowY } = getComputedStyle(box);
    const clips = (overflow: string) => !!overflow && overflow !== 'visible';
    if (!clips(overflowX) && !clips(overflowY)) continue;
    const b = box.getBoundingClientRect();
    if (clips(overflowX))
      [left, right] = [Math.max(left, b.left), Math.min(right, b.right)];
    if (clips(overflowY))
      [top, bottom] = [Math.max(top, b.top), Math.min(bottom, b.bottom)];
  }
  const [x, y, w, h] = [left, top, right - left, bottom - top];
  return w > 0 && h > 0 && w * h > (r.width * r.height) / 3
    ? [x, y, w, h]
    : undefined;
}

/** A message that waits for the person, not for the clock. */
export const waitsForClose = (m: ToastMessage) =>
  m.status === 'error' || !!m.keep;

/**
 * How long it stays, in milliseconds, or null for "until it is closed". Good
 * news stays long enough to be read, a way back and a warning ten seconds.
 */
export function stayFor(m: ToastMessage): number | null {
  if (waitsForClose(m) || m.status === 'loading' || m.leaving) return null;
  if (m.duration !== undefined) return m.duration;
  if (m.undo || m.status === 'warning') return 10000;
  const length =
    m.title.length + (typeof m.text === 'string' ? m.text.length : 0);
  return Math.min(10000, 5000 + Math.max(0, length - 50) * 50);
}

export function groupToasts(messages: ToastMessage[]): ToastPile[] {
  const cards: ToastPile[] = [];
  for (const m of messages) {
    const same = cards.find((c) => c.key === m.card);
    if (same) same.list.push(m);
    else cards.push({ key: m.card, list: [m] });
  }
  return cards;
}

const lastOf = (c: ToastPile) => c.list[c.list.length - 1]!;

/**
 * What is on screen. A problem never hides behind good news: it stays in full
 * above the pile. Three cards at most, and good news gives way first.
 */
export function arrangeToasts(messages: ToastMessage[]) {
  const cards = groupToasts(messages);
  const stuck = cards.filter((c) => waitsForClose(lastOf(c))).slice(-2);
  const pile = cards
    .filter((c) => !waitsForClose(lastOf(c)))
    .slice(-(MAX_CARDS - stuck.length));
  return { stuck, pile };
}

/* ---------------------------------------------------------------- the store */

let messages: ToastMessage[] = [];
let count = 0;
const listeners = new Set<() => void>();
const NONE: ToastMessage[] = [];

function set(next: ToastMessage[]) {
  if (next === messages) return;
  const gone = messages.filter((m) => !next.some((n) => n.id === m.id));
  messages = next;
  listeners.forEach((listener) => listener());
  gone.forEach((m) => m.onClose?.());
}

export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  get: () => messages,
  getServer: () => NONE,
};

const find = (id: string) => messages.find((m) => m.id === id);
/** The messages that have a place, now or once a card before them closes. */
function withRoom(next: ToastMessage[]) {
  // Good news that no longer fits goes for good. Hidden, it would come back
  // up after the newer ones have left. Running work is only covered.
  const { stuck, pile } = arrangeToasts(next);
  const shown = new Set([...stuck, ...pile].flatMap((c) => c.list));
  return next.filter(
    (m) => shown.has(m) || waitsForClose(m) || m.status === 'loading'
  );
}
/** The card with something new on it comes to the front of the pile. */
const toFront = (list: ToastMessage[], card: string) => [
  ...list.filter((m) => m.card !== card),
  ...list.filter((m) => m.card === card),
];
/** The same words about the same thing are the same message. */
const isSame = (m: ToastMessage, o: ToastOptions, status: ToastStatus) =>
  !m.leaving &&
  !m.undo &&
  m.status === status &&
  m.title === o.title &&
  m.text === o.text;

function add(options: ToastOptions): string {
  const { from, status = 'success', id: wanted, ...rest } = options;
  // Two pieces of work are two messages, also when both say "Uploading…".
  const same = wanted
    ? find(wanted)
    : options.undo || status === 'loading'
      ? undefined
      : messages.find((m) => isSame(m, options, status));
  const id = same?.id ?? wanted ?? `toast-${++count}`;
  // It joins the card of its group, unless that one is being undone already.
  const group =
    options.undo && options.group
      ? messages.find(
          (m) => m.undo && m.group === options.group && !m.undoing && !m.leaving
        )
      : undefined;
  const message: ToastMessage = {
    ...rest,
    id,
    card: same?.card ?? group?.card ?? `card-${++count}`,
    status,
    fromRect: same ? undefined : visibleRect(from),
    bump: same ? same.bump + (isSame(same, options, status) ? 1 : 0) : 0,
  };
  const next = same
    ? messages.map((m) => (m === same ? message : m))
    : [...messages, message];
  set(withRoom(toFront(next, message.card)));
  return id;
}

function update(id: string, patch: Partial<Omit<ToastOptions, 'id' | 'from'>>) {
  const old = find(id);
  if (!old) return;
  const status = patch.status ?? old.status;
  const next: ToastMessage = { ...old, ...patch, status, undoing: undefined };
  // What only made sense for the old state doesn't outlive it.
  if (status !== old.status) {
    if (!('progress' in patch)) next.progress = undefined;
    if (!('actions' in patch)) next.actions = undefined;
    if (!('undo' in patch)) next.undo = undefined;
    if (!('keep' in patch)) next.keep = undefined;
    if (!('duration' in patch)) next.duration = undefined;
  }
  const list = messages.map((m) => (m === old ? next : m));
  if (status === old.status) return set(list);
  // Work that was covered comes to the front to say how it ended.
  const { stuck, pile } = arrangeToasts(messages);
  const seen = [...stuck, ...pile].some((c) => c.key === old.card);
  set(withRoom(seen ? list : toFront(list, old.card)));
}

function close(id?: string | string[]) {
  if (id === undefined) return set(messages.length ? [] : messages);
  const ids = Array.isArray(id) ? id : [id];
  if (!messages.some((m) => ids.includes(m.id))) return;
  set(messages.filter((m) => !ids.includes(m.id)));
}

/** Runs a button of a toast. It closes, unless the message moved on. */
export function runToastAction(id: string, action: ToastAction) {
  const before = find(id);
  if (before?.undoing) return;
  action.onClick();
  if (before && find(id) === before) close(id);
}

const nextFrame = () =>
  new Promise<void>((done) => {
    if (typeof requestAnimationFrame === 'undefined') done();
    else requestAnimationFrame(() => requestAnimationFrame(() => done()));
  });

/** Undo, for one message or for every one of a card. */
export async function undoToasts(list: ToastMessage[]) {
  // A second press must not undo twice.
  const todo = list.filter((m) => {
    const now = find(m.id);
    return !!now?.undo && !now.undoing && !now.leaving;
  });
  const last = todo[todo.length - 1];
  if (last) await undoOn(last.id, todo);
}

/** Undoes `list` and tells about it in the message with this id. */
async function undoOn(id: string, list: ToastMessage[]) {
  const ids = [...list.map((m) => m.id), id];
  const patchAll = (change: (m: ToastMessage) => Partial<ToastMessage>) =>
    set(messages.map((m) => (ids.includes(m.id) ? { ...m, ...change(m) } : m)));

  patchAll(() => ({ undoing: true }));
  // The newest first: each one takes back what was done after the others.
  const newestFirst = list.slice().reverse();
  const settled = Promise.allSettled(
    newestFirst.map(async (m) => {
      await m.undo?.onUndo();
    })
  );
  // The card shows work only when there is a wait.
  const quick = await Promise.race([
    settled.then(() => true),
    new Promise<boolean>((done) => setTimeout(() => done(false), 60)),
  ]);
  if (!quick) patchAll(() => ({ status: 'loading' }));
  const outcome = await settled;
  const failed = newestFirst
    .filter((_, i) => outcome[i]!.status === 'rejected')
    .reverse();
  // One may have closed its own message on the way. Another then speaks for
  // those that are left.
  const left = list.filter((m) => find(m.id));
  if (!find(id) && left.length) {
    id = left[left.length - 1]!.id;
    if (!failed.length) list = left;
  }
  const last = list[list.length - 1]!;
  const undo = last.undo!;

  if (failed.length) {
    close(ids.filter((other) => other !== id));
    const about = failed[failed.length - 1]!;
    const words = {
      status: 'error' as const,
      title: undo.failedTitle ?? about.title,
      text: failed.length > 1 ? undefined : about.text,
      lead: about.lead,
      actions: undo.retryLabel
        ? [
            {
              label: undo.retryLabel,
              onClick: () => void undoOn(id, failed),
            },
          ]
        : undefined,
    };
    // Closed while it was on its way? A problem is still worth a message.
    if (find(id)) {
      update(id, { ...words, undo: undefined, group: undefined });
      // A second failure in a row must not look like a dead button.
      patchAll((m) => ({ bump: m.bump + 1 }));
    } else add({ ...words, id });
    return;
  }

  // The page needs a moment to put the thing back before it can be found.
  await nextFrame();
  if (!find(id)) return;
  const done =
    list.length > 1 && undo.doneTitleMany
      ? undo.doneTitleMany(list.length)
      : undo.doneTitle;
  const homes = list.map((m) => visibleRect(m.undo?.home?.()));
  if (homes.every(Boolean)) {
    return patchAll((m) => ({
      status: 'success',
      actions: undefined,
      leaving: 'home',
      undone: done,
      homeRect:
        homes[list.findIndex((one) => one.id === m.id)] ??
        homes[homes.length - 1],
    }));
  }
  close(ids.filter((other) => other !== id));
  update(id, {
    status: 'success',
    undo: undefined,
    group: undefined,
    actions: undefined,
    keep: undefined,
    duration: undefined,
    title: done,
    text: list.length > 1 ? undefined : last.text,
    lead: last.lead,
  });
}

type Settled<T> = Omit<ToastOptions, 'id' | 'status' | 'from'> | null | T;

export type ToastPromiseOptions<T> = {
  id?: string;
  from?: Element | null;
  loading: Omit<ToastOptions, 'id' | 'status' | 'from'>;
  success: Settled<(value: T) => Settled<never>>;
  error: Settled<(reason: unknown) => Settled<never>>;
  /** The label of the button that runs it again after a problem. */
  retry?: string;
  /** Work that ends sooner never says it started. Milliseconds. */
  after?: number;
};

/**
 * One message for a piece of work, from its start to its end. Quick work shows
 * only how it ended. Resolves to the value, or to undefined after a problem.
 */
async function promise<T>(
  run: () => Promise<T>,
  options: ToastPromiseOptions<T>
): Promise<T | undefined> {
  const { loading, success, error, retry, after = 400 } = options;
  const id = options.id ?? `toast-${++count}`;
  const start = () =>
    add({ ...loading, id, from: options.from, status: 'loading' });
  const say = (status: ToastStatus, words: Omit<ToastOptions, 'id'> | null) => {
    if (!words) return close(id);
    const up = find(id);
    if (up)
      update(id, {
        text: undefined,
        ...words,
        lead: words.lead ?? up.lead,
        status,
      });
    else
      add({
        ...words,
        lead: words.lead ?? loading.lead,
        id,
        from: options.from,
        status,
      });
  };
  const again = !!find(id);
  if (again) start();
  const timer = again ? undefined : setTimeout(start, after);
  let value: T;
  try {
    value = await run();
  } catch (reason) {
    clearTimeout(timer);
    let words: Settled<never>;
    try {
      words = typeof error === 'function' ? error(reason) : error;
    } catch (mistake) {
      close(id);
      throw mistake;
    }
    say(
      'error',
      words && retry && !words.actions
        ? {
            ...words,
            actions: [
              {
                label: retry,
                onClick: () => void promise(run, { ...options, id }),
              },
            ],
          }
        : words
    );
    return undefined;
  }
  clearTimeout(timer);
  // Outside the try: words that throw must not make done work look failed.
  try {
    say('success', typeof success === 'function' ? success(value) : success);
  } catch (mistake) {
    close(id);
    throw mistake;
  }
  return value;
}

const as =
  (status: ToastStatus) =>
  (title: string, options?: Omit<ToastOptions, 'title' | 'status'>) =>
    add({ ...options, title, status });

export const toast = Object.assign(add, {
  success: as('success'),
  information: as('information'),
  warning: as('warning'),
  error: as('error'),
  loading: as('loading'),
  update,
  /** One, several, or all of them. */
  close,
  promise,
});
