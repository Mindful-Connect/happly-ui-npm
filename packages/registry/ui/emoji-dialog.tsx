'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { RiCloseLine } from '@remixicon/react';
import { motion, useReducedMotion } from 'framer-motion';

import { tv, type VariantProps } from '@/lib/tv';
import { cn } from '@/lib/happly-ui-utils';
import { getMemojiUrl, PERSONS, POSTURES } from '@/lib/memoji';
import type {
  MemojiConfig,
  Gender,
  Person,
  SkinTone,
  Posture,
} from '@/lib/memoji';

// Animation spring configs
// Timing source for every entrance in this file. framer-motion ignores a
// `duration` passed alongside stiffness/damping/mass ("stiffness/damping/mass
// overrides duration/bounce" — motion-dom `getSpringOptions`), so the springs
// below carry no duration; these three numbers are what to tune.
// ζ = 22 / (2·√(180·0.6)) ≈ 1.06 — critically damped, i.e. no bounce.
const entrySpring = {
  type: 'spring',
  stiffness: 180,
  damping: 22,
  mass: 0.6,
} as const;

// Entrance ladder: one semantic chunk every ~100–120ms, decoration last, so
// nothing lands on top of anything else.
const ENTER_DELAY = {
  glassCircle: 0,
  memoji: 0.12,
  header: 0.25,
  footer: 0.35,
  bubble: 0.45,
} as const;

// 7 hardcoded floating satellite memojis
const FLOATING_MEMOJIS = [
  {
    memoji: {
      gender: 'female' as const,
      person: 'ezra' as const,
      skinTone: 'black' as const,
      posture: 'victory-22' as const,
    },
    gradient: 'linear-gradient(135deg, #FFD6D6 0%, #FFBCBC 100%)',
    top: '9%',
    left: '5%',
    size: 49,
  },
  {
    memoji: {
      gender: 'male' as const,
      person: 'chris' as const,
      skinTone: 'white' as const,
      posture: 'fisting-24' as const,
    },
    gradient: 'linear-gradient(135deg, #E8DFF5 0%, #D5C8EE 100%)',
    top: '24%',
    left: '21%',
    size: 40,
  },
  {
    memoji: {
      gender: 'male' as const,
      person: 'krishna' as const,
      skinTone: 'white' as const,
      posture: 'happy-1' as const,
    },
    gradient: 'linear-gradient(135deg, #FFD6D6 0%, #FFBCBC 100%)',
    top: '58%',
    left: '5%',
    size: 32,
  },
  {
    memoji: {
      gender: 'male' as const,
      person: 'donald' as const,
      skinTone: 'white' as const,
      posture: 'thinking-28' as const,
    },
    gradient: 'linear-gradient(135deg, #C8F0E6 0%, #A8E6D4 100%)',
    top: '72%',
    left: '22%',
    size: 42,
  },
  {
    memoji: {
      gender: 'male' as const,
      person: 'george' as const,
      skinTone: 'white' as const,
      posture: 'happy-1' as const,
    },
    gradient: 'linear-gradient(135deg, #D6EAFF 0%, #BCD8FF 100%)',
    top: '11%',
    left: '74%',
    size: 31,
  },
  {
    memoji: {
      gender: 'male' as const,
      person: 'mattew' as const,
      skinTone: 'white' as const,
      posture: 'like-20' as const,
    },
    gradient: 'linear-gradient(135deg, #FFE4CC 0%, #FFD4B0 100%)',
    top: '29%',
    left: '83%',
    size: 54,
  },
  {
    memoji: {
      gender: 'female' as const,
      person: 'ishanvi' as const,
      skinTone: 'white' as const,
      posture: 'victory-22' as const,
    },
    gradient: 'linear-gradient(135deg, #FFD6E8 0%, #FFBCD5 100%)',
    top: '70%',
    left: '73%',
    size: 41,
  },
] as const;

// Context for animation toggle
interface AnimationContextType {
  disableAnimations: boolean;
}

const AnimationContext = React.createContext<AnimationContextType>({
  disableAnimations: false,
});

// The dialog's motion is JS-driven (framer-motion), so the theme's global
// `prefers-reduced-motion` kill-switch does not reach it — including the
// infinite float/rotate loops. Fold the preference into the same flag the
// `disableAnimations` prop sets.
const useAnimationContext = (): AnimationContextType => {
  const { disableAnimations } = React.useContext(AnimationContext);
  const prefersReducedMotion = useReducedMotion();

  return { disableAnimations: disableAnimations || !!prefersReducedMotion };
};

