'use client';

import * as React from 'react';

import * as ChartTooltip from '@/components/ui/chart-tooltip';
import { cn } from '@/lib/happly-ui-utils';

export type BarChartItem = {
  label: string;
  value: number;
};

type BarChartProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Columns left to right, in the order given. The chart does not sort. */
  items: BarChartItem[];
  /**
   * Label of the column to feature. Omitted or null features none: the chart
   * never picks the tallest for you, because "nothing stands out" is a real
   * answer and a pill on the wrong bucket is worse than no pill.
   */
  highlighted?: string | null;
  /**
   * What the buckets are, after the bucket in the tooltip caption
   * ("10 - 19 Group"). Meant for ranges; leave it off where the bucket already
   * says what it is ("Category A", "$500K - $1M").
   */
  dimension?: string;
  /** What the value counts, beside it in the tooltip ("Items"). */
  unit?: string;
};

/**
 * Column chart for bucketed counts.
 *
 * Built from flex rather than a charting library: the design labels every
 * column, and chart axes drop ticks whenever labels would collide.
 */
function BarChart({
  items,
  highlighted,
  dimension,
  unit,
  className,
  ...rest
}: BarChartProps) {
  // Guarded so an all-zero breakdown cannot produce NaN heights.
  const max = items.reduce((m, item) => Math.max(m, item.value), 0) || 1;
  // State rather than group-hover: the label sits in a separate row.
  const [hovered, setHovered] = React.useState<string | null>(null);
  const isFeatured = (label: string) =>
    label === highlighted || label === hovered;

  return (
    <div
      className={cn('flex h-full w-full flex-col gap-2', className)}
      {...rest}
    >
      {/* Bars and tooltips repeat what the label row below says to a screen
          reader, so only the label row is exposed. */}
      <div aria-hidden className='flex min-h-px flex-1 items-end gap-2'>
        {items.map((item) => (
          <div
            key={item.label}
            className='group flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end'
            onMouseEnter={() => setHovered(item.label)}
            onMouseLeave={() => setHovered(null)}
          >
            <div
              className={cn(
                'relative min-h-2 w-full rounded-xl',
                // The bars rise from the baseline when they first show, and go
                // to their new height when the period or the filter changes.
                '[transition:background-color_150ms_ease-out,height_320ms_cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none [@starting-style]:!h-2',
                isFeatured(item.label) ? 'bg-chart-2' : 'bg-chart-muted'
              )}
              // 8px + share * (available height - 8px): zero keeps the
              // baseline, positives rise above it, and the maximum fits.
              style={{
                height: `calc(${(item.value / max) * 100}% + ${8 * (1 - item.value / max)}px)`,
              }}
            >
              <ChartTooltip.Root
                caption={dimension ? `${item.label} ${dimension}` : item.label}
                className='absolute bottom-full left-1/2 z-20 -translate-x-1/2 opacity-0 transition-opacity duration-150 group-hover:opacity-100'
              >
                <ChartTooltip.Value>
                  {item.value.toLocaleString()}
                </ChartTooltip.Value>
                {unit ? <ChartTooltip.Unit>{unit}</ChartTooltip.Unit> : null}
              </ChartTooltip.Root>
            </div>
          </div>
        ))}
      </div>
      <ul className='flex w-full items-center gap-1.5'>
        {items.map((item) => (
          <li
            key={item.label}
            className={cn(
              'text-paragraph-xs flex min-w-0 flex-1 items-center justify-center rounded py-0.5 transition-[background-color,color] duration-150',
              isFeatured(item.label)
                ? 'bg-chart-highlight-bg text-chart-highlight font-medium'
                : 'text-text-soft-400'
            )}
          >
            <span className='truncate' title={item.label}>
              {item.label}
            </span>
            <span className='sr-only'>
              : {item.value.toLocaleString()}
              {unit ? ` ${unit}` : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
BarChart.displayName = 'BarChart';

export { BarChart as Root };
