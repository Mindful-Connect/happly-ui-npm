'use client';

import * as React from 'react';
import * as ScrollAreaPrimitives from '@radix-ui/react-scroll-area';
import * as SelectPrimitives from '@radix-ui/react-select';
import { Slottable } from '@radix-ui/react-slot';
import { RiArrowDownSLine, RiCheckLine } from '@remixicon/react';

import { useFormField } from '@/lib/form-field-context';
import { cn } from '@/lib/happly-ui-utils';
import { useFormFieldBinding } from '@/lib/use-form-field-binding';
import type { PolymorphicComponentProps } from '@/lib/polymorphic';
import { tv, type VariantProps } from '@/lib/tv';

export const selectVariants = tv({
  slots: {
    triggerRoot: [
      // base — #CACFD8 edge: #EAECF0 is 1.18:1 on white (HW-756 U29)
      'group/trigger min-w-0 shrink-0 bg-bg-white-0 shadow-regular-xs outline-none ring-1 ring-inset ring-stroke-soft-200',
      'text-paragraph-sm text-text-strong-950',
      'flex items-center text-left',
      'transition-[background-color,color,box-shadow] duration-150 ease-out',
      'cursor-pointer',
      // hover
      'hover:bg-bg-weak-50 hover:ring-transparent hover:shadow-none',
      // hover override inside section toggle (bg-weak-50 clashes with toggle bg)
      '[[data-section-toggle-open]_&]:hover:bg-bg-white-0 [[data-section-toggle-open]_&]:hover:ring-stroke-soft-200',
      // focus (focus-visible only: the trigger takes DOM focus on every mouse
      // click and after the menu closes — a ring there reads as stuck)
      'focus:outline-none',
      'focus-visible:shadow-button-important-focus focus-visible:ring-stroke-strong-950',
      'focus-visible:text-text-strong-950 data-[placeholder]:focus-visible:text-text-strong-950',
      // open (maintain focus appearance when dropdown is open and DOM focus moves to content)
      'data-[state=open]:shadow-button-important-focus data-[state=open]:ring-stroke-strong-950',
      'data-[state=open]:text-text-strong-950 data-[placeholder]:data-[state=open]:text-text-strong-950',
      // disabled
      'disabled:pointer-events-none disabled:bg-bg-weak-50 disabled:text-text-disabled-300 disabled:shadow-none disabled:ring-transparent data-[placeholder]:disabled:text-text-disabled-300',
      // placeholder state
      'data-[placeholder]:text-text-sub-600',
    ],
    triggerArrow: [
      // base
      'ml-auto w-5 h-5 shrink-0',
      'transition-[color] duration-150 ease-out',
      // placeholder state
      'group-data-[placeholder]/trigger:text-text-soft-400',
      // filled state
      'text-text-sub-600',
      // hover
      'group-hover/trigger:text-text-sub-600 group-data-[placeholder]/trigger:group-hover:text-text-sub-600',
      // focus
      'group-focus-visible/trigger:text-text-strong-950 group-data-[placeholder]/trigger:group-focus-visible/trigger:text-text-strong-950',
      // disabled
      'group-disabled/trigger:text-text-disabled-300 group-data-[placeholder]/trigger:group-disabled/trigger:text-text-disabled-300',
      // open
      'group-data-[state=open]/trigger:rotate-180 group-data-[state=open]/trigger:text-text-strong-950',
    ],
    triggerIcon: [
      // base
      'h-5 w-auto min-w-0 shrink-0 object-contain text-text-sub-600',
      'transition-[color,opacity] duration-150 ease-out',
      // placeholder state
      'group-data-[placeholder]/trigger:text-text-soft-400',
      // hover
      'group-hover/trigger:text-text-sub-600 group-data-[placeholder]/trigger:group-hover:text-text-sub-600',
      // disabled
      'group-disabled/trigger:text-text-disabled-300 group-data-[placeholder]/trigger:group-disabled/trigger:text-text-disabled-300',
      'group-disabled/trigger:[&:not(.remixicon)]:opacity-[.48]',
    ],
    selectItemIcon: [
      'w-5 h-5 shrink-0 bg-[length:1.25rem] text-text-sub-600',
      // disabled
      '[[data-disabled]_&:not(.remixicon)]:opacity-[.48] [[data-disabled]_&]:text-text-disabled-300',
    ],
  },
  variants: {
    size: {
      medium: {},
      small: {},
      xsmall: {},
    },
    variant: {
      default: {
        triggerRoot: 'w-full',
      },
      compact: {
        triggerRoot: 'w-auto',
      },
      compactForInput: {
        triggerRoot: [
          // base
          'w-auto rounded-none shadow-none ring-0',
          // focus
          'focus-visible:bg-bg-weak-50 focus-visible:shadow-none focus-visible:ring-0 focus-visible:ring-transparent',
          // open
          'data-[state=open]:bg-bg-weak-50 data-[state=open]:shadow-none data-[state=open]:ring-0 data-[state=open]:ring-transparent',
        ],
      },
      inline: {
        triggerRoot: [
          // base
          'h-5 min-h-5 w-auto gap-0 rounded-none bg-transparent p-0 text-text-sub-600 shadow-none ring-0',
          // hover
          'hover:bg-transparent hover:text-text-strong-950',
          // focus
          'focus-visible:shadow-none focus-visible:ring-0 focus-visible:text-text-strong-950 focus-visible:underline focus-visible:underline-offset-2 focus-visible:decoration-stroke-strong-950',
          // open
          'data-[state=open]:shadow-none data-[state=open]:ring-0 data-[state=open]:text-text-strong-950 data-[state=open]:underline data-[state=open]:underline-offset-2 data-[state=open]:decoration-stroke-strong-950',
        ],
        triggerIcon: [
          // base
          'mr-1.5 text-text-soft-400',
          // hover
          'group-hover/trigger:text-text-sub-600',
          // open
          'group-data-[state=open]/trigger:text-text-sub-600',
        ],
        triggerArrow: [
          // base
          'ml-0.5',
          // hover
          'group-hover/trigger:text-text-strong-950',
          // open
          'group-data-[state=open]/trigger:text-text-strong-950',
        ],
        selectItemIcon:
          'text-text-soft-400 group-hover/trigger:text-text-sub-600',
      },
    },
    hasError: {
      true: {
        triggerRoot: [
          // base
          'ring-error-base',
          // focus
          'focus-visible:shadow-button-error-focus focus-visible:ring-error-base',
          // open
          'data-[state=open]:shadow-button-error-focus data-[state=open]:ring-error-base',
        ],
      },
    },
  },
  compoundVariants: [
    // default
    {
      size: 'medium',
      variant: 'default',
      class: {
        triggerRoot: 'h-10 min-h-10 gap-2 rounded-lg pl-3 pr-2.5',
      },
    },
    {
      size: 'small',
      variant: 'default',
      class: {
        triggerRoot: 'h-9 min-h-9 gap-2 rounded-lg pl-2.5 pr-2',
      },
    },
    {
      size: 'xsmall',
      variant: 'default',
      class: {
        triggerRoot: 'h-8 min-h-8 gap-1.5 rounded-lg pl-2 pr-1.5',
      },
    },
    // compact
    {
      size: 'medium',
      variant: 'compact',
      class: {
        triggerRoot: 'h-10 gap-1 rounded-lg pl-3 pr-2.5',
        triggerIcon: '-ml-0.5',
      },
    },
    {
      size: 'small',
      variant: 'compact',
      class: {
        triggerRoot: 'h-9 gap-1 rounded-lg pl-3 pr-2',
        triggerIcon: '-ml-0.5',
      },
    },
    {
      size: 'xsmall',
      variant: 'compact',
      class: {
        triggerRoot: 'h-8 gap-0.5 rounded-lg pl-2.5 pr-1.5',
        triggerIcon: '-ml-0.5 w-4 h-4',
        selectItemIcon: 'w-4 h-4 bg-[length:1rem]',
      },
    },
    // compactForInput
    {
      size: 'medium',
      variant: 'compactForInput',
      class: {
        triggerRoot: 'pl-2.5 pr-2',
        triggerIcon: 'mr-2',
        triggerArrow: 'ml-0.5',
      },
    },
    {
      size: 'small',
      variant: 'compactForInput',
      class: {
        triggerRoot: 'px-2',
        triggerIcon: 'mr-2',
        triggerArrow: 'ml-0.5',
      },
    },
    {
      size: 'xsmall',
      variant: 'compactForInput',
      class: {
        triggerRoot: 'pl-2 pr-1.5',
        triggerIcon: 'mr-1.5 w-4 h-4',
        triggerArrow: 'ml-0.5',
        selectItemIcon: 'w-4 h-4 bg-[length:1rem]',
      },
    },
  ],
  defaultVariants: {
    variant: 'default',
    size: 'medium',
  },
});