// --- Root ---

const EmojiDialogRoot = DialogPrimitive.Root;

// --- Trigger ---

const EmojiDialogTrigger = DialogPrimitive.Trigger;

// --- Close ---

const EmojiDialogClose = DialogPrimitive.Close;

// --- Portal ---

const EmojiDialogPortal = DialogPrimitive.Portal;

// --- Overlay ---

const EmojiDialogOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...rest }, forwardedRef) => (
  <DialogPrimitive.Overlay
    ref={forwardedRef}
    className={cn(
      // base
      'bg-overlay fixed inset-0 z-50 flex flex-col items-center overflow-y-auto overscroll-contain p-4 backdrop-blur-[10px]',
      // animation
      'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      className
    )}
    {...rest}
  />
));
EmojiDialogOverlay.displayName = 'EmojiDialogOverlay';

// --- Content ---

type EmojiDialogContentProps = React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> & {
  showClose?: boolean;
  showBackground?: boolean;
  disableAnimations?: boolean;
  /** Accessible name of the built-in close button. */
  closeLabel?: string;
  /** Classes for the layer behind the window, such as a higher `z-*`. */
  overlayClassName?: string;
};

const EmojiDialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  EmojiDialogContentProps
>(
  (
    {
      className,
      children,
      showClose = true,
      showBackground = true,
      disableAnimations = false,
      closeLabel = 'Close',
      overlayClassName,
      ...rest
    },
    forwardedRef
  ) => (
    <AnimationContext.Provider value={{ disableAnimations }}>
      <EmojiDialogPortal>
        <EmojiDialogOverlay className={overlayClassName}>
          <DialogPrimitive.Content
            ref={forwardedRef}
            // Radix hides the page behind but leaves aria-modal unset.
            aria-modal='true'
            className={cn(
              // base — never shrinks: on a short screen the overlay scrolls, and
              // a shrunk window would cut its own buttons off. Auto margins
              // centre it and, unlike `justify-center`, keep its top reachable.
              'relative my-auto flex w-full max-w-[526px] shrink-0 flex-col gap-8',
              'border-stroke-soft-200 bg-bg-white-0 shadow-regular-md overflow-hidden rounded-2xl border p-10 max-sm:gap-6 max-sm:px-6 max-sm:pb-6',
              // animation — enter 200ms, exit 150ms (softer and shorter on the
              // way out, matching Drawer). The staged framer-motion entrance of
              // the contents starts once this container has landed.
              'data-[state=open]:animate-in data-[state=closed]:animate-out',
              'data-[state=closed]:duration-150 data-[state=open]:duration-200',
              'data-[state=closed]:ease-out data-[state=open]:ease-out',
              'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
              'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
              className
            )}
            {...rest}
          >
            {showBackground && <EmojiDialogBackground />}
            {children}
            {showClose && (
              <DialogPrimitive.Close
                className={cn(
                  'absolute top-[34px] right-[34px] z-10 max-sm:top-4 max-sm:right-4',
                  'flex h-8 w-8 items-center justify-center rounded-full',
                  'bg-bg-weak-50 text-text-sub-600',
                  'hover:text-text-strong-950 hover:bg-bg-soft-200 transition-[background-color,color,box-shadow] duration-150 ease-out',
                  'focus-visible:shadow-button-important-focus outline-none',
                  'disabled:pointer-events-none'
                )}
              >
                <div className='border-stroke-soft-200 bg-bg-white-0 flex h-6 w-6 items-center justify-center rounded-full border'>
                  <RiCloseLine className='h-4 w-4' aria-hidden='true' />
                </div>
                <span className='sr-only'>{closeLabel}</span>
              </DialogPrimitive.Close>
            )}
          </DialogPrimitive.Content>
        </EmojiDialogOverlay>
      </EmojiDialogPortal>
    </AnimationContext.Provider>
  )
);
EmojiDialogContent.displayName = 'EmojiDialogContent';

// --- Header ---

function EmojiDialogHeader({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  const { disableAnimations } = useAnimationContext();

  if (disableAnimations) {
    return (
      <div
        className={cn(
          'relative z-10 flex flex-col items-center gap-2 text-center',
          className
        )}
        {...rest}
      >
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ delay: ENTER_DELAY.header, ...entrySpring }}
      className={cn(
        'relative z-10 flex flex-col items-center gap-2 text-center',
        className
      )}
    >
      {children}
    </motion.div>
  );
}
EmojiDialogHeader.displayName = 'EmojiDialogHeader';

