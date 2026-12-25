/*
 * H Buddy, the Happly assistant character.
 * Copyright (c) Happly. All rights reserved.
 *
 * H is part of the Happly brand and is for Happly products only. This file is
 * NOT covered by this repository's MIT licence: no permission is given to
 * copy, change or use the character or this code anywhere else.
 */

// H's drawing, as markup: the glass orb and the two eyes. Plain strings, so the
// React component (also on the server) and a script with no framework draw the
// same H. It carries its own styles and needs no stylesheet.
//
// Everything h-buddy-engine moves is marked with data-h-part.

/** The size H is drawn at; `size` scales everything from here. */
export const H_BUDDY_BASE = 56;
/** The white medallion is this much wider than H itself. */
const MEDALLION_RATIO = 72 / 56;

/** One eye, open, in the 56 × 56 face. */
export const EYE_W = 5.8;
export const EYE_H = 9.6;
/** What is left of its height when H sleeps. */
const CLOSED_H = 1.5;
/** Half-height of the lid shapes: big and flat, so lid edges read as soft curves. */
export const LID_RY = 6;

export type HBuddyMarkupOptions = {
  /** Unique on the page: H's gradients and masks are referenced by id. */
  uid: string;
  /** H's diameter in px. */
  size: number;
  /** Put H on its white medallion (adds 2/7 to the diameter). */
  medallion: boolean;
};

/** The box H needs in px: its own diameter, or the medallion's. */
export const hBuddyBox = (size: number, medallion: boolean) =>
  medallion ? size * MEDALLION_RATIO : size;

const AURORA = [
  { fill: '#20D4FF', x: 0, y: 0 }, // cyan
  { fill: '#FFE040', x: -21, y: 60.6667 }, // yellow
  { fill: '#FF1A0A', x: -70, y: 49 }, // red
  { fill: '#536FFF', x: -56, y: 9.33333 }, // blue
];

const blurFilter = (
  id: string,
  box: [x: number, y: number, width: number, height: number],
  blur: number
) =>
  `<filter id="${id}" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
    <feFlood flood-opacity="0" result="bg"/>
    <feBlend mode="normal" in="SourceGraphic" in2="bg" result="shape"/>
    <feGaussianBlur stdDeviation="${blur}"/>
  </filter>`;

/** Four soft colour spots, one blurred circle each. */
const auroraSpots = (id: string, cx: number, cy: number) =>
  AURORA.map((spot, i) => {
    const x = +(cx + spot.x).toFixed(4);
    const y = +(cy + spot.y).toFixed(4);
    return `<g filter="url(#${id}-f${i})"><circle cx="${x}" cy="${y}" r="35.8793" transform="rotate(32.262 ${x} ${y})" fill="${spot.fill}"/></g>`;
  }).join('');

const auroraFilters = (id: string, side: number, blur: number) =>
  AURORA.map((spot, i) =>
    blurFilter(`${id}-f${i}`, [70 + spot.x, spot.y, side, side], blur)
  ).join('');

