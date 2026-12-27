'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { RiCloseLine } from '@remixicon/react';

import * as CompactButton from '@/components/ui/compact-button';
import { cn } from '@/lib/happly-ui-utils';

const DrawerRoot = DialogPrimitive.Root;
const DrawerTrigger = DialogPrimitive.Trigger;
const DrawerClose = DialogPrimitive.Close;
const DrawerPortal = DialogPrimitive.Portal;

const DrawerOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...rest }, forwardedRef) => {
  return (
    <DialogPrimitive.Overlay
      ref={forwardedRef}
      className={cn(
        // base
        'bg-overlay fixed inset-0 z-50 grid grid-cols-1 place-items-end overflow-hidden backdrop-blur-[10px]',
        // animation — the overlay is timed with the panel it carries: enter
        // 200ms, exit 150ms, ease-out both ways.
        'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-200 data-[state=open]:ease-out',
        'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-150 data-[state=closed]:ease-out',
        className
      )}
      {...rest}
    />
  );
});
DrawerOverlay.displayName = 'DrawerOverlay';

const DrawerContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    /** `bottom` is a sheet as high as its content, for phones. */
    side?: 'right' | 'bottom';
  }
>(({ className, children, side = 'right', ...rest }, forwardedRef) => {
  return (
    <DrawerPortal>
      <DrawerOverlay>
        <DialogPrimitive.Content
          ref={forwardedRef}
          aria-modal='true'
          className={cn(
            // base
            'bg-bg-white-0 w-full outline-none',
            side === 'right' &&
              'border-stroke-soft-200 h-full max-w-[400px] overflow-y-auto overscroll-contain border-l',
            side === 'bottom' &&
              'flex max-h-[85dvh] flex-col overflow-hidden rounded-t-3xl pb-[env(safe-area-inset-bottom)]',
            // animation — the exit is shorter and eases out, so closing never
            // competes for attention with whatever the user moves on to.
            'data-[state=open]:animate-in data-[state=open]:duration-200 data-[state=open]:ease-out',
            'data-[state=closed]:animate-out data-[state=closed]:duration-150 data-[state=closed]:ease-out',
            side === 'right' &&
              'data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-right-full',
            side === 'bottom' &&
              'data-[state=closed]:slide-out-to-bottom-full data-[state=open]:slide-in-from-bottom-full',
            className
          )}
          {...rest}
        >
          <div
            className={cn(
              'relative flex w-full flex-col',
              side === 'right' ? 'h-full' : 'min-h-0 flex-1'
            )}
          >
            {children}
          </div>
        </DialogPrimitive.Content>
      </DrawerOverlay>
    </DrawerPortal>
  );
});
DrawerContent.displayName = 'DrawerContent';

function DrawerHeader({
  className,
  children,
  showCloseButton = true,
  closeLabel = 'Close',
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & {
  showCloseButton?: boolean;
  /** Accessible name of the built-in close button. */
  closeLabel?: string;
}) {
  return (
    <div
      className={cn(
        'border-stroke-soft-200 flex items-center gap-3 border-b p-5',
        className
      )}
      {...rest}
    >
      {children}

      {showCloseButton && (
        <DrawerClose asChild>
          <CompactButton.Root
            variant='ghost'
            size='large'
            aria-label={closeLabel}
          >
            <CompactButton.Icon as={RiCloseLine} aria-hidden='true' />
          </CompactButton.Root>
        </DrawerClose>
      )}
    </div>
  );
}
DrawerHeader.displayName = 'DrawerHeader';

const DrawerTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...rest }, forwardedRef) => {
  return (
    <DialogPrimitive.Title
      ref={forwardedRef}
      className={cn(
        'text-label-lg text-text-strong-950 flex-1 text-balance',
        className
      )}
      {...rest}
    />
  );
});
DrawerTitle.displayName = 'DrawerTitle';

function DrawerBody({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex-1', className)} {...rest}>
      {children}
    </div>
  );
}
DrawerBody.displayName = 'DrawerBody';

function DrawerFooter({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'border-stroke-soft-200 flex items-center gap-4 border-t p-5',
        className
      )}
      {...rest}
    />
  );
}
DrawerFooter.displayName = 'DrawerFooter';

export {
  DrawerRoot as Root,
  DrawerTrigger as Trigger,
  DrawerClose as Close,
  DrawerContent as Content,
  DrawerHeader as Header,
  DrawerTitle as Title,
  DrawerBody as Body,
  DrawerFooter as Footer,
};