// --- Footer ---

// Long French labels wrap inside their button on a phone.
const phoneButtons =
  'max-sm:[&>button]:h-auto max-sm:[&>button]:min-h-10 max-sm:[&>button]:whitespace-normal max-sm:[&>button]:py-2';

function EmojiDialogFooter({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  const { disableAnimations } = useAnimationContext();

  if (disableAnimations) {
    return (
      <div
        className={cn(
          'relative z-10 flex w-full flex-col-reverse gap-3 sm:flex-row sm:gap-4 sm:[&>*]:flex-1',
          phoneButtons,
          className
        )}
        {...rest}
      >
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ delay: ENTER_DELAY.footer, ...entrySpring }}
      className={cn(
        'relative z-10 flex w-full flex-col-reverse gap-3 sm:flex-row sm:gap-4 sm:[&>*]:flex-1',
        phoneButtons,
        className
      )}
    >
      {children}
    </motion.div>
  );
}
EmojiDialogFooter.displayName = 'EmojiDialogFooter';

// --- Title ---

const EmojiDialogTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...rest }, forwardedRef) => (
  <DialogPrimitive.Title
    ref={forwardedRef}
    className={cn(
      'text-title-h6 text-text-strong-950 text-center text-balance break-words',
      className
    )}
    {...rest}
  />
));
EmojiDialogTitle.displayName = 'EmojiDialogTitle';

// --- Description ---

type EmojiDialogDescriptionProps = React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Description
> & {
  lines?: string[];
};

const EmojiDialogDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  EmojiDialogDescriptionProps
>(({ className, children, lines, ...rest }, forwardedRef) => (
  <DialogPrimitive.Description
    ref={forwardedRef}
    className={cn(
      'text-label-sm text-text-sub-600 text-center text-pretty break-words',
      className
    )}
    {...rest}
  >
    {lines
      ? lines.map((text, index) => (
          <React.Fragment key={index}>
            {index > 0 && <br />}
            {text}
          </React.Fragment>
        ))
      : children}
  </DialogPrimitive.Description>
));
EmojiDialogDescription.displayName = 'EmojiDialogDescription';

// --- Background ---

interface EmojiDialogBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  opacity?: number;
}

/** Grid rule colour that inverts with the theme. */
const gridLine = (alpha: number) =>
  `color-mix(in srgb, var(--color-text-strong-950) ${(alpha * 100).toFixed(2)}%, transparent)`;

const EmojiDialogBackground = React.forwardRef<
  HTMLDivElement,
  EmojiDialogBackgroundProps
>(({ className, opacity = 0.15, style, ...rest }, forwardedRef) => (
  <div
    ref={forwardedRef}
    className={cn(
      'pointer-events-none absolute inset-0 z-0 overflow-hidden',
      className
    )}
    style={{
      // Tokenised so the scrim and grid follow the dialog surface in dark mode
      // (hardcoded white/black rendered as a bright band on a dark dialog).
      backgroundImage: [
        `linear-gradient(to top, var(--color-bg-white-0) 50%, transparent 100%)`,
        `repeating-linear-gradient(90deg, ${gridLine(opacity)} 0px, ${gridLine(opacity * 0.15)} 1px, transparent 1px, transparent 60px)`,
        `repeating-linear-gradient(0deg, ${gridLine(opacity)} 0px, ${gridLine(opacity * 0.15)} 1px, transparent 1px, transparent 60px)`,
      ].join(','),
      backgroundSize: 'auto, 60px 60px, 60px 60px',
      backgroundRepeat: 'no-repeat, repeat, repeat',
      backgroundPosition: 'bottom, 0 0, 0 0',
      ...style,
    }}
    {...rest}
  />
));
EmojiDialogBackground.displayName = 'EmojiDialogBackground';

// --- Glassmorphism Circle SVG ---