type SelectContextType = Pick<
  VariantProps<typeof selectVariants>,
  'variant' | 'size' | 'hasError'
> & { readOnly?: boolean };

const SelectContext = React.createContext<SelectContextType>({
  size: 'medium',
  variant: 'default',
  hasError: false,
  readOnly: false,
});

const useSelectContext = () => React.useContext(SelectContext);

const SelectRoot = ({
  size = 'medium',
  variant = 'default',
  hasError,
  readOnly,
  value: valueProp,
  onValueChange: onValueChangeProp,
  ...rest
}: React.ComponentProps<typeof SelectPrimitives.Root> & SelectContextType) => {
  const formField = useFormField();
  const resolvedHasError = hasError ?? formField.hasError;
  const binding = useFormFieldBinding<string>();

  // Priority: explicit props > RHF binding > undefined (Radix uncontrolled)
  const resolvedValue = valueProp !== undefined ? valueProp : binding?.value;
  const resolvedOnValueChange = onValueChangeProp ?? binding?.onChange;

  const { onOpenChange, ...rootRest } = rest;
  const handleOpenChange = React.useCallback(
    (open: boolean) => {
      onOpenChange?.(open);
      if (!open) formField.onBlur?.();
    },
    [onOpenChange, formField]
  );

  return (
    <SelectContext.Provider
      value={{ size, variant, hasError: resolvedHasError, readOnly }}
    >
      <SelectPrimitives.Root
        value={resolvedValue}
        onValueChange={resolvedOnValueChange}
        onOpenChange={handleOpenChange}
        {...rootRest}
      />
    </SelectContext.Provider>
  );
};
SelectRoot.displayName = 'SelectRoot';