/** The glass orb: colour, highlights and a soft inner edge. */
const orb = (
  uid: string,
  size: number
) => `<svg data-h-part="orb" width="${size}" height="${size}" viewBox="0 0 112 112" fill="none" color-interpolation="sRGB" style="display:block;isolation:isolate">
  <defs>
    <clipPath id="${uid}-clip"><circle cx="56" cy="56" r="56"/></clipPath>
    ${auroraFilters(`${uid}-a`, 193.101, 30.3333)}
    ${auroraFilters(`${uid}-b`, 183.768, 28)}
    ${blurFilter(`${uid}-top`, [0, 0, 141.167, 91], 12.8333)}
    <linearGradient id="${uid}-top-lg" x1="51.3333" y1="42" x2="82.2725" y2="97.2401" gradientUnits="userSpaceOnUse">
      <stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
    </linearGradient>
    ${blurFilter(`${uid}-bottom`, [0, 0, 108.5, 72.3515], 12.8333)}
    <linearGradient id="${uid}-bottom-lg" x1="49.0003" y1="35.0006" x2="54.2499" y2="46.6849" gradientUnits="userSpaceOnUse">
      <stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/>
    </linearGradient>
    <filter id="${uid}-edge" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feFlood flood-color="black" flood-opacity="1"/>
      <feComposite in2="SourceGraphic" operator="in"/>
      <feGaussianBlur stdDeviation="7"/>
      <feOffset dy="-1"/>
      <feComposite in2="SourceGraphic" operator="out" result="shadow"/>
      <feFlood flood-color="black" flood-opacity="0.28"/>
      <feComposite in2="shadow" operator="in"/>
    </filter>
  </defs>
  <g clip-path="url(#${uid}-clip)">
    <circle cx="56" cy="56" r="56" fill="white"/>
    <g data-h-part="aurora-a">
      <g opacity="0.999" transform="translate(-68, -77.4)">${auroraSpots(`${uid}-a`, 166.551, 96.5506)}</g>
    </g>
    <g data-h-part="aurora-b">
      <g style="mix-blend-mode:hard-light" opacity="0.2" transform="translate(56, 56) rotate(19.67) translate(-126.884, -122.218)">${auroraSpots(`${uid}-b`, 161.883, 91.8839)}</g>
    </g>
    <g data-h-part="highlight-top">
      <g style="mix-blend-mode:plus-lighter" transform="translate(-14, -17.5)">
        <g filter="url(#${uid}-top)"><path d="M71.1667 25.6667C102.9 25.6667 115.5 65.3333 115.5 65.3333C115.5 65.3333 90.7505 36.0595 71.1667 35C51.0202 33.9101 25.6667 61.8333 25.6667 61.8333C25.6667 61.8333 39.4333 25.6667 71.1667 25.6667Z" fill="url(#${uid}-top-lg)"/></g>
      </g>
    </g>
    <g data-h-part="highlight-bottom">
      <g style="mix-blend-mode:plus-lighter" transform="translate(7, 51.34)">
        <g filter="url(#${uid}-bottom)"><path d="M82.833 25.6667C78.1665 36.1666 60.2001 54.3664 25.6667 43.1667C36.1664 43.9443 62.2993 41.5329 82.833 25.6667Z" fill="url(#${uid}-bottom-lg)"/></g>
      </g>
    </g>
    <circle cx="56" cy="56" r="56" fill="black" style="mix-blend-mode:soft-light"/>
    <circle cx="56" cy="56" r="56" fill="black" opacity="0.1" style="mix-blend-mode:overlay"/>
    <circle cx="56" cy="56" r="56" fill="transparent" filter="url(#${uid}-edge)"/>
  </g>
</svg>`;

/** The eye's outline: upright and round when open. As `droop` goes to 1 the
 *  upper lid comes down, soft at the corners, to a gently curved line. */
export function eyePath(droop: number) {
  const mix = (from: number, to: number, k: number) => from + (to - from) * k;
  const h = mix(EYE_H, CLOSED_H, droop);
  const w = mix(EYE_W, EYE_W * 1.1, droop) / 2;
  // the upper lid travels further than the lower one
  const bottom = EYE_H / 2 - (EYE_H - h) * 0.28;
  const top = bottom - h;
  const topR = Math.min(h / 2, mix(EYE_W / 2, 1.7, Math.min(1, droop / 0.5)));
  const bottomR = Math.min(w, h - topR);
  /** How far a corner of radius `r` eats into the edge at `x`. */
  const corner = (x: number, r: number) =>
    r - Math.sqrt(Math.max(0, r * r - Math.max(0, Math.abs(x) - w + r) ** 2));
  const across = Array.from(
    { length: 17 },
    (_, i) => -w * Math.cos((Math.PI * i) / 16)
  );
  const curve = (x: number) => 1.1 * droop ** 6 * (1 - (x / w) ** 2);
  const at = (x: number, y: number) =>
    `${x.toFixed(2)} ${(y + curve(x)).toFixed(2)}`;
  return `M${[
    ...across.map((x) => at(x, top + corner(x, topR))),
    ...across.reverse().map((x) => at(x, bottom - corner(x, bottomR))),
  ].join('L')}Z`;
}

