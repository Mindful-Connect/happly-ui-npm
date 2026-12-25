'use client';

import * as React from 'react';
import { RiArrowDownSLine, RiCheckLine, RiSearchLine } from '@remixicon/react';
import * as ScrollAreaPrimitives from '@radix-ui/react-scroll-area';
import { RemoveScroll } from 'react-remove-scroll';

import * as Input from '@/components/ui/input';
import * as Popover from '@/components/ui/popover';
import * as Tag from '@/components/ui/tag';
import { useFormField } from '@/lib/form-field-context';
import { cn } from '@/lib/happly-ui-utils';
import { useControllableFieldValue } from '@/lib/use-controllable-field-value';

/** Module-level so the RHF binding options keep one identity across renders. */
const emptyArrayBinding = { defaultValue: [] as string[] };

// ─── Types ─────────────────────────────────────────────────

type ComboBoxOption = {
  value: string;
  label: string;
  /** Optional icon — a React component (e.g. Remix icon) or an image URL string */
  icon?: React.ElementType | string;
  /** Optional action at the end of the row, shown while it is not selected. */
  trailing?: React.ReactNode;
};

// ─── Context ────────────────────────────────────────────────

type ComboBoxContextValue = {
  options: ComboBoxOption[];
  value: string[];
  setValue: (next: string[]) => void;
  search: string;
  setSearch: (s: string) => void;
  filteredOptions: ComboBoxOption[];
  isSelected: (value: string) => boolean;
  toggle: (value: string) => void;
  remove: (value: string) => void;
  removeAll: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  handleOpenChange: (open: boolean) => void;
  disabled: boolean;
  preview: boolean;
  max: number;
  min: number;
  size: 'medium' | 'small' | 'xsmall';
  hasError: boolean;
  anchorWidth: number;
  highlightedIndex: number;
  setHighlightedIndex: (index: number) => void;
  listboxId: string;
  getItemId: (index: number) => string;
  createItem: { value: string; label: string } | null;
  commitCreate: () => void;
  isQueryAlreadySelected: boolean;
  pureFreeform: boolean;
};

const ComboBoxContext = React.createContext<ComboBoxContextValue | null>(null);

// Separate context for the anchor ref to avoid ESLint react-hooks/refs
// false positives on the main context (which would flag all ctx.* accesses).
const AnchorRefContext =
  React.createContext<React.RefObject<HTMLDivElement | null> | null>(null);

function useComboBoxContext() {
  const ctx = React.useContext(ComboBoxContext);
  if (!ctx) {
    throw new Error(
      'ComboBox compound components must be used within ComboBox.Root'
    );
  }
  return ctx;
}

function useAnchorRef() {
  const ref = React.useContext(AnchorRefContext);
  if (!ref) {
    throw new Error(
      'ComboBox compound components must be used within ComboBox.Root'
    );
  }
  return ref;
}

// ─── Root ───────────────────────────────────────────────────

type ComboBoxRootProps = {
  /** Available options to select from */
  options: ComboBoxOption[];
  /** Currently selected values (controlled) */
  value?: string[];
  /** Default selected values (uncontrolled) */
  defaultValue?: string[];
  /** Callback when selection changes — receives both raw values and full option objects */
  onValueChange?: (values: string[], selectedOptions: ComboBoxOption[]) => void;
  /** Form field name — renders hidden inputs for form submission */
  name?: string;
  /** Maximum number of selections allowed */
  max?: number;
  /** Minimum number of selections (prevents removing below this) */
  min?: number;
  /** Disabled state */
  disabled?: boolean;
  /** Error state */
  hasError?: boolean;
  /** Input size */
  size?: 'medium' | 'small' | 'xsmall';
  /** Preview mode — renders the option list inline in the DOM and hides tags */
  preview?: boolean;
  /** When true, lets the user add new free-form values that aren't in
   * `options`. Surfaces an "Add '<query>'" item when the search query is
   * non-empty and doesn't match any existing option/value. Selected create
   * values render as tags using the value as the label. Pass `options=[]`
   * for a pure free-form chip input — no dropdown, just type and press Enter. */
  creatable?: boolean;
  /** With `creatable`, keep the dropdown when `options` is empty: it shows
   * `emptyMessage` and offers what is typed, instead of the bare chip input. */
  openWhenEmpty?: boolean;
  /** Customize the create item's label — defaults to `Add “<query>”`. */
  createLabel?: (query: string) => string;
  /** Callback when popover open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Additional className for the outer wrapper */
  className?: string;
  children: React.ReactNode;
};

