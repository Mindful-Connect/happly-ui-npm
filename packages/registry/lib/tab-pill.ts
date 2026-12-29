// The dark pill of a tab row slides to the tab that was pressed, in one piece.
// It leaves on the press itself: the page behind it may take a moment to
// answer, and a pill that waits for it feels late.

/** How fast the side in front, the side behind and the line answer. */
const FRONT = 32;
const BEHIND = 23;
const LINE = 28;
/** In pixels: closer than this, and nearly still, it has arrived. */
const NEAR = 0.4;
/** How much flatter it gets on each side at full speed, in pixels. */
const FLATTER = 2.5;
const FULL_SPEED = 900;
/** After this long without the page's answer it goes back. */
const NO_ANSWER = 4000;
/** The tab under the pill has its own colours back by then (150ms). */
const LANDED = 200;
/** A row drawn again within this time carries on where the last one was. */
const REMEMBER = 4000;

const SELECTED = '[aria-selected="true"]';
const DIALOG = '[role="dialog"], [role="alertdialog"]';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export type Spring = { at: number; speed: number; to: number; pull: number };

/** One step of a spring that lands without a bounce. `dt` is in seconds. */
export function step(s: Spring, dt: number): Spring {
  const away = s.at - s.to;
  const c = s.speed + s.pull * away;
  const e = Math.exp(-s.pull * dt);
  const at = s.to + (away + c * dt) * e;
  const speed = (s.speed - s.pull * c * dt) * e;
  const there = Math.abs(at - s.to) < NEAR && Math.abs(speed) < NEAR * 40;
  return there ? { ...s, at: s.to, speed: 0 } : { ...s, at, speed };
}

const resting = (s: Spring) => s.at === s.to && s.speed === 0;
const still = (at: number): Spring => ({ at, speed: 0, to: at, pull: LINE });

type Pill = { left: Spring; right: Spring; top: Spring };

// Some tabs open another page, which draws the row again. Each row's last
// pill is kept by its labels, without the counts in them.
const lastPill = new Map<string, { pill: Pill; when: number }>();

/**
 * Moves the pill of one row. `cover` is the row drawn once more with every tab
 * selected, on one sheet of the pill's colour; this clips it to the pill. It
 * only shows on the way: at rest the selected tab itself does.
 */
export function tabPill(row: HTMLElement, cover: HTMLElement) {
  const tabs = Array.from(
    row.querySelectorAll<HTMLElement>(':scope > [role="tab"]')
  );
  const name = tabs.map((t) => t.textContent?.replace(/\d/g, '')).join('|');
  const chosen = () => tabs.findIndex((tab) => tab.matches(SELECTED));

  let current = -1;
  let pill: Pill | null = null;
  let frame = 0;
  let last = 0;
  let noAnswer = 0;
  let hiding = 0;
  let shown = false;
  /** Where the cover starts in the row: not at 0 when a right-to-left row
   *  scrolls. */
  let from = 0;

  const draw = () => {
    if (!pill || !shown) return;
    const { left, right, top } = pill;
    const speed = Math.max(Math.abs(left.speed), Math.abs(right.speed));
    const thin = Math.min(speed / FULL_SPEED, 1) * FLATTER;
    const bottom = cover.offsetHeight - top.at - tabs[current].offsetHeight;
    cover.style.clipPath = `inset(${top.at + thin}px ${
      cover.offsetWidth - (right.at - from)
    }px ${bottom + thin}px ${left.at - from}px round 999px)`;
  };

  const goBack = () => go(chosen());
  /** The page asked something first, such as what to do with changes. */
  const asked = (event: FocusEvent) => {
    const dialog = (event.target as Element).closest?.(DIALOG);
    if (dialog && !dialog.contains(row)) goBack();
  };
  const stopWaiting = () => {
    clearTimeout(noAnswer);
    document.removeEventListener('focusin', asked);
  };
  const wait = () => {
    stopWaiting();
    if (chosen() === current) return;
    noAnswer = window.setTimeout(goBack, NO_ANSWER);
    document.addEventListener('focusin', asked);
  };
  /** Until the pill has landed on the chosen tab, all tabs look at rest. */
  const settled = () => {
    if (frame || chosen() !== current) return;
    delete row.dataset.travel;
    clearTimeout(hiding);
    if (shown) hiding = window.setTimeout(hide, LANDED);
  };
  const hide = () => {
    shown = false;
    cover.style.opacity = '0';
    // Its width would keep the row that wide.
    cover.style.width = '';
  };
  const show = () => {
    clearTimeout(hiding);
    shown = true;
    cover.style.opacity = '1';
  };

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.032);
    last = now;
    pill = {
      left: step(pill!.left, dt),
      right: step(pill!.right, dt),
      top: step(pill!.top, dt),
    };
    draw();
    frame = Object.values(pill).every(resting)
      ? 0
      : requestAnimationFrame(tick);
    settled();
  };

  /** Sends the pill to the current tab, or puts it there. */
  const place = (moving: boolean) => {
    const tab = tabs[current];
    if (!tab) return;
    if (shown) {
      // Without its own last width, which would keep the row that wide.
      cover.style.width = '';
      cover.style.width = `${row.scrollWidth}px`;
      from = cover.offsetLeft;
    }
    const left = tab.offsetLeft;
    const right = left + tab.offsetWidth;
    const top = tab.offsetTop;
    if (!pill || !moving || prefersReducedMotion()) {
      cancelAnimationFrame(frame);
      frame = 0;
      pill = { left: still(left), right: still(right), top: still(top) };
    } else {
      const onward = left > pill.left.at;
      pill = {
        left: { ...pill.left, to: left, pull: onward ? BEHIND : FRONT },
        right: { ...pill.right, to: right, pull: onward ? FRONT : BEHIND },
        top: { ...pill.top, to: top },
      };
      if (!frame && !Object.values(pill).every(resting)) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    draw();
  };

  function go(index: number) {
    if (index < 0) return;
    if (index !== current) {
      current = index;
      row.dataset.travel = '';
      show();
      place(true);
    }
    wait();
    settled();
  }

  const press = (event: MouseEvent) => {
    const tab = (event.target as Element).closest<HTMLElement>('[role="tab"]');
    if (tab && tab.getAttribute('aria-disabled') !== 'true') {
      go(tabs.indexOf(tab));
    }
  };

  const kept = lastPill.get(name);
  if (kept && performance.now() - kept.when < REMEMBER) pill = kept.pill;
  current = chosen();
  place(true);
  if (frame) {
    row.dataset.travel = '';
    show();
    place(true);
  }
  row.addEventListener('click', press, true);
  // A tab's own width changes with its label, as a count in it goes up.
  const sizes = new ResizeObserver(() => place(frame !== 0));
  [row, ...tabs].forEach((el) => sizes.observe(el));

  return {
    /** The page has changed tabs. */
    follow: () => go(chosen()),
    stop() {
      if (pill) lastPill.set(name, { pill, when: performance.now() });
      cancelAnimationFrame(frame);
      stopWaiting();
      clearTimeout(hiding);
      hide();
      sizes.disconnect();
      row.removeEventListener('click', press, true);
      delete row.dataset.travel;
    },
  };
}