const SelectGroup = SelectPrimitives.Group;
SelectGroup.displayName = 'SelectGroup';

const SelectValue = SelectPrimitives.Value;
SelectValue.displayName = 'SelectValue';

const SelectSeparator = SelectPrimitives.Separator;
SelectSeparator.displayName = 'SelectSeparator';

const SelectGroupLabel = SelectPrimitives.Label;
SelectGroupLabel.displayName = 'SelectGroupLabel';

const SelectTrigger = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitives.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitives.Trigger>
>(
  (
    { className, children, 'aria-describedby': ariaDescribedBy, ...rest },
    forwardedRef
  ) => {
    const { size, variant, hasError, readOnly } = useSelectContext();
    const formField = useFormField();
    // The field's hint/error is announced with the trigger, alongside any
    // description the consumer passed in.
    const resolvedDescribedBy =
      [ariaDescribedBy, formField.describedBy].filter(Boolean).join(' ') ||
      undefined;

    const { triggerRoot, triggerArrow } = selectVariants({
      size,
      variant,
      hasError,
    });

    return (
      <SelectPrimitives.Trigger
        ref={forwardedRef}
        className={cn(
          triggerRoot({ class: className }),
          readOnly && 'pointer-events-none'
        )}
        aria-invalid={hasError || undefined}
        tabIndex={readOnly ? -1 : undefined}
        aria-readonly={readOnly || undefined}
        aria-describedby={resolvedDescribedBy}
        aria-required={formField.required || undefined}
        {...rest}
      >
        <Slottable>{children}</Slottable>
        <SelectPrimitives.Icon asChild>
          <RiArrowDownSLine className={triggerArrow()} />
        </SelectPrimitives.Icon>
      </SelectPrimitives.Trigger>
    );
  }
);
SelectTrigger.displayName = 'SelectTrigger';

function TriggerIcon<T extends React.ElementType = 'div'>({
  as,
  className,
  ...rest
}: PolymorphicComponentProps<T>) {
  const Component = as || 'div';

  const { size, variant, hasError } = useSelectContext();
  const { triggerIcon } = selectVariants({ size, variant, hasError });

  return <Component className={triggerIcon({ class: className })} {...rest} />;
}
TriggerIcon.displayName = 'SelectTriggerIcon';

