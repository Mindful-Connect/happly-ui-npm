'use client';

import * as React from 'react';

import { useRovingTablist } from '@/hooks/use-roving-tablist';
import type { PolymorphicComponentProps } from '@/lib/polymorphic';
import { recursiveCloneChildren } from '@/lib/recursive-clone-children';
import { cn } from '@/lib/happly-ui-utils';
import { tabPill } from '@/lib/tab-pill';
import { tv, type VariantProps } from '@/lib/tv';
import * as Badge from '@/components/ui/badge';

const TAB_MENU_ROOT_NAME = 'TabMenuHorizontalRoot';
const TAB_MENU_ITEM_NAME = 'TabMenuHorizontalItem';
const TAB_MENU_ICON_NAME = 'TabMenuHorizontalIcon';
const TAB_MENU_COUNTER_NAME = 'TabMenuHorizontalCounter';

const FADE_SIZE = 24;

function buildMaskImage(canScrollLeft: boolean, canScrollRight: boolean) {
  if (!canScrollLeft && !canScrollRight) return 'none';

  const left = canScrollLeft
    ? `linear-gradient(to right, transparent, black ${FADE_SIZE}px)`
    : 'linear-gradient(black, black)';
  const right = canScrollRight
    ? `linear-gradient(to left, transparent, black ${FADE_SIZE}px)`
    : 'linear-gradient(black, black)';

  return `${left}, ${right}`;
}

const maskCompositeStyle = {
  maskComposite: 'intersect',
  WebkitMaskComposite: 'source-in',
} as React.CSSProperties;

// While the pill is on its way, the tabs under it look at rest.
const UNTIL_PILL_ARRIVES = [
  '[[data-travel]>&]:transition-none',
  '[[data-travel]>&]:border-stroke-soft-200 [[data-travel]>&]:bg-bg-white-0',
  '[[data-travel]>&]:text-text-sub-600 [[data-travel]>&]:shadow-regular-xs',
];

export const tabMenuHorizontalVariants = tv({
  slots: {
    root: 'relative -m-1 flex items-center gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    item: [
      'flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-label-sm',
      'transition-colors duration-150 ease-out',
      'outline-none focus-visible:shadow-button-important-focus',
      'disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none',
    ],
    icon: 'w-5 h-5 shrink-0',
    counter: 'shrink-0',
  },
  variants: {
    variant: {
      primary: {},
      neutral: {},
    },
    size: {
      medium: {},
      // a 36px pill, for a second row of tabs inside a page
      small: { item: 'h-9' },
    },
    selected: {
      true: { item: UNTIL_PILL_ARRIVES },
      false: {
        // Pressed, it is also hovered: no edge around the pill that comes.
        item: '[[data-travel]>&]:!border-stroke-soft-200 [[data-travel]>&]:transition-none',
      },
    },
  },
  compoundVariants: [
    // neutral selected
    {
      variant: 'neutral',
      selected: true,
      class: {
        item: 'cursor-default border-transparent bg-bg-strong-950 text-text-white-0',
      },
    },
    // neutral unselected
    {
      variant: 'neutral',
      selected: false,
      class: {
        item: [
          'border-stroke-soft-200 bg-bg-white-0 text-text-sub-600 shadow-regular-xs',
          'hover:border-neutral-400 hover:text-text-strong-950',
        ],
      },
    },
    // primary selected
    {
      variant: 'primary',
      selected: true,
      class: {
        item: 'cursor-default border-transparent bg-primary-base text-primary-contrast',
      },
    },
    // primary unselected
    {
      variant: 'primary',
      selected: false,
      class: {
        item: [
          'border-stroke-soft-200 bg-bg-white-0 text-text-sub-600 shadow-regular-xs',
          'hover:border-neutral-400 hover:text-text-strong-950',
        ],
      },
    },
  ],
  defaultVariants: {
    variant: 'neutral',
    size: 'medium',
    selected: false,
  },
});

type TabMenuHorizontalSharedProps = {
  variant?: VariantProps<typeof tabMenuHorizontalVariants>['variant'];
};

/** The tabs of a row, also those inside a fragment. */
function rowTabs(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<React.PropsWithChildren>(child)) return [child];
    if (child.type !== React.Fragment) return [child];
    return rowTabs(child.props.children).map((tab) =>
      React.isValidElement(tab)
        ? React.cloneElement(tab, { key: `${child.key}${tab.key}` })
        : tab
    );
  });
}

