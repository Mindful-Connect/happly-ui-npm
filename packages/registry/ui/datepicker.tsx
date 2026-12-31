'use client';

import * as React from 'react';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import { motion, useReducedMotion } from 'framer-motion';
import { DayPicker, isMatch, type Matcher } from 'react-day-picker';

import { compactButtonVariants } from '@/components/ui/compact-button';
import { cn } from '@/lib/happly-ui-utils';

type CalendarView = 'days' | 'months' | 'years';

type CalendarNavLabels = {
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  /** The arrows of the year grid, which shows 12 years at a time. */
  previousYears: string;
  nextYears: string;
};

const DEFAULT_NAV_LABELS: CalendarNavLabels = {
  previousMonth: 'Go to previous month',
  nextMonth: 'Go to next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  previousYears: 'Previous 12 years',
  nextYears: 'Next 12 years',
};

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  /** Names of the arrow buttons for screen readers, for i18n. */
  navLabels?: Partial<CalendarNavLabels>;
};

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * The Intl locale for the caption and the month grid, taken from the date-fns
 * `locale` the caller already passes to DayPicker. English (or no locale)
 * stays on en-US, so those screens don't change; French gets
 * "septembre 2026" and "janv.", matching the French weekday row.
 */
function intlLocaleOf(locale: CalendarProps['locale']): string {
  const code = locale?.code;
  return code && !code.startsWith('en') ? code : 'en-US';
}

/** The first year of the group of 12 that holds `year`. */
function yearGridStartOf(year: number): number {
  return year - (year % 12);
}

function monthLabel(index: number, intlLocale: string): string {
  if (intlLocale === 'en-US') return MONTHS[index];
  return new Date(2000, index, 1).toLocaleDateString(intlLocale, {
    month: 'short',
  });
}

const navButtonClass = compactButtonVariants({
  variant: 'white',
  size: 'large',
}).root({ class: 'absolute' });

const gridCellClass = cn(
  'flex items-center justify-center rounded-lg text-label-sm text-text-sub-600 tabular-nums outline-none',
  'transition-[background-color,color,box-shadow] duration-150 ease-out cursor-pointer select-none disabled:cursor-default',
  'hover:bg-bg-weak-50 hover:text-text-strong-950',
  // The background swap alone is a ~1.03:1 change — the focus ring is what
  // makes the keyboard position visible.
  'focus:outline-none focus-visible:bg-bg-weak-50 focus-visible:text-text-strong-950 focus-visible:shadow-button-important-focus'
);

const gridCellActiveClass =
  'bg-primary-base text-primary-contrast hover:bg-primary-base hover:text-primary-contrast';

/** A month or year without a day to pick: the grey of a blocked day. The one
 *  shown keeps its fill. */
const gridCellOffClass = '!text-text-soft-400 hover:bg-transparent';