const SelectContent = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitives.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitives.Content>
>(
  (
    {
      className,
      position = 'popper',
      children,
      sideOffset = 8,
      collisionPadding = 8,
      ...rest
    },
    forwardedRef
  ) => (
    <SelectPrimitives.Portal>
      <SelectPrimitives.Content
        ref={forwardedRef}
        className={cn(
          // base
          'bg-bg-white-0 shadow-regular-md ring-stroke-soft-200 pointer-events-auto relative z-50 overflow-hidden rounded-2xl py-2 ring-1 ring-inset',
          // widths
          'max-w-[max(var(--radix-select-trigger-width),320px)] min-w-[var(--radix-select-trigger-width)]',
          // heights — the list's cap is a variable so one Select can raise it
          // from Content's className
          'max-h-[var(--radix-select-content-available-height)] [--select-content-max-height:196px]',
          // animation — the exit is shorter and softer than the enter, matching
          // popover/dropdown/drawer/tooltip. Attention is already moving to the
          // chosen value by the time the menu closes.
          // NOTE: Radix's Select.Content has no Presence wrapper — on close it
          // moves straight to a detached fragment, so the `data-[state=closed]`
          // half never runs today. Kept so the values are already right if the
          // content is ever force-mounted; see the sweep notes.
          'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-200 data-[state=open]:ease-out',
          'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-150 data-[state=closed]:ease-out',
          'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
          'data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2',
          className
        )}
        sideOffset={sideOffset}
        position={position}
        collisionPadding={collisionPadding}
        {...rest}
      >
        <ScrollAreaPrimitives.Root type='auto'>
          <SelectPrimitives.Viewport asChild>
            <ScrollAreaPrimitives.Viewport
              style={{ overflowY: undefined }}
              // Capped by the space the popper has too (less Content's py-2), so a
              // raised cap scrolls on a short screen instead of being clipped.
              className='max-h-[min(var(--select-content-max-height),calc(var(--radix-select-content-available-height)_-_1rem))] w-full scroll-py-2 overflow-auto px-2'
            >
              {children}
            </ScrollAreaPrimitives.Viewport>
          </SelectPrimitives.Viewport>
          <ScrollAreaPrimitives.Scrollbar orientation='vertical'>
            <ScrollAreaPrimitives.Thumb className='bg-bg-soft-200 !w-1 rounded' />
          </ScrollAreaPrimitives.Scrollbar>
        </ScrollAreaPrimitives.Root>
      </SelectPrimitives.Content>
    </SelectPrimitives.Portal>
  )
);
SelectContent.displayName = 'SelectContent';

const SelectItem = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitives.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitives.Item>
>(({ className, children, ...rest }, forwardedRef) => {
  const { size } = useSelectContext();

  return (
    <SelectPrimitives.Item
      ref={forwardedRef}
      className={cn(
        // base
        'group text-paragraph-sm text-text-strong-950 relative cursor-pointer rounded-lg p-2 pr-9 select-none',
        'flex items-center gap-2 transition-[background-color,color] duration-150 ease-out',
        // disabled
        'data-[disabled]:text-text-disabled-300 data-[disabled]:pointer-events-none',
        // hover, focus
        'data-[highlighted]:bg-bg-weak-50 outline-none',
        {
          'gap-1.5 pr-[34px]': size === 'xsmall',
        },
        className
      )}
      {...rest}
    >
      <SelectPrimitives.ItemText asChild>
        <span
          className={cn(
            // base
            'flex flex-1 items-center gap-2',
            // disabled
            'group-data-[disabled]:text-text-disabled-300',
            {
              'gap-1.5': size === 'xsmall',
            }
          )}
        >
          {typeof children === 'string' ? (
            // The label clamps to one line — keep the full value reachable.
            <span className='line-clamp-1' title={children}>
              {children}
            </span>
          ) : (
            children
          )}
        </span>
      </SelectPrimitives.ItemText>
      <SelectPrimitives.ItemIndicator asChild>
        <RiCheckLine className='text-text-sub-600 absolute top-1/2 right-2 h-5 w-5 shrink-0 -translate-y-1/2' />
      </SelectPrimitives.ItemIndicator>
    </SelectPrimitives.Item>
  );
});
SelectItem.displayName = 'SelectItem';

function SelectItemIcon<T extends React.ElementType>({
  as,
  className,
  ...rest
}: PolymorphicComponentProps<T>) {
  const { size, variant } = useSelectContext();
  const { selectItemIcon } = selectVariants({ size, variant });

  const Component = as || 'div';

  return (
    <Component className={selectItemIcon({ class: className })} {...rest} />
  );
}

export {
  SelectRoot as Root,
  SelectContent as Content,
  SelectGroup as Group,
  SelectGroupLabel as GroupLabel,
  SelectItem as Item,
  SelectItemIcon as ItemIcon,
  SelectSeparator as Separator,
  SelectTrigger as Trigger,
  TriggerIcon,
  SelectValue as Value,
};