/** The lids are cut out of each eye by a mask, so an eye is only ever white. */
const lids = (uid: string, i: number) =>
  `<mask id="${uid}-m${i}" maskUnits="userSpaceOnUse" x="-8" y="-8" width="16" height="16">
    <rect x="-8" y="-8" width="16" height="16" fill="white"/>
    <ellipse data-h-part="smile" cx="0" cy="10.7" rx="${EYE_W * 0.95}" ry="5.2" fill="black"/>
    <ellipse data-h-part="brow" cx="0" cy="${-EYE_H / 2 - LID_RY}" rx="9" ry="${LID_RY}" fill="black"/>
    <ellipse data-h-part="low" cx="0" cy="${EYE_H / 2 + LID_RY}" rx="9" ry="${LID_RY}" fill="black"/>
  </mask>`;

const eye = (uid: string, i: number) =>
  `<g data-h-part="eye" transform="translate(${28 + (i ? 6.6 : -6.6)} 26)">
    <g mask="url(#${uid}-m${i})"><path data-h-part="lens" d="${eyePath(0)}" fill="white" filter="url(#${uid}-in)"/></g>
  </g>`;

/** The eyes sit a little INTO the glass: a faint, soft shadow under each
 *  eye's top edge, nothing outside it. */
const eyes = (
  uid: string
) => `<svg viewBox="0 0 56 56" style="display:block;pointer-events:none;position:absolute;inset:0;width:100%;height:100%">
  <defs>
    <filter id="${uid}-in" x="-50%" y="-50%" width="200%" height="200%">
      <feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer>
      <feGaussianBlur in="inv" stdDeviation="0.9"/>
      <feOffset dy="0.9" result="blur"/>
      <feFlood flood-color="#0E121B" flood-opacity="0.3"/>
      <feComposite in2="blur" operator="in"/>
      <feComposite in2="SourceAlpha" operator="in" result="shade"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/></feMerge>
    </filter>
    ${lids(uid, 0)}${lids(uid, 1)}
  </defs>
  ${eye(uid, 0)}${eye(uid, 1)}
</svg>`;

/** The medallion's ambient ring: [y, blur, spread, alpha] at the base size. */
const RING = [
  [0, 0, 0.75, 0.04],
  [1.5, 1.5, 0.75, 0.04],
  [4.5, 4.5, -2.25, 0.02],
  [9, 9, -4.5, 0.04],
  [18, 18, -9, 0.04],
  [36, 36, -18, 0.04],
  [72, 72, -36, 0.04],
];

/** What goes inside H's root element (a box of hBuddyBox px). */
export function hBuddyMarkup({ uid, size, medallion }: HBuddyMarkupOptions) {
  const k = size / H_BUDDY_BASE;
  const ring = RING.map(
    ([y, blur, spread, alpha]) =>
      `0px ${y * k}px ${blur * k}px ${spread * k}px rgba(14,18,27,${alpha})`
  ).join(',');
  const plate = medallion
    ? `;border-radius:9999px;background-color:var(--color-bg-white-0,#fff);box-shadow:${ring}`
    : '';
  const plateEdge = medallion
    ? `<span style="pointer-events:none;position:absolute;inset:0;border-radius:9999px;box-shadow:inset 0px ${-1.5 * k}px ${1.5 * k}px ${-0.75 * k}px rgba(14,18,27,0.06)"></span>`
    : '';
  const markup = `<span data-h-part="body" style="position:relative;display:flex;width:100%;height:100%;align-items:center;justify-content:center;transform-origin:50% 85%;will-change:transform${plate}">
<span data-h-part="art" style="position:relative;display:block;flex-shrink:0;width:${size}px;height:${size}px;overflow:hidden;border-radius:9999px">
${orb(uid, size)}
<span data-h-part="tint" style="pointer-events:none;position:absolute;inset:0;opacity:0;mix-blend-mode:color"></span>
${eyes(uid)}
</span>${plateEdge}</span>`;
  // No gaps between tags: where the page keeps white space they'd become lines.
  return markup.replace(/>\s+</g, '><');
}