function ComboBoxRoot({
  options: rawOptions,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  name,
  max = Infinity,
  min = 0,
  disabled: disabledProp = false,
  hasError: hasErrorProp = false,
  size = 'medium',
  preview = false,
  creatable = false,
  openWhenEmpty = false,
  createLabel,
  onOpenChange: onOpenChangeProp,
  className,
  children,
}: ComboBoxRootProps) {
  const formField = useFormField();
  const hasError = hasErrorProp || formField.hasError;
  const disabled = disabledProp || formField.disabled;

  // Dedupe by `value` so an upstream API returning multiple rows with the same
  // value (e.g. the same slug under different IDs) doesn't render twice. First
  // occurrence wins.
  const options = React.useMemo(() => {
    const seen = new Set<string>();
    const out: ComboBoxOption[] = [];
    for (const opt of rawOptions) {
      if (seen.has(opt.value)) continue;
      seen.add(opt.value);
      out.push(opt);
    }
    return out;
  }, [rawOptions]);

  // `onValueChange` receives the resolved options alongside the values, so it
  // is wrapped before the shared resolver hands it the next value.
  const handleExplicitChange = React.useCallback(
    (next: string[]) => {
      const selectedOptions = next
        .map((v) => options.find((o) => o.value === v))
        .filter(Boolean) as ComboBoxOption[];
      onValueChange?.(next, selectedOptions);
    },
    [onValueChange, options]
  );

  // Explicit props > RHF binding > internal state
  const {
    value,
    onChange: setValue,
    isFormBound,
  } = useControllableFieldValue<string[]>(
    valueProp,
    onValueChange ? handleExplicitChange : undefined,
    defaultValue,
    emptyArrayBinding
  );

  const [open, setOpen] = React.useState(preview);
  const [search, setSearch] = React.useState('');
  const [anchorWidth, setAnchorWidth] = React.useState(0);
  const [highlightedIndex, setHighlightedIndex] = React.useState(-1);
  const anchorRef = React.useRef<HTMLDivElement>(null);

  const instanceId = React.useId();
  const listboxId = `combobox-listbox-${instanceId}`;
  const getItemId = React.useCallback(
    (index: number) => `combobox-item-${instanceId}-${index}`,
    [instanceId]
  );

  const filteredOptions = React.useMemo(() => {
    // Trimmed like `createItem`: phone keyboards add a space after a word.
    const lower = search.trim().toLowerCase();
    if (!lower) return options;
    return options.filter((o) => o.label.toLowerCase().includes(lower));
  }, [options, search]);

  React.useEffect(() => {
    setHighlightedIndex(-1);
  }, [filteredOptions.length, search]);

  const handleOpenChange = React.useCallback(
    (newOpen: boolean) => {
      if (newOpen && anchorRef.current) {
        setAnchorWidth(anchorRef.current.offsetWidth);
      }
      setOpen(newOpen);
      if (!newOpen) {
        setSearch('');
        setHighlightedIndex(-1);
      }
      onOpenChangeProp?.(newOpen);
      if (!newOpen) formField.onBlur?.();
    },
    [onOpenChangeProp, formField.onBlur]
  );

  const isSelected = React.useCallback(
    (optionValue: string) => value.includes(optionValue),
    [value]
  );

  const toggle = React.useCallback(
    (optionValue: string) => {
      if (isSelected(optionValue)) {
        if (value.length > min) {
          setValue(value.filter((v) => v !== optionValue));
        }
      } else {
        if (value.length < max) {
          setValue([...value, optionValue]);
        }
      }
    },
    [isSelected, value, min, max, setValue]
  );

  const remove = React.useCallback(
    (optionValue: string) => {
      if (disabled || value.length <= min) return;
      setValue(value.filter((v) => v !== optionValue));
    },
    [disabled, value, min, setValue]
  );

  const removeAll = React.useCallback(() => {
    if (disabled) return;
    setValue([]);
  }, [disabled, setValue]);

  const createItem = React.useMemo(() => {
    if (!creatable) return null;
    const trimmed = search.trim();
    if (!trimmed) return null;
    const lower = trimmed.toLowerCase();
    const existingOption = options.some(
      (o) => o.value.toLowerCase() === lower || o.label.toLowerCase() === lower
    );
    if (existingOption) return null;
    if (value.some((v) => v.toLowerCase() === lower)) return null;
    return {
      value: trimmed,
      label: createLabel ? createLabel(trimmed) : `Add “${trimmed}”`,
    };
  }, [creatable, search, options, value, createLabel]);

  const isQueryAlreadySelected = React.useMemo(() => {
    if (!creatable) return false;
    const trimmed = search.trim();
    if (!trimmed) return false;
    const lower = trimmed.toLowerCase();
    return value.some((v) => v.toLowerCase() === lower);
  }, [creatable, search, value]);

  const pureFreeform = creatable && options.length === 0 && !openWhenEmpty;

  const commitCreate = React.useCallback(() => {
    if (!createItem) return;
    if (value.length >= max) return;
    setValue([...value, createItem.value]);
    setSearch('');
    setHighlightedIndex(0);
  }, [createItem, value, max, setValue]);

  const ctx: ComboBoxContextValue = React.useMemo(
    () => ({
      options,
      value,
      setValue,
      search,
      setSearch,
      filteredOptions,
      isSelected,
      toggle,
      remove,
      removeAll,
      open,
      setOpen,
      handleOpenChange,
      disabled,
      preview,
      max,
      min,
      size,
      hasError,
      anchorWidth,
      highlightedIndex,
      setHighlightedIndex,
      listboxId,
      getItemId,
      createItem,
      commitCreate,
      isQueryAlreadySelected,
      pureFreeform,
    }),
    [
      options,
      value,
      setValue,
      search,
      setSearch,
      filteredOptions,
      isSelected,
      toggle,
      remove,
      removeAll,
      open,
      setOpen,
      handleOpenChange,
      disabled,
      preview,
      max,
      min,
      size,
      hasError,
      anchorWidth,
      highlightedIndex,
      listboxId,
      getItemId,
      createItem,
      commitCreate,
      isQueryAlreadySelected,
      pureFreeform,
    ]
  );

  return (
    <AnchorRefContext.Provider value={anchorRef}>
      <ComboBoxContext.Provider value={ctx}>
        <div className={cn('flex flex-col gap-2', className)}>
          {preview || pureFreeform ? (
            children
          ) : (
            <Popover.Root open={open} onOpenChange={handleOpenChange}>
              {children}
            </Popover.Root>
          )}

          {/* Hidden inputs for native form submission (skip when RHF-bound) */}
          {name &&
            !isFormBound &&
            value.map((v) => (
              <input key={v} type='hidden' name={name} value={v} />
            ))}
        </div>
      </ComboBoxContext.Provider>
    </AnchorRefContext.Provider>
  );
}
ComboBoxRoot.displayName = 'ComboBoxRoot';

