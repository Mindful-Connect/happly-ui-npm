/*
 * H Buddy, the Happly assistant character.
 * Copyright (c) Happly. All rights reserved.
 *
 * H is part of the Happly brand and is for Happly products only. This file is
 * NOT covered by this repository's MIT licence: no permission is given to
 * copy, change or use the character or this code anywhere else.
 */

// H as a small, still mark, for AI buttons and labels. Plain markup, so the
// React component (also on the server) and a script with no framework draw the
// same mark. For an H that moves and shows a state, use h-buddy.

export type HMarkTone = 'color' | 'current';

/** The mark is drawn in a 20 × 20 box. */
export const H_MARK_VIEW_BOX = '0 0 20 20';

/** H Buddy's glass, in flat gradients: [x, y, radius, colour], back to front.
 *  Matched to the resting orb; no filters, so a page can hold dozens. */
const GLASS_BASE = '#B9623C';
const GLASS = [
  [7.7, 3.4, 13, '#AE00FF'],
  [18.2, 0.2, 19.3, '#2AE0FF'],
  [9.5, 11.6, 8.6, '#00025D'],
  [8.3, -2.3, 14.8, '#C3E6FF'],
  [9.3, 18.4, 13.1, '#FF152E'],
  [16.3, 21.2, 16.2, '#FFFD6E'],
] as const;

/** A soft falloff: [offset, opacity]. */
const FALLOFF = [
  [0, 1],
  [0.25, 0.84],
  [0.5, 0.5],
  [0.75, 0.16],
  [1, 0],
];

const colorMark = (uid: string) => {
  const gradients = GLASS.map(
    ([x, y, r, color], i) =>
      `<radialGradient id="${uid}-${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${FALLOFF.map(
        ([offset, opacity]) =>
          `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`
      ).join('')}</radialGradient>`
  ).join('');
  // One clip over one group (the opacity makes it one): layers clipped one by
  // one leave a dark rim.
  const glass = [GLASS_BASE, ...GLASS.map((_, i) => `url(#${uid}-${i})`)]
    .map((fill) => `<path d="M0 0h20v20H0z" fill="${fill}"/>`)
    .join('');
  const eyes = [5.7, 11.4]
    .map(
      (x) =>
        `<rect x="${x}" y="6.8" width="2.9" height="5" rx="1.45" fill="white"/>`
    )
    .join('');
  return `<defs><clipPath id="${uid}-clip"><circle cx="10" cy="10" r="10"/></clipPath>${gradients}</defs><g clip-path="url(#${uid}-clip)" opacity="0.999">${glass}</g>${eyes}`;
};

/** One colour: the eyes are holes, so the ground shows through them. */
const CURRENT_MARK =
  '<path fill="currentColor" fill-rule="evenodd" d="M10 1a9 9 0 1 1 0 18a9 9 0 0 1 0-18ZM7.05 5.4a1.55 1.55 0 0 0-1.55 1.55v3.1a1.55 1.55 0 0 0 3.1 0v-3.1a1.55 1.55 0 0 0-1.55-1.55ZM12.95 5.4a1.55 1.55 0 0 0-1.55 1.55v3.1a1.55 1.55 0 0 0 3.1 0v-3.1a1.55 1.55 0 0 0-1.55-1.55Z"/>';

/** What goes inside the mark's <svg>. `uid` must be unique on the page: the
 *  gradients are referenced by id. */
export const hMarkContent = (uid: string, tone: HMarkTone = 'color') =>
  tone === 'current' ? CURRENT_MARK : colorMark(uid);

/** The whole mark as markup, for a script with no framework. */
export const hMarkMarkup = ({
  uid,
  tone = 'color',
  size = 20,
}: {
  uid: string;
  tone?: HMarkTone;
  size?: number;
}) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="${H_MARK_VIEW_BOX}" fill="none" style="display:block;flex-shrink:0">${hMarkContent(uid, tone)}</svg>`;