const isTab = (
  child: React.ReactNode
): child is React.ReactElement<TabMenuHorizontalItemProps> =>
  React.isValidElement(child) && child.type === TabMenuHorizontalItem;

/**
 * The dark pill of a tab row. The row is drawn twice: as it is, and on top as
 * if every tab were selected, clipped to the current one. Moving the clip
 * moves the pill, and each letter changes colour exactly at its edge.
 *
 * The colour lies under the whole copy, not under each tab, so the pill stays
 * in one piece on its way over the gap between two tabs.
 */
function TabPill({
  selected,
  className,
  children,
}: {
  /** Changes when another tab is selected. */
  selected: string;
  /** The row's own layout classes, so that both copies wrap alike. */
  className?: string;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const pill = React.useRef<ReturnType<typeof tabPill> | null>(null);
  const tabs = React.Children.toArray(children)
    .map((tab) => (React.isValidElement(tab) ? tab.key : ''))
    .join();

  React.useLayoutEffect(() => {
    const cover = ref.current;
    const row = cover?.parentElement;
    if (!cover || !row) return;
    const own = tabPill(row, cover);
    pill.current = own;
    return () => own.stop();
  }, [tabs]);

  React.useLayoutEffect(() => pill.current?.follow(), [selected]);

  return (
    <div
      ref={ref}
      aria-hidden
      data-motion-off=''
      className={cn(
        // `!absolute`: a row's `*:relative` for its tabs also reaches the pill,
        // which would then take up room in the row.
        'pointer-events-none !absolute start-0 top-0 flex h-full items-center gap-2 p-1 opacity-0 [&_*]:pointer-events-none',
        className,
        // The clip counts from the row's full width, and the row's own margin
        // and offset have already moved the row.
        '!start-0 !top-0 !m-0 max-w-none !border-0'
      )}
    >
      {children}
    </div>
  );
}

type TabMenuHorizontalRootProps = Pick<
  VariantProps<typeof tabMenuHorizontalVariants>,
  'variant'
> &
  React.HTMLAttributes<HTMLDivElement> & {
    asChild?: boolean;
  };

function TabMenuHorizontalRoot({
  children,
  className,
  variant,
  onKeyDown,
  ...rest
}: TabMenuHorizontalRootProps) {
  const uniqueId = React.useId();
  const { root } = tabMenuHorizontalVariants();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const { onKeyDown: onTabKeyDown } = useRovingTablist(scrollRef);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  const updateScrollState = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  React.useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;

    const observer = new ResizeObserver(updateScrollState);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateScrollState]);

  const sharedProps: TabMenuHorizontalSharedProps = { variant };

  const extendedChildren = recursiveCloneChildren(
    children as React.ReactElement[],
    sharedProps,
    [TAB_MENU_ITEM_NAME],
    uniqueId
  );

  const maskImage = buildMaskImage(canScrollLeft, canScrollRight);

  // The same row once more with every tab selected, for the pill to uncover.
  // A row that holds anything but tabs changes without the pill.
  const inRow = rowTabs(children);
  const tabs = inRow.every(isTab) ? inRow : [];
  const selectedTab = tabs.find((tab) => tab.props.selected);
  const pill = selectedTab?.key != null && (
    <TabPill
      selected={String(selectedTab.key)}
      className={cn(
        className,
        variant === 'primary' ? 'bg-primary-base' : 'bg-bg-strong-950'
      )}
    >
      {tabs.map((tab) =>
        React.cloneElement(tab, {
          variant,
          selected: true,
          className: cn(tab.props.className, 'bg-transparent'),
          role: 'presentation',
          tabIndex: -1,
          id: undefined,
          'aria-selected': undefined,
          'aria-controls': undefined,
          onClick: undefined,
          // The row's own tab keeps the ref.
          ref: null,
        } as Partial<TabMenuHorizontalItemProps>)
      )}
    </TabPill>
  );

  return (
    <div
      ref={scrollRef}
      role='tablist'
      className={root({ class: className })}
      onScroll={updateScrollState}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) onTabKeyDown(event);
      }}
      style={
        maskImage !== 'none'
          ? { maskImage, WebkitMaskImage: maskImage, ...maskCompositeStyle }
          : undefined
      }
      {...rest}
    >
      {extendedChildren}
      {pill}
    </div>
  );
}
TabMenuHorizontalRoot.displayName = TAB_MENU_ROOT_NAME;

