import * as React from 'react';

import { cn } from '@/lib/happly-ui-utils';
import { tv } from '@/lib/tv';
import * as KeyIcon from '@/components/ui/key-icon';

// ─── Variants ────────────────────────────────────────────────────────────────

const infoGridRootVariants = tv({
  base: [
    'flex w-full flex-col overflow-hidden rounded-[20px]',
    'bg-bg-white-0 ring-1 ring-inset ring-stroke-soft-200 shadow-regular-xs',
  ],
});

const infoGridRowVariants = tv({
  base: [
    'flex w-full flex-col @lg:flex-row @lg:items-stretch',
    // all rows except the first get a top divider
    '[&:not(:first-child)]:border-t [&:not(:first-child)]:border-stroke-soft-200',
  ],
});

const infoGridCellVariants = tv({
  base: [
    'flex min-w-0 flex-1 flex-col gap-3 p-5',
    // stacked (small): bottom border on all cells except last
    '[&:not(:last-child)]:border-b [&:not(:last-child)]:border-stroke-soft-200',
    // row (large): right border instead, remove bottom border
    '@lg:[&:not(:last-child)]:border-b-0 @lg:[&:not(:last-child)]:border-r @lg:[&:not(:last-child)]:border-stroke-soft-200',
  ],
  variants: {},
});

// ─── Root ────────────────────────────────────────────────────────────────────

type InfoGridRootProps = React.ComponentPropsWithoutRef<'div'>;

const InfoGridRoot = React.forwardRef<HTMLDivElement, InfoGridRootProps>(
  ({ className, children, ...rest }, forwardedRef) => {
    return (
      <div ref={forwardedRef} className='@container' {...rest}>
        <div className={cn(infoGridRootVariants(), className)}>{children}</div>
      </div>
    );
  }
);
InfoGridRoot.displayName = 'InfoGridRoot';

// ─── Row ─────────────────────────────────────────────────────────────────────

type InfoGridRowProps = React.ComponentPropsWithoutRef<'div'>;

const InfoGridRow = React.forwardRef<HTMLDivElement, InfoGridRowProps>(
  ({ className, ...rest }, forwardedRef) => {
    return (
      <div
        ref={forwardedRef}
        className={cn(infoGridRowVariants(), className)}
        {...rest}
      />
    );
  }
);
InfoGridRow.displayName = 'InfoGridRow';

// ─── Cell ────────────────────────────────────────────────────────────────────

type InfoGridCellProps = React.ComponentPropsWithoutRef<'div'>;

const InfoGridCell = React.forwardRef<HTMLDivElement, InfoGridCellProps>(
  ({ className, ...rest }, forwardedRef) => {
    return (
      <div
        ref={forwardedRef}
        className={cn(infoGridCellVariants(), className)}
        {...rest}
      />
    );
  }
);
InfoGridCell.displayName = 'InfoGridCell';

// ─── Group (composed) ────────────────────────────────────────────────────────

type InfoGridGroupItem = {
  icon: React.ReactNode;
  label: React.ReactNode;
  children: React.ReactNode;
  /** Number of grid columns this item should span. Defaults to 1. */
  span?: number;
};

type InfoGridGroupRow = {
  items: InfoGridGroupItem[];
  /** Total number of grid columns for this row. When set, the row uses CSS grid instead of flex. */
  columns?: number;
  /** From 256px (`@3xs`) to the `@lg` width, pair the items two to a line, an
   * odd last one at full width, instead of stacking every one. Narrower than
   * that they still stack. Off by default. */
  pairWhenNarrow?: boolean;
};

/** A cell's span, padding and borders while a `pairWhenNarrow` row pairs. */
function pairedCellClass(index: number, count: number) {
  const startsLine = index % 2 === 0;
  const isLast = index === count - 1;
  return cn(
    '@3xs:px-4 @lg:px-5',
    startsLine && isLast && '@3xs:col-span-2 @lg:col-span-1',
    startsLine && !isLast && '@3xs:border-r',
    // Nothing sits under the last line, so no divider there.
    index === count - 2 && startsLine && '@3xs:border-b-0!'
  );
}

type InfoGridGroupProps = Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  rows: InfoGridGroupRow[];
};

const InfoGridGroup = React.forwardRef<HTMLDivElement, InfoGridGroupProps>(
  ({ rows, ...rest }, forwardedRef) => {
    return (
      <InfoGridRoot ref={forwardedRef} {...rest}>
        {rows.map((row, rowIndex) => (
          <InfoGridRow
            key={rowIndex}
            className={cn(
              row.pairWhenNarrow && '@3xs:grid @3xs:grid-cols-2 @lg:flex',
              row.columns && [
                '@lg:grid',
                row.columns === 2 && '@lg:grid-cols-2',
                row.columns === 3 && '@lg:grid-cols-3',
                row.columns === 4 && '@lg:grid-cols-4',
              ]
            )}
          >
            {row.items.map((item, cellIndex) => (
              <InfoGridCell
                key={cellIndex}
                className={cn(
                  row.pairWhenNarrow &&
                    pairedCellClass(cellIndex, row.items.length),
                  item.span === 2 && '@lg:col-span-2',
                  item.span === 3 && '@lg:col-span-3'
                )}
              >
                <KeyIcon.Root icon={item.icon} />
                <div className='text-paragraph-sm text-text-sub-600 flex flex-col items-start gap-1 text-pretty'>
                  <p className='text-label-xs text-text-strong-950'>
                    {item.label}
                  </p>
                  {item.children}
                </div>
              </InfoGridCell>
            ))}
          </InfoGridRow>
        ))}
      </InfoGridRoot>
    );
  }
);
InfoGridGroup.displayName = 'InfoGridGroup';

// ─── Exports ─────────────────────────────────────────────────────────────────

export {
  InfoGridRoot as Root,
  InfoGridRow as Row,
  InfoGridCell as Cell,
  InfoGridGroup as Group,
  infoGridRootVariants,
  infoGridRowVariants,
  infoGridCellVariants,
};

export type { InfoGridGroupItem, InfoGridGroupRow, InfoGridGroupProps };