// ─── SearchTrigger ──────────────────────────────────────────

type ComboBoxInputProps = Pick<
  React.InputHTMLAttributes<HTMLInputElement>,
  | 'id'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-required'
  | 'aria-invalid'
>;

type ComboBoxSearchTriggerProps = {
  /** Extra accessibility attributes for the search input (label, required, error). */
  inputProps?: ComboBoxInputProps;
  /** Leading icon component (defaults to RiSearchLine) */
  leadingIcon?: React.ElementType;
  /** Trailing icon component (defaults to RiArrowDownSLine) */
  trailingIcon?: React.ElementType;
  /** Search input placeholder */
  placeholder?: string;
  className?: string;
};

const ComboBoxSearchTrigger = React.forwardRef<
  HTMLInputElement,
  ComboBoxSearchTriggerProps
>(
  (
    {
      leadingIcon = RiSearchLine,
      trailingIcon = RiArrowDownSLine,
      placeholder = 'Choose or search…',
      className,
      inputProps,
    },
    forwardedRef
  ) => {
    const ctx = useComboBoxContext();
    const anchorRef = useAnchorRef();

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
      // The create item, when present, comes AFTER the matching options
      // (index = filteredOptions.length), so an existing match is offered
      // first and "Add …" can't be picked by accident over it (HW-755 B28).
      const createIndex = ctx.createItem ? ctx.filteredOptions.length : -1;
      const count = ctx.filteredOptions.length + (ctx.createItem ? 1 : 0);

      switch (e.key) {
        case 'ArrowDown': {
          e.preventDefault();
          if (ctx.pureFreeform) break;
          if (!ctx.open && !ctx.preview) {
            ctx.handleOpenChange(true);
            ctx.setHighlightedIndex(0);
          } else if (count > 0) {
            ctx.setHighlightedIndex(
              ctx.highlightedIndex < count - 1 ? ctx.highlightedIndex + 1 : 0
            );
          }
          break;
        }
        case 'ArrowUp': {
          e.preventDefault();
          if (ctx.pureFreeform) break;
          if (count > 0) {
            ctx.setHighlightedIndex(
              ctx.highlightedIndex > 0 ? ctx.highlightedIndex - 1 : count - 1
            );
          }
          break;
        }
        case 'Home': {
          if (ctx.pureFreeform) break;
          e.preventDefault();
          if (count > 0) ctx.setHighlightedIndex(0);
          break;
        }
        case 'End': {
          if (ctx.pureFreeform) break;
          e.preventDefault();
          if (count > 0) ctx.setHighlightedIndex(count - 1);
          break;
        }
        case 'Enter': {
          e.preventDefault();
          // Nothing highlighted yet — in creatable mode, commit the typed
          // query so the user can rapid-fire entries without arrow-keys.
          if (ctx.highlightedIndex < 0 || ctx.highlightedIndex >= count) {
            if (ctx.createItem) ctx.commitCreate();
            break;
          }
          if (ctx.highlightedIndex === createIndex) {
            ctx.commitCreate();
          } else {
            const option = ctx.filteredOptions[ctx.highlightedIndex];
            if (option) ctx.toggle(option.value);
          }
          break;
        }
        case 'Escape': {
          e.preventDefault();
          if (ctx.open) ctx.handleOpenChange(false);
          break;
        }
      }
    }

    const activeDescendant =
      ctx.highlightedIndex >= 0
        ? ctx.getItemId(ctx.highlightedIndex)
        : undefined;

    const input = (
      <div ref={anchorRef as React.RefObject<HTMLDivElement>}>
        <Input.Root
          size={ctx.size}
          hasError={ctx.hasError}
          className={className}
        >
          <Input.Wrapper className='cursor-pointer'>
            <Input.Icon as={leadingIcon} />
            <Input.Input
              ref={forwardedRef}
              {...inputProps}
              role='combobox'
              aria-expanded={ctx.open}
              aria-haspopup='listbox'
              aria-controls={ctx.open ? ctx.listboxId : undefined}
              aria-activedescendant={activeDescendant}
              aria-autocomplete='list'
              autoComplete='off'
              spellCheck={false}
              value={ctx.search}
              onChange={(e) => ctx.setSearch(e.target.value)}
              onFocus={() =>
                !ctx.disabled &&
                !ctx.preview &&
                !ctx.pureFreeform &&
                ctx.handleOpenChange(true)
              }
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={ctx.disabled}
              className='cursor-pointer'
            />
            {!ctx.preview && !ctx.pureFreeform && (
              <Input.Icon
                as={trailingIcon}
                className={cn(
                  // Merged with Input.Icon's own classes, so this has to carry the
                  // colour too — tailwind-merge keeps only the last
                  // transition-property and would drop the icon's colour easing.
                  'transition-[color,rotate,transform] duration-150 ease-out',
                  ctx.open && 'rotate-180'
                )}
              />
            )}
          </Input.Wrapper>
        </Input.Root>
      </div>
    );

    if (ctx.preview || ctx.pureFreeform) return input;

    return <Popover.Anchor asChild>{input}</Popover.Anchor>;
  }
);
ComboBoxSearchTrigger.displayName = 'ComboBoxSearchTrigger';

