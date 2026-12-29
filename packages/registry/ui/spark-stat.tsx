'use client';

import * as React from 'react';
import { useReducedMotion } from 'framer-motion';
import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';

import * as WidgetCard from '@/components/ui/widget-card';
import { cn } from '@/lib/happly-ui-utils';

type Trend = 'up' | 'down' | 'flat';

const TONE: Record<Trend, { line: string; badge: string }> = {
  up: {
    line: 'var(--color-chart-trend-up)',
    badge: 'bg-success-light text-success-dark',
  },
  down: {
    line: 'var(--color-chart-trend-down)',
    badge: 'bg-error-light text-error-dark',
  },
  flat: {
    line: 'var(--color-chart-trend-flat)',
    badge: 'bg-bg-weak-50 text-text-sub-600',
  },
};

function formatDelta(roundedDelta: number) {
  return `${roundedDelta > 0 ? '+' : ''}${roundedDelta}%`;
}

type SparkStatProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> & {
  title: string;
  value: number;
  /** Change against the previous period, in percent: 23 reads "+23%". Leave out, or pass null, for no pill. */
  delta?: number | null;
  /**
   * Colours the pill and the line. Follows the displayed delta by default;
   * pass the direction your data source reports when it has one. A displayed
   * zero is always flat.
   */
  trend?: Trend;
  /** The sparkline's values, oldest first. */
  points: number[];
};

/** How many digits roll past before the right one. */
const TURNS = 5;
const ROLL = 700;
/** Each digit starts this long after the one before it. */
const BEAT = 30;

/** A figure whose digits roll into place when it appears. */
function RollingNumber({ value }: { value: number }) {
  const text = value.toLocaleString();
  const reducedMotion = useReducedMotion();
  const [rolled, setRolled] = React.useState(false);

  // Once in place it is plain text again, to select, copy and read.
  React.useEffect(() => {
    const done = ROLL + text.length * BEAT;
    const timer = setTimeout(() => setRolled(true), done);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (rolled || reducedMotion) return text;

  return (
    <>
      <span className='sr-only'>{text}</span>
      <span
        aria-hidden
        className='inline-block overflow-hidden [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)] align-bottom select-none'
      >
        {Array.from(text).map((char, index) => (
          <Digit key={text.length - index} char={char} place={index} />
        ))}
      </span>
    </>
  );
}

function Digit({ char, place }: { char: string; place: number }) {
  const digit = Number(char);
  if (!/\d/.test(char) || digit === 0) return char;
  const turns = Math.min(digit, TURNS);
  return (
    <span
      className='relative inline-block animate-[roll-in_700ms_cubic-bezier(0.16,1,0.3,1)_backwards]'
      style={
        {
          '--roll-from': `${turns * 100}%`,
          animationDelay: `${place * BEAT}ms`,
        } as React.CSSProperties
      }
    >
      <span className='absolute inset-x-0 bottom-full flex flex-col'>
        {Array.from({ length: turns }, (_, i) => (
          <span key={i}>{digit - turns + i}</span>
        ))}
      </span>
      {char}
    </span>
  );
}

/** A KPI card: the figure, its change as a pill, and a sparkline. */
function SparkStat({
  title,
  value,
  delta,
  trend,
  points,
  className,
  ...rest
}: SparkStatProps) {
  const roundedDelta = delta == null ? null : Math.round(delta);
  const deltaTrend =
    roundedDelta == null || roundedDelta === 0
      ? 'flat'
      : roundedDelta > 0
        ? 'up'
        : 'down';
  const displayedTrend = roundedDelta === 0 ? 'flat' : (trend ?? deltaTrend);
  const tone = TONE[displayedTrend];
  // The line is drawn from its first day. Kept between renders: a new array
  // would draw it again.
  const reducedMotion = useReducedMotion();
  const shape = points.join();
  const data = React.useMemo(
    () => points.map((v, i) => ({ i, v })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shape]
  );

  return (
    <WidgetCard.Root className={cn('h-24 gap-1', className)} {...rest}>
      <WidgetCard.Header>
        <WidgetCard.Title className='text-paragraph-sm text-text-sub-600'>
          {title}
        </WidgetCard.Title>
      </WidgetCard.Header>
      <WidgetCard.Content className='flex items-center justify-between gap-4'>
        <div className='flex shrink-0 items-center gap-2'>
          <span className='text-title-h5 text-text-strong-950 tabular-nums'>
            <RollingNumber value={value} />
          </span>
          {roundedDelta == null ? null : (
            <span
              className={cn(
                'text-subheading-2xs rounded-full px-2 py-1 tracking-normal tabular-nums',
                tone.badge
              )}
            >
              {formatDelta(roundedDelta)}
            </span>
          )}
        </div>
        {/* The pill states the change; the line only shows its shape, so it is
            the one to give way in a narrow card. */}
        <div aria-hidden className='h-10 w-[140px] min-w-0'>
          <ResponsiveContainer width='100%' height='100%'>
            {/* aria-hidden above, so recharts' keyboard layer would only make
                a click ring the chart. */}
            <LineChart data={data} accessibilityLayer={false}>
              {/* Fitted to the data, so a small change still shows its shape. */}
              <YAxis domain={['dataMin', 'dataMax']} hide />
              <Line
                type='monotone'
                dataKey='v'
                stroke={tone.line}
                strokeWidth={2}
                dot={false}
                isAnimationActive={!reducedMotion}
                animationDuration={700}
                animationEasing='ease-out'
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </WidgetCard.Content>
    </WidgetCard.Root>
  );
}
SparkStat.displayName = 'SparkStat';

export { SparkStat as Root };
