'use client';

/*
 * H Buddy, the Happly assistant character.
 * Copyright (c) Happly. All rights reserved.
 *
 * H is part of the Happly brand and is for Happly products only. This file is
 * NOT covered by this repository's MIT licence: no permission is given to
 * copy, change or use the character or this code anywhere else.
 */

import * as React from 'react';

import {
  H_MARK_VIEW_BOX,
  hMarkContent,
  type HMarkTone,
} from '@/lib/h-mark-art';
import { cn } from '@/lib/happly-ui-utils';

type HMarkRootProps = Omit<
  React.ComponentPropsWithoutRef<'svg'>,
  'children' | 'dangerouslySetInnerHTML'
> & {
  /** `color` on light grounds. `current` on filled, dark and gradient grounds:
   *  one colour, taken from the text, with the ground showing through the
   *  eyes. */
  tone?: HMarkTone;
};

/** H as a small, still mark: this is AI. Decorative, so the text beside it
 *  says what it does. */
const HMarkRoot = React.forwardRef<SVGSVGElement, HMarkRootProps>(
  ({ tone = 'color', className, ...rest }, forwardedRef) => {
    const uid = `hm${React.useId().replace(/[^\w-]/g, '')}`;
    const html = React.useMemo(
      () => ({ __html: hMarkContent(uid, tone) }),
      [uid, tone]
    );

    return (
      <svg
        ref={forwardedRef}
        aria-hidden
        viewBox={H_MARK_VIEW_BOX}
        fill='none'
        className={cn('size-5 shrink-0', className)}
        {...rest}
        dangerouslySetInnerHTML={html}
      />
    );
  }
);
HMarkRoot.displayName = 'HMarkRoot';

export { HMarkRoot as Root };
export type { HMarkTone as Tone };
