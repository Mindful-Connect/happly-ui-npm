'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';

import type { PolymorphicComponentProps } from '@/lib/polymorphic';
import { recursiveCloneChildren } from '@/lib/recursive-clone-children';
import { tv, type VariantProps } from '@/lib/tv';
import * as Loader from '@/components/ui/loader';

const BUTTON_ROOT_NAME = 'ButtonRoot';
const BUTTON_ICON_NAME = 'ButtonIcon';

/** Nothing but icons: no label, and no component that may render one. */
function isIconOnly(node: React.ReactNode): boolean {
  const parts = React.Children.toArray(node);
  return (
    parts.length > 0 &&
    parts.every(
      (part) =>
        React.isValidElement<React.PropsWithChildren>(part) &&
        (part.type === ButtonIcon ||
          part.type === 'svg' ||
          (part.type === React.Fragment && isIconOnly(part.props.children)))
    )
  );
}

// Tactile press feedback. Disable per-instance with the `static` prop.
const PRESS_SCALE = 'active:[&:not(:disabled)]:scale-[0.96]';

/** Working: the label steps up and out, the spinner and the word come in
 *  behind it. Seen at once and done in a quarter of a second, so it is there
 *  even when the answer is quick. */
function ButtonLoadingContent({
  children,
  loadingText = 'Loading',
}: {
  children: React.ReactNode;
  loadingText?: string;
}) {
  // Icon-only button: just the spinner, there is no label to swap.
  if (isIconOnly(children)) {
    return (
      <>
        <span className='sr-only'>{loadingText}</span>
        <Loader.Root size={14} color='current' aria-hidden='true' />
      </>
    );
  }

  return (
    // Both share one cell, so the button is never narrower than its label.
    <span className='grid items-center justify-items-center overflow-hidden py-0.5'>
      {/* The one thing a screen reader hears; the rest only shows it. The
          Loader's own role="status" would say it a second time. */}
      <span className='sr-only'>{loadingText}</span>
      <span
        aria-hidden='true'
        className='col-start-1 row-start-1 inline-flex animate-[btn-label-out_150ms_cubic-bezier(0.16,1,0.3,1)] items-center gap-3 opacity-0'
      >
        {children}
      </span>
      <span
        aria-hidden='true'
        className='col-start-1 row-start-1 inline-flex animate-[btn-busy-in_220ms_cubic-bezier(0.16,1,0.3,1)_40ms_backwards] items-center gap-1.5 motion-reduce:animate-none'
      >
        <Loader.Root size={14} color='current' />
        <span>
          {loadingText}
          {[1, 2, 3].map((dot) => (
            <span
              key={dot}
              style={{ animation: `btn-dot-${dot} 2s ease-in-out infinite` }}
            >
              .
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}

export const buttonVariants = tv({
  slots: {
    root: [
      // base
      'group relative inline-flex items-center justify-center whitespace-nowrap outline-none',
      'transition-[background-color,color,box-shadow,scale,width,transform] duration-150 ease-out [interpolate-size:allow-keywords]',
      // focus
      'focus:outline-none',
      // Keyboard focus (HW-756 B2): the variant focus shadows are a 2px band
      // of the variant colour at 10-16%, about 1.1:1 on white, so a focused
      // button looked unfocused. Every variant also draws a 2px
      // stroke-strong-950 outline 2px out, over that band and past the
      // shadow's white gap; the member app uses the same ring.
      // :focus-visible only, so a mouse click shows nothing new.
      'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stroke-strong-950',
      // disabled
      'disabled:pointer-events-none disabled:bg-bg-weak-50 disabled:text-text-disabled-300 disabled:ring-transparent',
    ],
    icon: [
      // base
      'flex w-5 h-5 shrink-0 items-center justify-center',
    ],
  },
  variants: {
    variant: {
      primary: {},
      neutral: {},
      error: {},
      warning: {},
      success: {},
    },
    mode: {
      filled: {},
      stroke: {
        root: 'ring-1 ring-inset',
      },
      lighter: {
        root: 'ring-1 ring-inset',
      },
      ghost: {
        root: 'ring-1 ring-inset',
      },
    },
    size: {
      // Radius 8 at both heights (40 default, 32 compact): 10 was off the
      // 8/12/16/20/full scale (HW-756 U28).
      medium: {
        root: 'h-10 gap-3 rounded-lg px-3.5 text-label-sm',
        icon: '-mx-1',
      },
      small: {
        root: 'h-9 gap-3 rounded-lg px-3 text-label-sm',
        icon: '-mx-1',
      },
      xsmall: {
        root: 'h-8 gap-2.5 rounded-lg px-2.5 text-label-sm',
        icon: '-mx-1',
      },
      xxsmall: {
        root: 'h-7 gap-2.5 rounded-lg px-2 text-label-sm',
        icon: '-mx-1',
      },
    },
  },
  compoundVariants: [
    //#region variant=primary
    {
      variant: 'primary',
      mode: 'filled',
      class: {
        root: [
          // base
          'bg-primary-base text-primary-contrast',
          // hover
          'hover:bg-primary-hover',
          // focus
          'focus-visible:shadow-button-primary-focus',
        ],
      },
    },
    {
      variant: 'primary',
      mode: 'stroke',
      class: {
        root: [
          // base
          'bg-bg-white-0 text-primary-base ring-primary-base',
          // hover
          'hover:bg-primary-alpha-10 hover:ring-transparent',
          // focus
          'focus-visible:shadow-button-primary-focus',
        ],
      },
    },
    {
      variant: 'primary',
      mode: 'lighter',
      class: {
        root: [
          // base
          'bg-primary-alpha-10 text-primary-base ring-transparent',
          // hover
          'hover:bg-bg-white-0 hover:ring-primary-base',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:shadow-button-primary-focus focus-visible:ring-primary-base',
        ],
      },
    },
    {
      variant: 'primary',
      mode: 'ghost',
      class: {
        root: [
          // base
          'bg-transparent text-primary-base ring-transparent',
          // hover
          'hover:bg-primary-alpha-10',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:shadow-button-primary-focus focus-visible:ring-primary-base',
        ],
      },
    },
    //#endregion

    //#region variant=neutral
    {
      variant: 'neutral',
      mode: 'filled',
      class: {
        root: [
          // base
          'bg-bg-strong-950 text-text-white-0',
          // hover
          'hover:bg-bg-surface-800',
          // focus
          'focus-visible:shadow-button-important-focus',
        ],
      },
    },
    {
      variant: 'neutral',
      mode: 'stroke',
      class: {
        root: [
          // base
          'bg-bg-white-0 text-text-sub-600 shadow-regular-xs ring-stroke-soft-200',
          // hover
          'hover:bg-bg-weak-50 hover:text-text-strong-950 hover:shadow-none hover:ring-transparent',
          // focus
          'focus-visible:text-text-strong-950 focus-visible:shadow-button-important-focus focus-visible:ring-stroke-strong-950',
        ],
      },
    },
    {
      variant: 'neutral',
      mode: 'lighter',
      class: {
        root: [
          // base
          'bg-bg-weak-50 text-text-sub-600 ring-transparent',
          // hover
          'hover:bg-bg-white-0 hover:text-text-strong-950 hover:shadow-regular-xs hover:ring-stroke-soft-200',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:text-text-strong-950 focus-visible:shadow-button-important-focus focus-visible:ring-stroke-strong-950',
        ],
      },
    },
    {
      variant: 'neutral',
      mode: 'ghost',
      class: {
        root: [
          // base
          'bg-transparent text-text-sub-600 ring-transparent',
          // hover
          'hover:bg-bg-weak-50 hover:text-text-strong-950',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:text-text-strong-950 focus-visible:shadow-button-important-focus focus-visible:ring-stroke-strong-950',
        ],
      },
    },
    //#endregion

    //#region variant=error
    {
      variant: 'error',
      mode: 'filled',
      class: {
        root: [
          // base
          'bg-error-base text-error-contrast',
          // hover
          'hover:bg-error-darker',
          // focus
          'focus-visible:shadow-button-error-focus',
        ],
      },
    },
    {
      variant: 'error',
      mode: 'stroke',
      class: {
        root: [
          // base
          'bg-bg-white-0 text-error-darker ring-error-base',
          // hover
          'hover:bg-error-alpha-10 hover:ring-transparent',
          // focus
          'focus-visible:shadow-button-error-focus',
        ],
      },
    },
    {
      variant: 'error',
      mode: 'lighter',
      class: {
        root: [
          // base
          'bg-error-alpha-10 text-error-darker ring-transparent',
          // hover
          'hover:bg-bg-white-0 hover:ring-error-base',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:shadow-button-error-focus focus-visible:ring-error-base',
        ],
      },
    },
    {
      variant: 'error',
      mode: 'ghost',
      class: {
        root: [
          // base
          'bg-transparent text-error-darker ring-transparent',
          // hover
          'hover:bg-error-alpha-10',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:shadow-button-error-focus focus-visible:ring-error-base',
        ],
      },
    },
    //#endregion

    //#region variant=warning
    {
      variant: 'warning',
      mode: 'filled',
      class: {
        root: [
          // base
          'bg-warning-base text-warning-contrast',
          // hover
          'hover:bg-warning-darker',
          // focus
          'focus-visible:shadow-button-warning-focus',
        ],
      },
    },
    {
      variant: 'warning',
      mode: 'stroke',
      class: {
        root: [
          // base
          'bg-bg-white-0 text-warning-base ring-warning-base',
          // hover
          'hover:bg-warning-alpha-10 hover:ring-transparent',
          // focus
          'focus-visible:shadow-button-warning-focus',
        ],
      },
    },
    {
      variant: 'warning',
      mode: 'lighter',
      class: {
        root: [
          // base
          'bg-warning-alpha-10 text-warning-base ring-transparent',
          // hover
          'hover:bg-bg-white-0 hover:ring-warning-base',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:shadow-button-warning-focus focus-visible:ring-warning-base',
        ],
      },
    },
    {
      variant: 'warning',
      mode: 'ghost',
      class: {
        root: [
          // base
          'bg-transparent text-warning-base ring-transparent',
          // hover
          'hover:bg-warning-alpha-10',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:shadow-button-warning-focus focus-visible:ring-warning-base',
        ],
      },
    },
    //#endregion

    //#region variant=success
    {
      variant: 'success',
      mode: 'filled',
      class: {
        root: [
          // base
          'bg-success-base text-success-contrast',
          // hover
          'hover:bg-success-darker',
          // focus
          'focus-visible:shadow-button-success-focus',
        ],
      },
    },
    {
      variant: 'success',
      mode: 'stroke',
      class: {
        root: [
          // base
          'bg-bg-white-0 text-success-base ring-success-base',
          // hover
          'hover:bg-success-alpha-10 hover:ring-transparent',
          // focus
          'focus-visible:shadow-button-success-focus',
        ],
      },
    },
    {
      variant: 'success',
      mode: 'lighter',
      class: {
        root: [
          // base
          'bg-success-alpha-10 text-success-base ring-transparent',
          // hover
          'hover:bg-bg-white-0 hover:ring-success-base',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:shadow-button-success-focus focus-visible:ring-success-base',
        ],
      },
    },
    {
      variant: 'success',
      mode: 'ghost',
      class: {
        root: [
          // base
          'bg-transparent text-success-base ring-transparent',
          // hover
          'hover:bg-success-alpha-10',
          // focus
          'focus-visible:bg-bg-white-0 focus-visible:shadow-button-success-focus focus-visible:ring-success-base',
        ],
      },
    },
    //#endregion
  ],
  defaultVariants: {
    variant: 'primary',
    mode: 'filled',
    size: 'medium',
  },
});

type ButtonSharedProps = VariantProps<typeof buttonVariants>;

type ButtonRootProps = VariantProps<typeof buttonVariants> &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
    loading?: boolean;
    loadingText?: string;
    /** Disables the scale-on-press feedback. */
    static?: boolean;
  };

const ButtonRoot = React.forwardRef<HTMLButtonElement, ButtonRootProps>(
  (
    {
      children,
      variant,
      mode,
      size,
      asChild,
      loading,
      loadingText,
      className,
      disabled,
      static: isStatic,
      onClickCapture,
      ...rest
    },
    forwardedRef
  ) => {
    const uniqueId = React.useId();
    const Component = asChild ? Slot : 'button';
    const { root } = buttonVariants({ variant, mode, size });

    const sharedProps: ButtonSharedProps = {
      variant,
      mode,
      size,
    };

    const extendedChildren = recursiveCloneChildren(
      children as React.ReactElement[],
      sharedProps,
      [BUTTON_ICON_NAME],
      uniqueId,
      asChild
    );

    // The loading treatment replaces the button's *content*, never the element
    // it is rendered as. With `asChild`, Radix Slot merges this component's
    // props onto whatever single element it receives — hand it
    // `ButtonLoadingContent` (a function component that ignores props) and the
    // slotted `<a>` disappears along with its href, its handlers and every
    // class the button contributed. So keep the child and swap the content
    // *inside* it instead.
    let content: React.ReactNode;
    if (!loading) {
      content = extendedChildren;
    } else if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<{
        children?: React.ReactNode;
      }>;
      content = React.cloneElement(
        child,
        undefined,
        <ButtonLoadingContent loadingText={loadingText}>
          {child.props.children}
        </ButtonLoadingContent>
      );
    } else {
      content = (
        <ButtonLoadingContent loadingText={loadingText}>
          {children}
        </ButtonLoadingContent>
      );
    }

    return (
      <Component
        ref={forwardedRef}
        className={root({
          class: [
            !isStatic && PRESS_SCALE,
            loading &&
              'bg-bg-weak-50 text-text-disabled-300 pointer-events-none shadow-none ring-transparent',
            className,
          ],
        })}
        disabled={disabled}
        aria-disabled={loading || undefined}
        aria-busy={loading || undefined}
        // `pointer-events-none` only stops the mouse. The button stays in the
        // tab order while loading (that is the point of `aria-disabled`), so
        // Enter and Space would still fire a second submit — block activation
        // here instead.
        //
        // It has to be the capture phase. With `asChild`, Radix Slot composes
        // handlers child-first, so a bubble-phase guard on this element runs
        // *after* the child's own `onClick` has already submitted. Stopping
        // propagation while capturing takes the native event out of play
        // before any bubble-phase handler — ours, the child's, or a parent's.
        onClickCapture={(event: React.MouseEvent<HTMLButtonElement>) => {
          if (loading) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          onClickCapture?.(event);
        }}
        {...rest}
      >
        {content}
      </Component>
    );
  }
);
ButtonRoot.displayName = BUTTON_ROOT_NAME;

function ButtonIcon<T extends React.ElementType>({
  variant,
  mode,
  size,
  as,
  className,
  ...rest
}: PolymorphicComponentProps<T, ButtonSharedProps>) {
  const Component = as || 'div';
  const { icon } = buttonVariants({ mode, variant, size });

  return <Component className={icon({ class: className })} {...rest} />;
}
ButtonIcon.displayName = BUTTON_ICON_NAME;

type ButtonComposedProps = React.ComponentPropsWithoutRef<typeof ButtonRoot> & {
  leadingIcon?: React.ElementType;
  trailingIcon?: React.ElementType;
};

const ButtonComposed = React.forwardRef<HTMLButtonElement, ButtonComposedProps>(
  (
    { children, leadingIcon: LeadingIcon, trailingIcon: TrailingIcon, ...rest },
    forwardedRef
  ) => {
    return (
      <ButtonRoot ref={forwardedRef} {...rest}>
        {LeadingIcon && <ButtonIcon as={LeadingIcon} />}
        {children}
        {TrailingIcon && <ButtonIcon as={TrailingIcon} />}
      </ButtonRoot>
    );
  }
);
ButtonComposed.displayName = 'ButtonComposed';

export {
  ButtonRoot as Root,
  ButtonIcon as Icon,
  ButtonComposed as Composed,
  ButtonComposed as Button,
};