function MonthGrid({
  displayYear,
  currentMonth,
  currentYear,
  onSelectMonth,
  onPrevYear,
  onNextYear,
  onClickCaption,
  isOff,
  intlLocale,
  navLabels,
}: {
  displayYear: number;
  currentMonth: number;
  currentYear: number;
  onSelectMonth: (month: number) => void;
  onPrevYear: () => void;
  onNextYear: () => void;
  onClickCaption: () => void;
  isOff: (month: number) => boolean;
  intlLocale: string;
  navLabels: CalendarNavLabels;
}) {
  // The button that opened this list is gone, so the focus moves to the month
  // shown instead of falling back to the page.
  const shownRef = React.useRef<HTMLButtonElement>(null);
  React.useLayoutEffect(() => {
    shownRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className='flex min-h-[292px] w-[332px] max-w-full grow flex-col gap-y-3 p-4'>
      <div className='bg-bg-weak-50 relative flex h-9 shrink-0 items-center justify-center rounded-lg'>
        <button
          type='button'
          aria-label={navLabels.previousYear}
          className={cn(navButtonClass, 'top-1/2 left-1.5 -translate-y-1/2')}
          onClick={onPrevYear}
        >
          <RiArrowLeftSLine aria-hidden='true' className='h-5 w-5' />
        </button>
        <button
          type='button'
          className='text-label-sm text-text-sub-600 hover:text-text-strong-950 cursor-pointer tabular-nums transition-colors select-none'
          onClick={onClickCaption}
        >
          {displayYear}
        </button>
        <button
          type='button'
          aria-label={navLabels.nextYear}
          className={cn(navButtonClass, 'top-1/2 right-1.5 -translate-y-1/2')}
          onClick={onNextYear}
        >
          <RiArrowRightSLine aria-hidden='true' className='h-5 w-5' />
        </button>
      </div>

      <div className='flex grow flex-col justify-center'>
        <div className='grid grid-cols-4 gap-x-2 gap-y-2.5'>
          {MONTHS.map((name, i) => {
            const active = i === currentMonth && displayYear === currentYear;
            // The shown month stays open, or a calendar with every day blocked
            // would have no way back to its days.
            const off = !active && isOff(i);
            return (
              <button
                key={name}
                type='button'
                disabled={off}
                ref={active ? shownRef : undefined}
                className={cn(
                  gridCellClass,
                  'h-16',
                  active && gridCellActiveClass,
                  off && gridCellOffClass
                )}
                onClick={() => onSelectMonth(i)}
              >
                {monthLabel(i, intlLocale)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function YearGrid({
  startYear,
  currentYear,
  onSelectYear,
  onPrevChunk,
  onNextChunk,
  isOff,
  navLabels,
}: {
  startYear: number;
  currentYear: number;
  onSelectYear: (year: number) => void;
  onPrevChunk: () => void;
  onNextChunk: () => void;
  isOff: (year: number) => boolean;
  navLabels: CalendarNavLabels;
}) {
  const years = Array.from({ length: 12 }, (_, i) => startYear + i);
  const endYear = startYear + 11;

  return (
    <div className='flex min-h-[292px] w-[332px] max-w-full grow flex-col gap-y-3 p-4'>
      <div className='bg-bg-weak-50 relative flex h-9 shrink-0 items-center justify-center rounded-lg'>
        <button
          type='button'
          aria-label={navLabels.previousYears}
          className={cn(navButtonClass, 'top-1/2 left-1.5 -translate-y-1/2')}
          onClick={onPrevChunk}
        >
          <RiArrowLeftSLine aria-hidden='true' className='h-5 w-5' />
        </button>
        <span className='text-label-sm text-text-sub-600 tabular-nums'>
          {startYear} – {endYear}
        </span>
        <button
          type='button'
          aria-label={navLabels.nextYears}
          className={cn(navButtonClass, 'top-1/2 right-1.5 -translate-y-1/2')}
          onClick={onNextChunk}
        >
          <RiArrowRightSLine aria-hidden='true' className='h-5 w-5' />
        </button>
      </div>

      <div className='flex grow flex-col justify-center'>
        <div className='grid grid-cols-4 gap-x-2 gap-y-2.5'>
          {years.map((year) => {
            const active = year === currentYear;
            const off = !active && isOff(year);
            return (
              <button
                key={year}
                type='button'
                disabled={off}
                className={cn(
                  gridCellClass,
                  'h-16',
                  active && gridCellActiveClass,
                  off && gridCellOffClass
                )}
                onClick={() => onSelectYear(year)}
              >
                {year}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  month: controlledMonth,
  onMonthChange,
  defaultMonth,
  labels,
  navLabels: navLabelsProp,
  ...rest
}: CalendarProps) {
  const navLabels = { ...DEFAULT_NAV_LABELS, ...navLabelsProp };
  const [view, setView] = React.useState<CalendarView>('days');
  // Proposed logic for internalMonth initialization
  const [internalMonth, setInternalMonth] = React.useState(() => {
    const isValidDate = (d: unknown): d is Date =>
      d instanceof Date && !isNaN(d.getTime());

    if (isValidDate(defaultMonth)) return defaultMonth;

    const selected = (rest as any).selected;
    if (selected) {
      if (isValidDate(selected)) return selected;
      if (Array.isArray(selected) && isValidDate(selected[0]))
        return selected[0];
      if (typeof selected === 'object' && isValidDate(selected.from))
        return selected.from;
    }

    return new Date();
  });

  const displayMonth = controlledMonth ?? internalMonth;
  const intlLocale = intlLocaleOf(rest.locale);

  const handleMonthChange = React.useCallback(
    (date: Date) => {
      onMonthChange?.(date);
      if (!controlledMonth) {
        setInternalMonth(date);
      }
    },
    [controlledMonth, onMonthChange]
  );

  const [yearGridStart, setYearGridStart] = React.useState(() =>
    yearGridStartOf(displayMonth.getFullYear())
  );

  const handleCaptionClick = () => {
    setView('months');
  };

  // From the 1st: a 31st or a 29 February would spill into the month after.
  const showMonth = (year: number, month: number) =>
    handleMonthChange(new Date(year, month, 1));

  const handleMonthSelect = (monthIndex: number) => {
    showMonth(displayMonth.getFullYear(), monthIndex);
    setView('days');
  };

  const handleYearSelect = (year: number) => {
    showMonth(year, displayMonth.getMonth());
    setView('months');
  };

  // What no day can be picked in: the first and last day and `disabled`, as
  // DayPicker reads them.
  const { fromDate, toDate, disabled } = rest;
  const blocked: Matcher[] = [
    ...[disabled ?? []].flat(),
    ...(fromDate ? [{ before: fromDate }] : []),
    ...(toDate ? [{ after: toDate }] : []),
  ];
  const monthIsOff = (year: number, month: number) =>
    blocked.length > 0 &&
    Array.from(
      { length: new Date(year, month + 1, 0).getDate() },
      (_, i) => new Date(year, month, i + 1)
    ).every((day) => isMatch(day, blocked));
  const yearIsOff = (year: number) =>
    MONTHS.every((_, month) => monthIsOff(year, month));

  const shouldReduceMotion = useReducedMotion();
  const contentRef = React.useRef<HTMLDivElement>(null);
  // `collapsing` rides along with the height so the exit (a view shrinking back
  // to a smaller grid) can be shorter than the enter, the way every other
  // surface in the registry animates.
  const [heightState, setHeightState] = React.useState<{
    height: number | 'auto';
    collapsing: boolean;
  }>({ height: 'auto', collapsing: false });

  React.useLayoutEffect(() => {
    if (!contentRef.current) return;
    const el = contentRef.current;

    const measure = () =>
      setHeightState((prev) => {
        const next = el.scrollHeight;
        if (prev.height === next) return prev;
        return {
          height: next,
          collapsing: typeof prev.height === 'number' && next < prev.height,
        };
      });

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [view]);

  return (
    <motion.div
      // Marks for an app that moves its pages; they do nothing on their own.
      data-motion-glides
      animate={{ height: heightState.height }}
      // JS-driven height is not covered by the CSS reduced-motion switch.
      transition={{
        duration: shouldReduceMotion ? 0 : heightState.collapsing ? 0.18 : 0.24,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn('overflow-hidden', className)}
    >
      <div
        ref={contentRef}
        className='flex min-h-[292px] flex-col'
        data-motion-step={
          view === 'days'
            ? displayMonth.getFullYear() * 12 + displayMonth.getMonth()
            : view
        }
        data-motion-step-part='tbody'
      >
        {view === 'years' && (
          <YearGrid
            startYear={yearGridStart}
            currentYear={displayMonth.getFullYear()}
            onSelectYear={handleYearSelect}
            isOff={yearIsOff}
            onPrevChunk={() => setYearGridStart((s) => s - 12)}
            onNextChunk={() => setYearGridStart((s) => s + 12)}
            navLabels={navLabels}
          />
        )}

        {view === 'months' && (
          <MonthGrid
            displayYear={displayMonth.getFullYear()}
            currentMonth={displayMonth.getMonth()}
            currentYear={displayMonth.getFullYear()}
            onSelectMonth={handleMonthSelect}
            isOff={(month) => monthIsOff(displayMonth.getFullYear(), month)}
            onPrevYear={() =>
              showMonth(displayMonth.getFullYear() - 1, displayMonth.getMonth())
            }
            onNextYear={() =>
              showMonth(displayMonth.getFullYear() + 1, displayMonth.getMonth())
            }
            intlLocale={intlLocale}
            navLabels={navLabels}
            onClickCaption={() => {
              setYearGridStart(yearGridStartOf(displayMonth.getFullYear()));
              setView('years');
            }}
          />
        )}

        {view === 'days' && (
          <DayPicker
            showOutsideDays={showOutsideDays}
            month={displayMonth}
            onMonthChange={handleMonthChange}
            labels={{
              labelPrevious: () => navLabels.previousMonth,
              labelNext: () => navLabels.nextMonth,
              ...labels,
            }}
            classNames={{
              multiple_months: 'grow',
              // Seven 36px days need 276px, more than a 320px screen leaves at p-4.
              caption_start: 'p-4 max-[343px]:px-2',
              caption_end: 'p-4 max-[343px]:px-2',
              months: 'flex grow divide-x divide-stroke-soft-200',
              month: 'flex flex-col grow gap-y-3',
              caption:
                'flex justify-center items-center relative rounded-lg bg-bg-weak-50 h-9',
              caption_label:
                'text-label-sm text-text-sub-600 select-none cursor-pointer transition-colors hover:text-text-strong-950',
              nav: 'flex items-center',
              nav_button: compactButtonVariants({
                variant: 'white',
                size: 'large',
              }).root({ class: 'absolute' }),
              nav_button_previous: 'top-1/2 -translate-y-1/2 left-1.5',
              nav_button_next: 'top-1/2 -translate-y-1/2 right-1.5',
              table: 'w-full border-collapse',
              head_row: 'flex gap-2 max-[343px]:gap-1',
              head_cell:
                'text-text-sub-600 text-label-sm uppercase w-9 h-8 flex items-center justify-center text-center',
              root: 'grow flex flex-col',
              row: 'grid grid-flow-col auto-cols-auto w-full mt-1 gap-1',
              cell: cn(
                // base
                'group/cell relative w-9 h-8 shrink-0 select-none p-0',
                // range
                '[&:has(.day-range-middle)]:bg-primary-alpha-10',
                'first:[&:has([aria-selected])]:rounded-l-lg last:[&:has([aria-selected])]:rounded-r-lg',
                // first range el
                '[&:not(:has(button))+:has(.day-range-middle)]:rounded-l-lg',
                // last range el
                '[&:not(:has(+_*_button))]:rounded-r-lg',
                // hide before if next sibling not selected
                '[&:not(:has(+_*_[type=button]))]:before:hidden',
                // merged bg
                'before:absolute before:inset-y-0 before:-right-2 before:hidden before:w-2 before:bg-primary-alpha-10',
                'last:[&:has(.day-range-middle)]:before:hidden',
                // middle
                '[&:has(.day-range-middle)]:before:block',
                // start
                '[&:has(.day-range-start)]:before:block [&:has(.day-range-start)]:before:w-3',
                // end
                '[&:has(.day-range-end):not(:first-child)]:before:!block [&:has(.day-range-end)]:before:left-0 [&:has(.day-range-end)]:before:right-auto'
              ),
              day: cn(
                // base
                'flex w-9 h-8 shrink-0 items-center justify-center rounded-lg text-center text-label-sm text-text-sub-600 tabular-nums outline-none',
                'transition-[background-color,color,box-shadow] duration-150 ease-out',
                // hover
                'hover:bg-bg-weak-50 hover:text-text-strong-950',
                // selected
                'aria-[selected]:bg-primary-base aria-[selected]:text-primary-contrast',
                // focus visible — the ring carries the keyboard position; the
                // background swap alone is not a visible indicator.
                'focus:outline-none focus-visible:bg-bg-weak-50 focus-visible:text-text-strong-950 focus-visible:shadow-button-important-focus'
              ),
              day_range_start: 'day-range-start',
              day_range_end: 'day-range-end',
              day_selected: 'day-selected',
              day_range_middle:
                'day-range-middle !text-primary-base !bg-transparent',
              day_today: 'day-today',
              day_outside:
                'day-outside !text-text-soft-400 aria-[selected]:!text-static-white',
              // Lighter than the disabled-text token (#717784): next to the
              // #525866 enabled days it must still read as unavailable, and
              // inactive controls are exempt from contrast (HW-756 U29).
              day_disabled: 'day-disabled !text-text-soft-400',
              day_hidden: 'invisible',
              ...classNames,
            }}
            components={{
              IconLeft: () => <RiArrowLeftSLine className='h-5 w-5' />,
              IconRight: () => <RiArrowRightSLine className='h-5 w-5' />,
              CaptionLabel: ({
                displayMonth: captionDate,
              }: {
                displayMonth: Date;
              }) => {
                const label = captionDate.toLocaleDateString(intlLocale, {
                  month: 'long',
                  year: 'numeric',
                });
                return (
                  <button
                    type='button'
                    onClick={handleCaptionClick}
                    className='text-label-sm text-text-sub-600 hover:text-text-strong-950 cursor-pointer transition-colors select-none'
                  >
                    {label}
                  </button>
                );
              },
            }}
            {...rest}
          />
        )}
      </div>
    </motion.div>
  );
}

export { Calendar };
