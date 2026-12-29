'use client';

import * as React from 'react';
import { motion, type Transition } from 'framer-motion';

export type ToastSceneName =
  | 'save'
  | 'stuck'
  | 'copy'
  | 'send'
  | 'switch'
  | 'language'
  | 'password'
  | 'remind'
  | 'bin'
  | 'field'
  | 'offline'
  | 'online'
  | 'locked'
  | 'domain'
  | 'card'
  | 'parts'
  | 'toobig'
  | 'photo'
  | 'note'
  | 'people'
  | 'export';

type ToastSceneProps = {
  name: ToastSceneName;
  size: number;
  /** Reduced motion: the finished drawing, at once. */
  calm: boolean;
  delay?: number;
  /** The work has not ended: the last part is not drawn yet. */
  busy?: boolean;
  /** The other way: a switch goes off, a page comes back out of the bin. */
  reverse?: boolean;
  /** The two languages of the `language` drawing, old and new. */
  letters?: [string, string];
};

/**
 * What changed, for a message that has no picture of its own. One grammar for
 * every drawing: white paper, grey ink, and one colour (`--toast-ring`) for the
 * part that changed. Each makes a single short gesture when the message
 * arrives, then holds still in its finished form.
 */
export function ToastScene({
  name,
  size,
  calm,
  delay = 0.14,
  busy,
  reverse,
  letters = ['EN', 'FR'],
}: ToastSceneProps) {
  const k = 48 / size,
    sw = 1.25 * k,
    bold = 2 * k;
  const go = (at = 0, d = 0.36): Transition =>
    calm
      ? { duration: 0 }
      : { duration: d, delay: delay + at, ease: [0.16, 1, 0.3, 1] };
  const from = <T,>(v: T) => (calm ? false : v) as T | false;
  const paper = {
    fill: 'var(--color-bg-white-0)',
    stroke: 'var(--color-stroke-sub-300)',
    strokeWidth: sw,
  } as const;
  const ink = {
    stroke: 'var(--color-text-soft-400)',
    strokeWidth: bold,
    strokeLinecap: 'round',
  } as const;
  const hot = {
    stroke: 'var(--toast-ring)',
    strokeWidth: bold,
    strokeLinecap: 'round',
  } as const;
  const bad = {
    stroke: 'var(--color-error-base)',
    strokeWidth: bold,
    strokeLinecap: 'round',
  } as const;
  const HOT = 'var(--toast-ring)',
    line = (d: string, at: number, st: object = ink, d0 = 0.26) => (
      <motion.path
        d={d}
        {...st}
        initial={from({ pathLength: 0, opacity: 0 })}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={go(at, d0)}
      />
    );
  const mid = { transformBox: 'fill-box', transformOrigin: 'center' } as const;
  const scenes: Record<ToastSceneName, () => React.ReactNode> = {
    // the last line gets written
    save: () => (
      <>
        <rect x='11.5' y='7.5' width='25' height='33' rx='5' {...paper} />
        {line('M17.5 16.5H30.5', 0)}
        {line('M17.5 24H30.5', 0.06)}
        {!busy && line('M17.5 31.5H25.5', 0.12, hot, 0.3)}
      </>
    ),
    // the last line stops halfway
    stuck: () => (
      <>
        <rect x='11.5' y='7.5' width='25' height='33' rx='5' {...paper} />
        <path d='M17.5 16.5H30.5' {...ink} />
        <path d='M17.5 24H30.5' {...ink} />
        <motion.path
          d='M17.5 31.5H20.5'
          {...bad}
          initial={from({ pathLength: 0 })}
          animate={{ pathLength: 1 }}
          transition={go(0, 0.2)}
        />
        <motion.path
          d='M25 31.5H25.01M30 31.5H30.01'
          {...bad}
          initial={from({ opacity: 0 })}
          animate={{ opacity: 1 }}
          transition={go(0.2, 0.16)}
        />
      </>
    ),
    // one address becomes two
    copy: () => {
      const pill = (h: boolean) => (
        <>
          <rect x='7.5' y='12' width='29' height='13' rx='6.5' {...paper} />
          <circle
            cx='14'
            cy='18.5'
            r='2.25'
            fill={h ? HOT : 'var(--color-text-soft-400)'}
          />
          <path d='M20 18.5H30' {...(h ? hot : ink)} />
        </>
      );
      return (
        <>
          {pill(false)}
          <motion.g
            initial={from({ x: 0, y: 0 })}
            animate={{ x: 4, y: 10.5 }}
            transition={go()}
          >
            {pill(true)}
          </motion.g>
        </>
      );
    },
    // the envelope leaves
    send: () => (
      <>
        <motion.g
          initial={from({ x: -11, opacity: 0.4 })}
          animate={{ x: 0, opacity: 1 }}
          transition={go()}
        >
          <rect x='15.5' y='13.5' width='27' height='21' rx='4.5' {...paper} />
          <path
            d='M17.5 17L26.7 24.3a3.6 3.6 0 0 0 4.6 0L40.5 17'
            fill='none'
            {...ink}
            strokeWidth={sw * 1.4}
          />
        </motion.g>
        {line('M10.5 18.5H6.5', 0.12, hot)}
        {line('M10.5 24H4', 0.16, hot)}
        {line('M10.5 29.5H7.5', 0.2, hot)}
      </>
    ),
    switch: () => (
      <>
        <motion.rect
          x='7'
          y='14.5'
          width='34'
          height='19'
          rx='9.5'
          initial={from({ fill: 'var(--color-stroke-sub-300)' })}
          animate={{ fill: reverse ? 'var(--color-stroke-sub-300)' : HOT }}
          transition={go(0.04, 0.2)}
        />
        <motion.g
          initial={from({ x: reverse ? 15 : 0 })}
          animate={{ x: reverse ? 0 : 15 }}
          transition={go()}
        >
          <circle cx='16.5' cy='24' r='7' fill='var(--color-static-white)' />
        </motion.g>
      </>
    ),
    // one language rolls up into the next
    language: () => (
      <>
        <path
          d='M13 9.5h22a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H24l-6 6v-6h-5a5 5 0 0 1-5-5v-14a5 5 0 0 1 5-5Z'
          {...paper}
          strokeLinejoin='round'
        />
        <svg
          x='9'
          y='11'
          width='30'
          height='21'
          viewBox='0 0 30 21'
          overflow='hidden'
        >
          <motion.g
            initial={from({ y: 0 })}
            animate={{ y: -21 }}
            transition={go()}
            fontSize='12.5'
            fontWeight='600'
            textAnchor='middle'
          >
            <text x='15' y='15' fill='var(--color-text-soft-400)'>
              {letters[0]}
            </text>
            <text x='15' y='36' fill={HOT}>
              {letters[1]}
            </text>
          </motion.g>
        </svg>
      </>
    ),
    // the lock closes over new dots
    password: () => (
      <>
        <motion.path
          d='M17 22.5V16a7 7 0 0 1 14 0v6.5'
          fill='none'
          {...ink}
          strokeWidth={bold * 1.15}
          initial={from({ y: -4 })}
          animate={{ y: 0 }}
          transition={go(0.12, 0.24)}
        />
        <rect x='10' y='21.5' width='28' height='18' rx='5.5' {...paper} />
        {[17.5, 24, 30.5].map((x, i) => (
          <motion.circle
            key={x}
            cx={x}
            cy='30.5'
            r='2.1'
            fill={HOT}
            style={mid}
            initial={from({ scale: 0.25, opacity: 0 })}
            animate={{ scale: 1, opacity: 1 }}
            transition={go(i * 0.05, 0.22)}
          />
        ))}
      </>
    ),
    // a day gets marked
    remind: () => (
      <>
        <rect x='9.5' y='10.5' width='29' height='29' rx='6' {...paper} />
        <path d='M17 7.5v6M31 7.5v6' {...ink} />
        {[
          [17, 21.5],
          [24, 21.5],
          [31, 21.5],
          [17, 28],
          [31, 28],
          [17, 34],
          [24, 34],
        ].map(([x, y]) => (
          <circle
            key={x + '-' + y}
            cx={x}
            cy={y}
            r='1.35'
            fill='var(--color-text-soft-400)'
          />
        ))}
        <motion.rect
          x='19.5'
          y='23.5'
          width='9'
          height='9'
          rx='3'
          fill={HOT}
          style={mid}
          initial={from({ scale: 0.25, opacity: 0 })}
          animate={{ scale: 1, opacity: 1 }}
          transition={go(0.04)}
        />
      </>
    ),
    // the page goes in, the lid comes down
    bin: () => (
      <>
        <motion.g
          initial={from(
            reverse ? { y: 9, opacity: 0 } : { y: -13, opacity: 1 }
          )}
          animate={reverse ? { y: -3, opacity: 1 } : { y: 9, opacity: 0 }}
          transition={{
            ...go(reverse ? 0.08 : 0, 0.3),
            opacity: go(reverse ? 0.08 : 0.2, 0.08),
          }}
        >
          <rect x='18' y='8' width='12' height='14' rx='2.5' {...paper} />
        </motion.g>
        <path
          d='M13.5 19.5h21l-1.5 17a4 4 0 0 1-4 3.6H19a4 4 0 0 1-4-3.6Z'
          {...paper}
          strokeLinejoin='round'
        />
        <path d='M21 26v7.5M27 26v7.5' {...ink} />
        <motion.path
          d='M11 15.5H37M20.5 15.2V13a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2.2'
          fill='none'
          {...hot}
          strokeLinejoin='round'
          style={{ transformBox: 'fill-box', transformOrigin: '100% 100%' }}
          initial={from(reverse ? { rotate: 0, y: 0 } : { rotate: 34, y: -3 })}
          animate={reverse ? { rotate: 34, y: -3 } : { rotate: 0, y: 0 }}
          transition={go(reverse ? 0 : 0.18, 0.28)}
        />
      </>
    ),
    // the empty answer lights up
    field: () => (
      <>
        <rect x='8.5' y='9.5' width='31' height='12' rx='4' {...paper} />
        <path d='M14 15.5H27' {...ink} />
        <rect x='8.5' y='26.5' width='31' height='12' rx='4' {...paper} />
        <motion.rect
          x='8.5'
          y='26.5'
          width='31'
          height='12'
          rx='4'
          stroke='var(--color-error-base)'
          strokeWidth={sw * 1.5}
          initial={from({ opacity: 0 })}
          animate={{ opacity: 1 }}
          transition={go(0, 0.2)}
        />
        {line('M14 30V35', 0.1, bad)}
      </>
    ),
    offline: () => (
      <>
        {[
          'M24 35.5H24.01',
          'M18.6 29.2a7.8 7.8 0 0 1 10.8 0',
          'M13.4 23.4a15.4 15.4 0 0 1 21.2 0',
          'M8.2 17.6a23 23 0 0 1 31.6 0',
        ].map((d, i) => (
          <motion.path
            key={d}
            d={d}
            fill='none'
            strokeWidth={bold * (i ? 1.35 : 2.4)}
            strokeLinecap='round'
            initial={from({ stroke: 'var(--color-text-sub-600)' })}
            animate={{
              stroke: i
                ? 'var(--color-stroke-sub-300)'
                : 'var(--color-text-soft-400)',
            }}
            transition={go((3 - i) * 0.07, 0.16)}
          />
        ))}
        {line('M12 39L36 11', 0.2, {
          stroke: 'var(--color-text-strong-950)',
          strokeWidth: bold * 1.2,
          strokeLinecap: 'round',
        })}
      </>
    ),
    online: () => (
      <>
        {[
          'M24 35.5H24.01',
          'M18.6 29.2a7.8 7.8 0 0 1 10.8 0',
          'M13.4 23.4a15.4 15.4 0 0 1 21.2 0',
          'M8.2 17.6a23 23 0 0 1 31.6 0',
        ].map((d, i) => (
          <motion.path
            key={d}
            d={d}
            fill='none'
            strokeWidth={bold * (i ? 1.35 : 2.4)}
            strokeLinecap='round'
            initial={from({ stroke: 'var(--color-stroke-sub-300)' })}
            animate={{ stroke: HOT }}
            transition={go(i * 0.07, 0.16)}
          />
        ))}
      </>
    ),
    // it tries to open and stays shut
    locked: () => (
      <>
        <motion.path
          d='M17 22.5V16a7 7 0 0 1 14 0v6.5'
          fill='none'
          {...ink}
          strokeWidth={bold * 1.15}
          initial={from({ y: 0 })}
          animate={calm ? { y: 0 } : { y: [0, -3, 0, -1.5, 0] }}
          transition={go(0.05, 0.42)}
        />
        <rect x='10' y='21.5' width='28' height='18' rx='5.5' {...paper} />
        <circle cx='24' cy='29' r='2.6' fill={HOT} />
        <path d='M24 30v3.6' {...hot} />
      </>
    ),
    // the globe makes a turn
    domain: () => (
      <>
        <circle cx='24' cy='24' r='15' {...paper} />
        <path
          d='M10.5 18.5H37.5M10.5 29.5H37.5'
          {...ink}
          strokeWidth={sw * 1.2}
        />
        <motion.ellipse
          cx='24'
          cy='24'
          ry='15'
          fill='none'
          stroke={HOT}
          strokeWidth={bold}
          initial={from({ rx: 15 })}
          animate={{ rx: calm ? 6.5 : [15, 0.5, 6.5] }}
          transition={go(0, 0.6)}
        />
      </>
    ),
    // the card goes in and comes back out
    card: () => (
      <motion.g
        initial={from({ y: 6 })}
        animate={calm ? { y: 0 } : { y: [6, -4, 0] }}
        transition={go(0, 0.42)}
      >
        <rect x='6.5' y='12.5' width='35' height='24' rx='5' {...paper} />
        <path d='M6.5 18.5h35v5h-35Z' fill='var(--color-text-soft-400)' />
        <path d='M12 30.5H18' {...hot} />
        <path d='M30 30.5H36' {...ink} />
      </motion.g>
    ),
    // two are in, one is waiting
    parts: () => (
      <>
        {[0, 1, 2].map((i) => (
          <motion.g
            key={i}
            initial={from({ y: 7, opacity: 0 })}
            animate={{ y: 0, opacity: 1 }}
            transition={go(i * 0.05, 0.28)}
          >
            <rect
              x={5.5 + i * 13}
              y='15'
              width='11'
              height='18'
              rx='3'
              {...paper}
              {...(i === 2 && {
                stroke: 'var(--color-text-soft-400)',
                strokeDasharray: `${2.2 * k} ${2 * k}`,
              })}
            />
            {i < 2 && (
              <path
                d={`M${8.4 + i * 13} 24.2l1.9 1.9 3.4-3.8`}
                fill='none'
                {...hot}
                strokeWidth={bold * 0.85}
                strokeLinejoin='round'
              />
            )}
          </motion.g>
        ))}
      </>
    ),
    // it does not fit in the box
    toobig: () => (
      <>
        <motion.g
          style={mid}
          initial={from({ scale: 1 })}
          animate={calm ? { scale: 1 } : { scale: [1, 0.86, 1] }}
          transition={go(0, 0.4)}
        >
          <path
            d='M14 5.5h14l8 8v24a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5v-27a5 5 0 0 1 5-5Z'
            transform='translate(1.5 0)'
            {...paper}
            strokeLinejoin='round'
          />
          <path
            d='M29.5 6v5.5a2 2 0 0 0 2 2H37'
            fill='none'
            stroke='var(--color-stroke-sub-300)'
            strokeWidth={sw}
          />
        </motion.g>
        <rect
          x='14.5'
          y='17'
          width='18'
          height='18'
          rx='3.5'
          fill='none'
          stroke='var(--color-error-base)'
          strokeWidth={bold * 0.85}
          strokeDasharray={`${3 * k} ${2.6 * k}`}
          strokeLinecap='round'
        />
      </>
    ),
    // one thing to know, at the top of the page
    note: () => (
      <>
        <rect x='8.5' y='10.5' width='31' height='27' rx='6' {...paper} />
        <motion.circle
          cx='16.5'
          cy='19'
          r='2.8'
          fill={HOT}
          style={mid}
          initial={from({ scale: 0.25, opacity: 0 })}
          animate={{ scale: 1, opacity: 1 }}
          transition={go()}
        />
        {line('M23.5 19H32.5', 0.06)}
        {line('M15 29H29', 0.12)}
      </>
    ),
    // someone joins
    people: () => (
      <>
        <circle cx='18' cy='18' r='5.5' {...paper} />
        <path
          d='M8.5 36.5a9.5 9.5 0 0 1 19 0Z'
          {...paper}
          strokeLinejoin='round'
        />
        <motion.g
          initial={from({ x: 8, opacity: 0 })}
          animate={{ x: 0, opacity: 1 }}
          transition={go()}
        >
          <circle
            cx='31.5'
            cy='20'
            r='4.5'
            fill='var(--color-bg-white-0)'
            stroke={HOT}
            strokeWidth={bold * 0.85}
          />
          <path
            d='M23.5 36.5a8 8 0 0 1 16 0Z'
            fill='var(--color-bg-white-0)'
            stroke={HOT}
            strokeWidth={bold * 0.85}
            strokeLinejoin='round'
          />
        </motion.g>
      </>
    ),
    // the file drops into the tray
    export: () => (
      <>
        <path
          d='M9.5 28.5v6a5 5 0 0 0 5 5h19a5 5 0 0 0 5-5v-6h-8l-2.5 4h-8l-2.5-4Z'
          {...paper}
          strokeLinejoin='round'
        />
        <motion.path
          d='M24 9v15M18 18.5l6 6 6-6'
          fill='none'
          {...hot}
          strokeLinejoin='round'
          initial={from({ y: -8, opacity: 0 })}
          animate={{ y: 0, opacity: 1 }}
          transition={go()}
        />
      </>
    ),
    photo: () => (
      <>
        <rect x='7.5' y='11' width='33' height='26' rx='5' {...paper} />
        <motion.circle
          cx='17'
          cy='19.5'
          r='2.8'
          fill={HOT}
          initial={from({ cy: 27, opacity: 0 })}
          animate={{ cy: 19.5, opacity: 1 }}
          transition={go()}
        />
        <path
          d='M11.5 32.5l7-6.5 4.5 4 6.5-7.5 7 8'
          fill='none'
          {...ink}
          strokeLinejoin='round'
        />
      </>
    ),
  };
  return (
    <svg
      viewBox='0 0 48 48'
      width={size}
      height={size}
      fill='none'
      aria-hidden='true'
      className='block shrink-0 overflow-visible'
    >
      {scenes[name]()}
    </svg>
  );
}