function GlassmorphismCircle({
  disableAnimations,
}: {
  disableAnimations: boolean;
}) {
  const circleContent = (
    <svg
      width='182'
      height='182'
      viewBox='0 0 182 182'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
    >
      <defs>
        <filter
          id='stroke-inner-shadow'
          x='-50%'
          y='-50%'
          width='200%'
          height='200%'
          filterUnits='userSpaceOnUse'
          colorInterpolationFilters='sRGB'
        >
          <feFlood floodOpacity='0' result='BackgroundImageFix' />
          <feBlend
            mode='normal'
            in='SourceGraphic'
            in2='BackgroundImageFix'
            result='shape'
          />
          <feColorMatrix
            in='SourceAlpha'
            type='matrix'
            values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
            result='hardAlpha'
          />
          <feOffset dx='2' />
          <feGaussianBlur stdDeviation='1.75' />
          <feComposite in2='hardAlpha' operator='arithmetic' k2='-1' k3='1' />
          <feColorMatrix
            type='matrix'
            values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.7 0'
          />
          <feBlend mode='normal' in2='shape' result='effect1_innerShadow' />
        </filter>
        <filter
          id='circle-blur'
          x='0'
          y='0'
          width='181.273'
          height='181.273'
          filterUnits='userSpaceOnUse'
          colorInterpolationFilters='sRGB'
        >
          <feFlood floodOpacity='0' result='BackgroundImageFix' />
          <feBlend
            mode='normal'
            in='SourceGraphic'
            in2='BackgroundImageFix'
            result='shape'
          />
          <feGaussianBlur stdDeviation='22' result='effect1_foregroundBlur' />
        </filter>
      </defs>

      <g filter='url(#stroke-inner-shadow)'>
        <path
          d='M31.9338 85.8339C31.9338 85.8339 24.5633 99.4199 34.5498 111.214'
          strokeWidth='6'
          className='stroke-bg-weak-50'
          strokeMiterlimit='10'
          strokeLinecap='round'
        />
      </g>
      <g filter='url(#stroke-inner-shadow)'>
        <path
          d='M53.8471 46.5431C53.8471 46.5431 39.028 50.9386 37.7512 66.3414'
          strokeWidth='6'
          className='stroke-bg-weak-50'
          strokeMiterlimit='10'
          strokeLinecap='round'
        />
      </g>
      <g filter='url(#stroke-inner-shadow)'>
        <path
          d='M97.1195 34.2558C97.1195 34.2558 83.5335 26.8853 71.7394 36.8719'
          strokeWidth='6'
          className='stroke-bg-weak-50'
          strokeMiterlimit='10'
          strokeLinecap='round'
        />
      </g>
      <g filter='url(#stroke-inner-shadow)'>
        <path
          d='M136.409 56.1676C136.409 56.1676 132.013 41.3485 116.61 40.0717'
          strokeWidth='6'
          className='stroke-bg-weak-50'
          strokeMiterlimit='10'
          strokeLinecap='round'
        />
      </g>
      <g filter='url(#stroke-inner-shadow)'>
        <path
          d='M148.695 99.4417C148.695 99.4417 156.065 85.8557 146.079 74.0616'
          strokeWidth='6'
          className='stroke-bg-weak-50'
          strokeMiterlimit='10'
          strokeLinecap='round'
        />
      </g>
      <g filter='url(#stroke-inner-shadow)'>
        <path
          d='M126.789 138.729C126.789 138.729 141.608 134.334 142.885 118.931'
          strokeWidth='6'
          className='stroke-bg-weak-50'
          strokeMiterlimit='10'
          strokeLinecap='round'
        />
      </g>
      <g filter='url(#stroke-inner-shadow)'>
        <path
          d='M83.5135 151.017C83.5135 151.017 97.0996 158.387 108.894 148.401'
          strokeWidth='6'
          className='stroke-bg-weak-50'
          strokeMiterlimit='10'
          strokeLinecap='round'
        />
      </g>
      <g filter='url(#stroke-inner-shadow)'>
        <path
          d='M44.2217 129.108C44.2217 129.108 48.6171 143.927 64.02 145.204'
          strokeWidth='6'
          className='stroke-bg-weak-50'
          strokeMiterlimit='10'
          strokeLinecap='round'
        />
      </g>

      <g filter='url(#circle-blur)'>
        <circle
          cx='90.6364'
          cy='90.6364'
          r='46.6364'
          fillOpacity='0.8'
          className='fill-bg-weak-50'
        />
      </g>
      <g filter='url(#circle-blur)'>
        <circle
          cx='91.1281'
          cy='90.6364'
          r='46.6364'
          fillOpacity='0.8'
          className='fill-bg-weak-50'
        />
      </g>

      <circle
        cx='90.6364'
        cy='90.6364'
        r='46.6364'
        fillOpacity='0.06'
        className='fill-bg-strong-950'
      />
      <circle
        cx='91.1281'
        cy='90.6364'
        r='46.6364'
        fillOpacity='0.06'
        className='fill-bg-strong-950'
      />
    </svg>
  );

  if (disableAnimations) {
    return circleContent;
  }

  return (
    <motion.div
      initial={{ scale: 0.5, rotate: -25, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ delay: ENTER_DELAY.glassCircle, ...entrySpring }}
      className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
    >
      <motion.div
        animate={{ rotate: [0, 3, 0, -3, 0] }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {circleContent}
      </motion.div>
    </motion.div>
  );
}

// --- Animated Memoji Wrapper ---

function AnimatedMemoji({
  children,
  disableAnimations,
}: {
  children: React.ReactNode;
  disableAnimations: boolean;
}) {
  if (disableAnimations) {
    return (
      <div className='relative z-10 flex h-28 w-28 items-center justify-center'>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ y: 30, opacity: 0, scale: 0.7 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ delay: ENTER_DELAY.memoji, ...entrySpring }}
      className='relative z-10 flex h-28 w-28 items-center justify-center'
    >
      <motion.div
        animate={{
          y: [0, -8, 0, -4, 0],
          x: [0, 2, 0, -2, 0],
          rotate: [0, 1, 0, -1, 0],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'easeInOut',
          times: [0, 0.25, 0.5, 0.75, 1],
        }}
        className='h-full w-full'
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

// --- Floating Memoji ---

function FloatingMemoji({
  entry,
}: {
  entry: (typeof FLOATING_MEMOJIS)[number];
}) {
  return (
    <div
      style={{
        position: 'absolute',
        top: entry.top,
        left: entry.left,
        width: entry.size,
        height: entry.size,
      }}
    >
      <div
        className='outline-image-outline relative h-full w-full overflow-hidden rounded-full outline outline-1 -outline-offset-1'
        style={{ background: entry.gradient }}
      >
        <img
          src={getMemojiUrl(entry.memoji)}
          alt=''
          className='absolute inset-0 h-full w-full object-cover'
        />
      </div>
    </div>
  );
}

// --- Emoji Area ---

interface EmojiDialogEmojiAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  customContent?: boolean;
  memoji?: MemojiConfig;
  floatingMemojis?: boolean;
}

const EmojiDialogEmojiArea = React.forwardRef<
  HTMLDivElement,
  EmojiDialogEmojiAreaProps
>(
  (
    {
      className,
      children,
      customContent = false,
      memoji,
      floatingMemojis = false,
      ...rest
    },
    forwardedRef
  ) => {
    const { disableAnimations } = useAnimationContext();

    const childArray = React.Children.toArray(children);
    const bubbleChildren = childArray.filter(
      (child) => React.isValidElement(child) && child.type === EmojiDialogBubble
    );
    const avatarChildren = childArray.filter(
      (child) =>
        !React.isValidElement(child) || child.type !== EmojiDialogBubble
    );

    if (customContent) {
      return (
        <div
          ref={forwardedRef}
          className={cn(
            'relative z-10 flex h-[198px] w-full items-end justify-center',
            className
          )}
          {...rest}
        >
          {children}
        </div>
      );
    }

    const avatarContent = memoji ? (
      // decorative: the memoji key ("ezra", "chris") is not a description, and
      // the dialog title carries the meaning
      <img
        src={getMemojiUrl(memoji)}
        alt=''
        className='h-full w-full object-contain'
      />
    ) : (
      avatarChildren
    );

    const floatingMemojisContent = floatingMemojis ? (
      <div className='pointer-events-none absolute top-0 -right-10 bottom-0 -left-10 z-[5] overflow-visible'>
        {FLOATING_MEMOJIS.map((entry, index) => (
          <FloatingMemoji key={index} entry={entry} />
        ))}
        <div
          className='absolute top-0 left-0 h-full w-[157px]'
          style={{
            background:
              'linear-gradient(to right, var(--color-bg-white-0) 0%, transparent 100%)',
          }}
        />
        <div
          className='absolute top-0 right-0 h-full w-[157px]'
          style={{
            background:
              'linear-gradient(to left, var(--color-bg-white-0) 0%, transparent 100%)',
          }}
        />
      </div>
    ) : null;

    const containerContent = (
      <>
        <GlassmorphismCircle disableAnimations={disableAnimations} />
        <AnimatedMemoji disableAnimations={disableAnimations}>
          {avatarContent}
        </AnimatedMemoji>
      </>
    );

    return (
      <div
        ref={forwardedRef}
        className={cn(
          'relative z-10 flex h-[198px] w-full items-end justify-center',
          className
        )}
        {...rest}
      >
        {floatingMemojisContent}
        <div className='relative flex h-[128px] w-[182px] items-center justify-center'>
          {containerContent}
        </div>
        {bubbleChildren}
      </div>
    );
  }
);
EmojiDialogEmojiArea.displayName = 'EmojiDialogEmojiArea';

// --- Bubble ---

const bubbleVariants = tv({
  base: '',
  variants: {
    variant: {
      secondary: 'bg-bg-strong-950 text-static-white',
      warning: 'bg-warning-base text-warning-contrast',
      danger: 'bg-error-base text-error-contrast',
    },
  },
  defaultVariants: {
    variant: 'secondary',
  },
});

type BubbleVariant = 'secondary' | 'warning' | 'danger';

interface EmojiDialogBubbleProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof bubbleVariants> {
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const EmojiDialogBubble = React.forwardRef<
  HTMLDivElement,
  EmojiDialogBubbleProps
>(({ className, children, icon, variant = 'secondary' }, forwardedRef) => {
  const { disableAnimations } = useAnimationContext();

  // On a phone the tilted bubble has to end before the edge of the window, so a
  // long line wraps. It grows upwards from its tail, clear of the face below.
  // Wider screens keep it on one line.
  const phoneClass =
    'max-sm:top-auto max-sm:bottom-[141px] max-sm:left-[calc(50%-70px)] max-sm:w-max max-sm:max-w-[calc(50%+80px)]';

  const bubbleContent = (
    <>
      <div
        className={cn(
          'text-label-xs flex items-center gap-2 rounded-[20px] py-1 pr-3 pl-1 text-balance max-sm:gap-1.5 max-sm:pr-2.5 sm:whitespace-nowrap',
          'shadow-[0_4px_15px_var(--color-black-alpha-10)]',
          bubbleVariants({ variant })
        )}
      >
        {icon && (
          <div className='bg-bg-white-0 text-text-strong-950 flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-[0_15px_50px_0_var(--color-black-alpha-16)] [&>*]:size-5'>
            {icon}
          </div>
        )}
        {children}
      </div>
      <div className='absolute -bottom-[3px] left-[55px]'>
        <div
          className={cn(
            'h-2.5 w-2.5 rounded-[2px]',
            bubbleVariants({ variant })
          )}
          style={{
            transform: 'matrix(0.82, -0.57, 0.32, 0.95, 0, 0) rotate(-18deg)',
          }}
        />
      </div>
    </>
  );

  if (disableAnimations) {
    return (
      <div
        ref={forwardedRef}
        className={cn(
          'absolute top-[17px] left-[38%] origin-bottom-left rotate-[18.286deg]',
          phoneClass,
          className
        )}
      >
        {bubbleContent}
      </div>
    );
  }

  return (
    <motion.div
      ref={forwardedRef}
      initial={{ scale: 0.3, opacity: 0, rotate: 18.286, y: 10 }}
      animate={{ scale: 1, opacity: 1, rotate: 18.286, y: 0 }}
      // Its own springier spring (bounce ≈ 0.5): the bubble pops in, which
      // is the dialog's character. Landing last in the ladder keeps it from
      // colliding with the footer.
      transition={{
        delay: ENTER_DELAY.bubble,
        type: 'spring',
        stiffness: 350,
        damping: 18,
      }}
      className={cn(
        'absolute top-[17px] left-[38%] origin-bottom-left',
        phoneClass,
        className
      )}
    >
      <motion.div
        animate={{
          y: [0, -3, 0],
          rotate: [0, 1, 0, -1, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {bubbleContent}
      </motion.div>
    </motion.div>
  );
});
EmojiDialogBubble.displayName = 'EmojiDialogBubble';

// --- Exports ---

export {
  EmojiDialogRoot as Root,
  EmojiDialogTrigger as Trigger,
  EmojiDialogClose as Close,
  EmojiDialogPortal as Portal,
  EmojiDialogOverlay as Overlay,
  EmojiDialogContent as Content,
  EmojiDialogHeader as Header,
  EmojiDialogFooter as Footer,
  EmojiDialogTitle as Title,
  EmojiDialogDescription as Description,
  EmojiDialogBackground as Background,
  EmojiDialogEmojiArea as EmojiArea,
  EmojiDialogBubble as Bubble,
  FLOATING_MEMOJIS,
  PERSONS,
  POSTURES,
};

export type {
  BubbleVariant,
  EmojiDialogBubbleProps,
  MemojiConfig,
  Gender,
  Person,
  SkinTone,
  Posture,
};