// ─── Content ────────────────────────────────────────────────

/**
 * A search empty state names the query it failed on and points at the way
 * back to the full list, instead of a dead "No results found."
 */
function defaultEmptyMessage(search: string) {
  const query = search.trim();
  return query
    ? `No results for “${query}”. Clear the search to see every option.`
    : 'No options available.';
}

type ComboBoxContentProps = {
  /** Message shown when no options match the search. Defaults to a message naming the current query. */
  emptyMessage?: string;
  /** Message shown when the typed query is already in the selected values (creatable mode). */
  alreadyAddedMessage?: string;
  className?: string;
  children?: React.ReactNode;
};

function ComboBoxContent({
  emptyMessage,
  alreadyAddedMessage = 'Already added.',
  className,
  children,
}: ComboBoxContentProps) {
  const ctx = useComboBoxContext();
  const anchorRef = useAnchorRef();

  if (ctx.pureFreeform) return null;

  const isEmpty = ctx.filteredOptions.length === 0 && !ctx.createItem;
  const emptyText = ctx.isQueryAlreadySelected
    ? alreadyAddedMessage
    : (emptyMessage ?? defaultEmptyMessage(ctx.search));

  const items =
    children ??
    (isEmpty ? (
      <ComboBoxEmpty>{emptyText}</ComboBoxEmpty>
    ) : (
      <div className='flex flex-col gap-1'>
        {/* Existing matches first, then "Add …" (HW-755 B28) — typing "Bench"
            used to offer creating it above the existing "Benchmarking". */}
        {ctx.filteredOptions.map((option, index) => (
          <ComboBoxItem key={option.value} value={option.value} index={index} />
        ))}
        {ctx.createItem && (
          <ComboBoxCreateItem
            index={ctx.filteredOptions.length}
            item={ctx.createItem}
          />
        )}
      </div>
    ));

  const scrollArea = (
    <ScrollAreaPrimitives.Root type='auto'>
      <ScrollAreaPrimitives.Viewport
        style={{ overflowY: undefined }}
        className='max-h-[var(--combobox-content-max-height)] w-full scroll-py-2 overflow-auto p-2'
        role='listbox'
        id={ctx.listboxId}
        aria-multiselectable='true'
      >
        {items}
      </ScrollAreaPrimitives.Viewport>
      <ScrollAreaPrimitives.Scrollbar
        orientation='vertical'
        className='my-1.5 mr-0.5'
      >
        <ScrollAreaPrimitives.Thumb className='bg-bg-soft-200 !w-1 rounded' />
      </ScrollAreaPrimitives.Scrollbar>
    </ScrollAreaPrimitives.Root>
  );

  if (ctx.preview) {
    return (
      <div
        className={cn(
          // rounded-2xl matches the popover surface the same list renders in,
          // keeping the 8px padding concentric with the 8px item radius.
          'border-stroke-soft-200 overflow-hidden rounded-2xl border [--combobox-content-max-height:196px]',
          className
        )}
      >
        {scrollArea}
      </div>
    );
  }

  return (
    <Popover.Content
      align='start'
      sideOffset={8}
      collisionPadding={8}
      showArrow={false}
      onOpenAutoFocus={(e) => e.preventDefault()}
      onInteractOutside={(e) => {
        if (anchorRef.current?.contains(e.target as Node)) {
          e.preventDefault();
        }
      }}
      style={{ width: ctx.anchorWidth || undefined }}
      className={cn(
        'overflow-hidden p-0 [--combobox-content-max-height:196px]',
        className
      )}
    >
      <RemoveScroll allowPinchZoom>{scrollArea}</RemoveScroll>
    </Popover.Content>
  );
}
ComboBoxContent.displayName = 'ComboBoxContent';