type TabMenuHorizontalItemProps = TabMenuHorizontalSharedProps &
  VariantProps<typeof tabMenuHorizontalVariants> &
  React.ButtonHTMLAttributes<HTMLButtonElement>;

const TabMenuHorizontalItem = React.forwardRef<
  HTMLButtonElement,
  TabMenuHorizontalItemProps
>(({ children, className, variant, size, selected, ...rest }, ref) => {
  const uniqueId = React.useId();
  const { item } = tabMenuHorizontalVariants({ variant, size, selected });

  const sharedProps: TabMenuHorizontalSharedProps = { variant };

  const extendedChildren = recursiveCloneChildren(
    children as React.ReactElement[],
    sharedProps,
    [TAB_MENU_ICON_NAME, TAB_MENU_COUNTER_NAME],
    uniqueId
  );

  return (
    <button
      ref={ref}
      type='button'
      role='tab'
      aria-selected={selected === true}
      className={item({ class: className })}
      {...rest}
    >
      {extendedChildren}
    </button>
  );
});
TabMenuHorizontalItem.displayName = TAB_MENU_ITEM_NAME;

type TabMenuHorizontalIconProps = TabMenuHorizontalSharedProps &
  React.HTMLAttributes<HTMLDivElement>;

function TabMenuHorizontalIcon<T extends React.ElementType>({
  className,
  as,
  ...rest
}: PolymorphicComponentProps<T, TabMenuHorizontalIconProps>) {
  const Component = as || 'div';
  const { icon } = tabMenuHorizontalVariants();

  return <Component className={icon({ class: className })} {...rest} />;
}
TabMenuHorizontalIcon.displayName = TAB_MENU_ICON_NAME;

type TabMenuHorizontalCounterProps = React.HTMLAttributes<HTMLSpanElement> & {
  count: number;
};

function TabMenuHorizontalCounter({
  className,
  count,
  variant: _variant,
  color: _color,
  ...rest
}: TabMenuHorizontalCounterProps & { variant?: string; color?: string }) {
  const { counter } = tabMenuHorizontalVariants();

  if (count <= 0) return null;

  return (
    <Badge.Root
      variant='filled'
      color='red'
      size='small'
      square
      className={counter({ class: className })}
      {...rest}
    >
      {count > 99 ? '99+' : count}
    </Badge.Root>
  );
}
TabMenuHorizontalCounter.displayName = TAB_MENU_COUNTER_NAME;

type TabMenuHorizontalComposedProps = Omit<
  TabMenuHorizontalRootProps,
  'children'
> & {
  value: string;
  onValueChange?: (value: string) => void;
  size?: VariantProps<typeof tabMenuHorizontalVariants>['size'];
  items: {
    label: string;
    value: string;
    disabled?: boolean;
    icon?: React.ElementType;
    count?: number;
  }[];
};

function TabMenuHorizontalComposed({
  value,
  onValueChange,
  items,
  variant,
  size,
  ...rest
}: TabMenuHorizontalComposedProps) {
  return (
    <TabMenuHorizontalRoot variant={variant} {...rest}>
      {items.map((tab) => (
        <TabMenuHorizontalItem
          key={tab.value}
          variant={variant}
          size={size}
          selected={value === tab.value}
          disabled={tab.disabled}
          onClick={() => onValueChange?.(tab.value)}
        >
          {tab.icon && <TabMenuHorizontalIcon as={tab.icon} />}
          <span>{tab.label}</span>
          {tab.count != null && tab.count > 0 && (
            <TabMenuHorizontalCounter count={tab.count} />
          )}
        </TabMenuHorizontalItem>
      ))}
    </TabMenuHorizontalRoot>
  );
}
TabMenuHorizontalComposed.displayName = 'TabMenuHorizontalComposed';

export {
  TabMenuHorizontalRoot as Root,
  TabMenuHorizontalItem as Item,
  TabMenuHorizontalIcon as Icon,
  TabMenuHorizontalCounter as Counter,
  TabMenuHorizontalComposed as Composed,
  TabMenuHorizontalComposed as TabMenuHorizontal,
};