// ─── Item ───────────────────────────────────────────────────

type ComboBoxItemProps = {
  /** The option value this item represents */
  value: string;
  /** Index of this item in the filtered list (auto-set when using default Content) */
  index?: number;
  /** Custom content — if omitted, renders default icon + label from options */
  children?: React.ReactNode;
  /** Show the trailing check indicator (default true). Set false when using custom indicators like checkboxes. */
  showIndicator?: boolean;
  className?: string;
  disabled?: boolean;
};

function ComboBoxItem({
  value: itemValue,
  index,
  children,
  showIndicator = true,
  className,
  disabled: disabledProp,
}: ComboBoxItemProps) {
  const ctx = useComboBoxContext();
  const itemRef = React.useRef<HTMLDivElement>(null);
  const selected = ctx.isSelected(itemValue);
  const atMax = !selected && ctx.value.length >= ctx.max;
  const option = ctx.options.find((o) => o.value === itemValue);

  const isDisabled = ctx.disabled || disabledProp || atMax;

  const resolvedIndex =
    index ?? ctx.filteredOptions.findIndex((o) => o.value === itemValue);
  const isHighlighted =
    resolvedIndex >= 0 && resolvedIndex === ctx.highlightedIndex;

  React.useEffect(() => {
    if (isHighlighted && itemRef.current) {
      itemRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [isHighlighted]);

  return (
    <div
      ref={itemRef}
      id={resolvedIndex >= 0 ? ctx.getItemId(resolvedIndex) : undefined}
      role='option'
      aria-selected={selected}
      aria-disabled={isDisabled || undefined}
      data-disabled={isDisabled || undefined}
      data-highlighted={isHighlighted || undefined}
      onClick={() => !isDisabled && ctx.toggle(itemValue)}
      onMouseEnter={() => {
        if (!isDisabled && resolvedIndex >= 0) {
          ctx.setHighlightedIndex(resolvedIndex);
        }
      }}
      className={cn(
        // rounded-lg: the menu is a 16px-radius surface with 8px of padding,
        // so a concentric item radius is 16 − 8 = 8px.
        'text-paragraph-sm text-text-strong-950 relative flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left font-medium select-none',
        'transition-[background-color] duration-150 ease-out outline-none',
        'hover:bg-bg-weak-50',
        isHighlighted && 'bg-bg-weak-50',
        isDisabled && 'text-text-disabled-300 pointer-events-none',
        showIndicator && 'pr-9',
        className
      )}
    >
      {children ?? (
        <>
          {option?.icon && <ComboBoxItemIcon as={option.icon} />}
          <span className='line-clamp-1' title={option?.label ?? itemValue}>
            {option?.label ?? itemValue}
          </span>
          {!selected && option?.trailing ? (
            <span className='absolute top-1/2 right-2 z-10 flex -translate-y-1/2'>
              {option.trailing}
            </span>
          ) : null}
        </>
      )}
      {showIndicator && <ComboBoxItemIndicator selected={selected} />}
    </div>
  );
}
ComboBoxItem.displayName = 'ComboBoxItem';

// ─── ItemIcon ───────────────────────────────────────────────

type ComboBoxItemIconProps = {
  /** Icon component or image URL string */
  as?: React.ElementType | string;
  className?: string;
} & React.HTMLAttributes<HTMLElement>;

function ComboBoxItemIcon({ as, className, ...rest }: ComboBoxItemIconProps) {
  if (typeof as === 'string') {
    return (
      <div
        className={cn(
          'h-5 w-5 shrink-0 rounded-full bg-cover bg-center bg-no-repeat',
          className
        )}
        style={{ backgroundImage: `url(${as})` }}
        {...rest}
      />
    );
  }

  const Component = as || 'div';
  return (
    <Component
      className={cn('text-text-sub-600 h-5 w-5 shrink-0', className)}
      {...rest}
    />
  );
}
ComboBoxItemIcon.displayName = 'ComboBoxItemIcon';

// ─── ItemIndicator ──────────────────────────────────────────

type ComboBoxItemIndicatorProps = {
  selected?: boolean;
  className?: string;
  children?: React.ReactNode;
};

function ComboBoxItemIndicator({
  selected,
  className,
  children,
}: ComboBoxItemIndicatorProps) {
  return (
    <span
      className={cn(
        'absolute top-1/2 right-2 flex h-5 w-5 shrink-0 -translate-y-1/2 items-center justify-center',
        // A state icon that appears and disappears — cross-fade it with
        // opacity + scale + blur rather than dropping opacity alone. The mark
        // itself (not the motion) is what carries "selected".
        'transition-[opacity,filter,scale,transform] duration-300 ease-[cubic-bezier(0.2,0,0,1)]',
        selected
          ? 'scale-100 opacity-100 blur-none'
          : 'scale-[0.25] opacity-0 blur-[4px]',
        className
      )}
    >
      {children ?? (
        <RiCheckLine aria-hidden='true' className='text-text-sub-600 h-5 w-5' />
      )}
    </span>
  );
}
ComboBoxItemIndicator.displayName = 'ComboBoxItemIndicator';

// ─── CreateItem ─────────────────────────────────────────────

function ComboBoxCreateItem({
  index,
  item,
}: {
  index: number;
  item: { value: string; label: string };
}) {
  const ctx = useComboBoxContext();
  const itemRef = React.useRef<HTMLDivElement>(null);
  const isHighlighted = index === ctx.highlightedIndex;

  React.useEffect(() => {
    if (isHighlighted && itemRef.current) {
      itemRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [isHighlighted]);

  return (
    <div
      ref={itemRef}
      id={ctx.getItemId(index)}
      role='option'
      aria-selected={false}
      data-highlighted={isHighlighted || undefined}
      onClick={() => ctx.commitCreate()}
      onMouseEnter={() => ctx.setHighlightedIndex(index)}
      className={cn(
        'text-paragraph-sm text-text-strong-950 relative flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left select-none',
        'transition-[background-color] duration-150 ease-out outline-none',
        'hover:bg-bg-weak-50',
        isHighlighted && 'bg-bg-weak-50'
      )}
    >
      <span className='line-clamp-1' title={item.label}>
        {item.label}
      </span>
    </div>
  );
}
ComboBoxCreateItem.displayName = 'ComboBoxCreateItem';

// ─── Empty ──────────────────────────────────────────────────

type ComboBoxEmptyProps = {
  className?: string;
  children?: React.ReactNode;
};

function ComboBoxEmpty({ className, children }: ComboBoxEmptyProps) {
  // Read the context loosely so Empty still renders outside a Root.
  const ctx = React.useContext(ComboBoxContext);

  return (
    <div
      className={cn(
        'text-paragraph-sm text-text-sub-600 py-6 text-center text-pretty',
        className
      )}
    >
      {children ?? defaultEmptyMessage(ctx?.search ?? '')}
    </div>
  );
}
ComboBoxEmpty.displayName = 'ComboBoxEmpty';

// ─── Tags ───────────────────────────────────────────────────

type ComboBoxTagsProps = {
  /** Tag visual variant */
  variant?: 'stroke' | 'gray';
  /** When provided and all options are selected, show a single summary tag */
  selectAllLabel?: string;
  className?: string;
};

function ComboBoxTags({
  variant = 'gray',
  selectAllLabel,
  className,
}: ComboBoxTagsProps) {
  const ctx = useComboBoxContext();

  if (ctx.preview || ctx.value.length === 0) return null;

  const selectedOptions = ctx.value.map(
    (v) => ctx.options.find((o) => o.value === v) ?? { value: v, label: v }
  );

  const showSelectAll =
    selectAllLabel &&
    ctx.options.length > 0 &&
    ctx.value.length === ctx.options.length;

  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {showSelectAll ? (
        <Tag.Root variant={variant} disabled={ctx.disabled}>
          <span>{selectAllLabel}</span>
          <Tag.DismissButton
            onClick={ctx.removeAll}
            aria-label={`Remove ${selectAllLabel}`}
          />
        </Tag.Root>
      ) : (
        selectedOptions.map((opt) => (
          <Tag.Root
            key={opt.value}
            variant={variant}
            disabled={ctx.disabled || ctx.value.length <= ctx.min}
          >
            {opt.icon &&
              (typeof opt.icon === 'string' ? (
                <Tag.Icon
                  className='rounded-full bg-cover bg-center bg-no-repeat'
                  style={{ backgroundImage: `url(${opt.icon})` }}
                />
              ) : (
                <Tag.Icon as={opt.icon} />
              ))}
            <span>{opt.label}</span>
            <Tag.DismissButton
              onClick={() => ctx.remove(opt.value)}
              aria-label={`Remove ${opt.label}`}
            />
          </Tag.Root>
        ))
      )}
    </div>
  );
}
ComboBoxTags.displayName = 'ComboBoxTags';

// ─── Composed ───────────────────────────────────────────────

type ComboBoxComposedProps = Omit<ComboBoxRootProps, 'children'> & {
  /** Leading icon component (defaults to RiSearchLine) */
  icon?: React.ElementType;
  /** Search input placeholder */
  placeholder?: string;
  /** Message shown when no options match the search */
  emptyMessage?: string;
  /** Message shown when the typed query is already in the selected values (creatable mode). */
  alreadyAddedMessage?: string;
  /** When provided and all options are selected, show a single tag with this label */
  selectAllLabel?: string;
  /** Tag visual variant for selected items */
  tagVariant?: 'stroke' | 'gray';
  /** Extra accessibility attributes for the search input (label, required, error). */
  inputProps?: ComboBoxInputProps;
};

const ComboBoxComposed = React.forwardRef<
  HTMLInputElement,
  ComboBoxComposedProps
>(
  (
    {
      icon,
      placeholder,
      emptyMessage,
      alreadyAddedMessage,
      selectAllLabel,
      tagVariant,
      inputProps,
      ...rootProps
    },
    forwardedRef
  ) => {
    return (
      <ComboBoxRoot {...rootProps}>
        <ComboBoxSearchTrigger
          ref={forwardedRef}
          leadingIcon={icon}
          placeholder={placeholder}
          inputProps={inputProps}
        />
        <ComboBoxContent
          emptyMessage={emptyMessage}
          alreadyAddedMessage={alreadyAddedMessage}
        />
        <ComboBoxTags variant={tagVariant} selectAllLabel={selectAllLabel} />
      </ComboBoxRoot>
    );
  }
);
ComboBoxComposed.displayName = 'ComboBoxComposed';

// ─── Exports ────────────────────────────────────────────────

export {
  ComboBoxRoot as Root,
  ComboBoxSearchTrigger as SearchTrigger,
  ComboBoxContent as Content,
  ComboBoxItem as Item,
  ComboBoxItemIcon as ItemIcon,
  ComboBoxItemIndicator as ItemIndicator,
  ComboBoxEmpty as Empty,
  ComboBoxTags as Tags,
  ComboBoxComposed as Composed,
  useComboBoxContext,
  type ComboBoxOption,
};
