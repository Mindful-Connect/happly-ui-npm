import * as React from 'react';

import * as Button from '@/components/ui/button';
import {
  toast,
  Toaster,
  useOfflineToast,
  type ToastOptions,
  type ToastSceneName,
} from './toast';

export default { title: 'Feedback/Toast', component: Toaster };

const PICTURE =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=430&h=242&fit=crop';

function Show({
  children,
  ...buttons
}: { children?: React.ReactNode } & Record<
  string,
  React.ReactNode | (() => void)
>) {
  return (
    <div className='flex max-w-xl flex-wrap gap-2'>
      {Object.entries(buttons).map(([label, run]) => (
        <Button.Root
          key={label}
          variant='neutral'
          mode='stroke'
          size='small'
          onClick={run as () => void}
        >
          {label}
        </Button.Root>
      ))}
      {children}
      <Toaster />
    </div>
  );
}

const plain =
  (
    status: ToastOptions['status'],
    name: ToastSceneName,
    title: string,
    more: Partial<ToastOptions> = {}
  ) =>
  () =>
    toast({ status, title, lead: { kind: 'scene', name }, ...more });

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export const Default = {
  render: () => (
    <Show
      {...{
        'Save changes': plain('success', 'save', 'Your changes are saved'),
      }}
    />
  ),
};

export const PlainMessages = {
  render: () => (
    <Show
      {...{
        Saved: plain('success', 'save', 'Your changes are saved'),
        Copied: plain('success', 'copy', 'Link copied'),
        Sent: plain('success', 'send', 'Email sent to 248 members'),
        'Turned on': plain('success', 'switch', 'Events are on'),
        'Turned off': plain('success', 'switch', 'Events are off', {
          lead: { kind: 'scene', name: 'switch', reverse: true },
        }),
        Password: plain('success', 'password', 'Your password is changed'),
        Reminder: plain('success', 'remind', 'Reminder set for Jan 3'),
        Language: plain('success', 'language', 'Your language is now French'),
        Deleted: plain('success', 'bin', 'Draft deleted'),
        Restored: plain('success', 'bin', 'Draft is back', {
          lead: { kind: 'scene', name: 'bin', reverse: true },
        }),
        Joined: plain('success', 'people', 'Request sent to join Maple Labs'),
        Exported: plain('success', 'export', 'Your export is ready'),
        'Good to know': plain('information', 'note', 'Two new questions', {
          text: 'They came up on this page.',
        }),
        Locked: plain('information', 'locked', 'This decision is locked', {
          text: 'Only an admin can change it.',
        }),
        Domain: plain('warning', 'domain', 'Your domain isn’t ready yet', {
          text: 'This can take up to 48 hours.',
        }),
        'Not saved': plain('error', 'stuck', 'Your changes aren’t saved yet', {
          text: 'They’re still on this page.',
        }),
        Missing: plain('error', 'field', '2 answers are missing'),
        'Too big': plain('error', 'toobig', 'This file is over 50 MB', {
          text: 'Choose a smaller one.',
        }),
        Payment: plain('error', 'card', 'We couldn’t start your plan', {
          text: 'You haven’t been charged.',
        }),
        'Some added': plain('warning', 'parts', '2 of 3 files added', {
          text: 'Pitch video.mp4 is still waiting.',
        }),
      }}
    />
  ),
};

const Thing = React.forwardRef<HTMLImageElement>((_, ref) => (
  <img
    ref={ref}
    src={PICTURE}
    alt='Writing a grant that wins'
    className='outline-image-outline h-24 w-44 rounded-xl object-cover outline outline-1 -outline-offset-1'
  />
));
Thing.displayName = 'Thing';

export const WithPicture = {
  render: function WithPictureStory() {
    const thing = React.useRef<HTMLImageElement>(null);
    const text = 'Writing a grant that wins';
    const view = [{ label: 'View', onClick: () => {} }];
    return (
      <Show
        {...{
          Picture: () =>
            toast.success('Course published', {
              text,
              lead: { kind: 'picture', src: PICTURE },
              from: thing.current,
              actions: view,
            }),
          Person: () =>
            toast.success('Assigned to Sarah Chen', {
              text: 'They’ll get a notification',
              lead: { kind: 'person', name: 'Sarah Chen' },
            }),
          File: () =>
            toast.success('File added', {
              text: 'Budget 2027.pdf',
              lead: { kind: 'file', name: 'Budget 2027.pdf' },
              actions: view,
            }),
          'Broken picture': () =>
            toast.success('Course published', {
              text,
              lead: { kind: 'picture', src: '/missing.png' },
            }),
        }}
      >
        <Thing ref={thing} />
      </Show>
    );
  },
};

export const Work = {
  render: function WorkStory() {
    const fails = React.useRef(true);
    const upload = () => {
      const file = 'Budget 2027.pdf';
      const id = toast.loading('Uploading…', {
        text: file,
        lead: { kind: 'file', name: file },
        progress: 0.04,
      });
      [0.18, 0.31, 0.46, 0.64, 0.78, 0.92, 1].forEach((progress, i) =>
        setTimeout(() => toast.update(id, { progress }), 450 + i * 380)
      );
      setTimeout(
        () => toast.update(id, { status: 'success', title: 'File added' }),
        3300
      );
    };
    const work = (run: () => Promise<unknown>) => () =>
      void toast.promise(run, {
        loading: {
          title: 'Saving your changes…',
          lead: { kind: 'scene', name: 'save' },
        },
        success: { title: 'Your changes are saved' },
        error: {
          title: 'Your changes aren’t saved yet',
          text: 'They’re still on this page.',
          lead: { kind: 'scene', name: 'stuck' },
        },
        retry: 'Try again',
      });
    return (
      <Show
        {...{
          'Quick save': work(() => wait(200)),
          'Slow save': work(() => wait(2400)),
          'Fails once': work(async () => {
            await wait(1600);
            fails.current = !fails.current;
            if (!fails.current) throw new Error('offline');
          }),
          Upload: upload,
        }}
      />
    );
  },
};

export const Undo = {
  render: function UndoStory() {
    const [gone, setGone] = React.useState<number[]>([]);
    const refs = React.useRef<Record<number, HTMLElement | null>>({});
    const remove = (n: number, fails?: boolean) => () => {
      toast.success('Moved to drafts', {
        text: `Course ${n}`,
        lead: { kind: 'picture', src: PICTURE },
        from: refs.current[n],
        group: 'drafts',
        many: (count) => `${count} courses moved to drafts`,
        undo: {
          label: 'Undo',
          onUndo: async () => {
            if (fails) {
              await wait(600);
              throw new Error('offline');
            }
            setGone((all) => all.filter((other) => other !== n));
          },
          doneTitle: 'Back in active courses',
          doneTitleMany: (count) => `${count} courses are active again`,
          failedTitle: 'Still in drafts',
          retryLabel: 'Try again',
          home: () => refs.current[n],
        },
      });
      setGone((all) => [...all, n]);
    };
    return (
      <Show
        {...{
          'Move 1': remove(1),
          'Move 2': remove(2),
          'Move 3': remove(3),
          'Undo that fails': remove(4, true),
        }}
      >
        <div className='flex w-full gap-3'>
          {[1, 2, 3].map(
            (n) =>
              !gone.includes(n) && (
                <img
                  key={n}
                  ref={(element) => void (refs.current[n] = element)}
                  src={PICTURE}
                  alt={`Course ${n}`}
                  className='outline-image-outline h-24 w-44 rounded-xl object-cover outline outline-1 -outline-offset-1'
                />
              )
          )}
        </div>
      </Show>
    );
  },
};

export const Several = {
  render: () => (
    <Show
      {...{
        'Three at once': () => {
          plain('success', 'save', 'Your changes are saved')();
          plain('success', 'copy', 'Link copied')();
          plain('success', 'send', 'Email sent to 248 members')();
        },
        'A problem beside good news': () => {
          plain('error', 'stuck', 'Your course isn’t live yet', {
            text: 'Your changes are saved. Check your connection.',
            actions: [{ label: 'Try again', onClick: () => {} }],
          })();
          plain('success', 'save', 'Your changes are saved')();
          plain('success', 'copy', 'Link copied')();
        },
        'Two buttons': plain('success', 'save', 'Added to your journey', {
          actions: [
            { label: 'Start drafting now', onClick: () => {} },
            { label: 'Maybe later', onClick: () => {} },
          ],
        }),
        'Long text': plain(
          'information',
          'locked',
          'Only the person who added this grant, its assignee or an admin can change its decision.'
        ),
        'Close all': () => toast.close(),
      }}
    />
  ),
};

export const Offline = {
  render: function OfflineStory() {
    useOfflineToast({
      offlineTitle: 'You’re offline',
      offlineText: 'We’ll tell you when you’re back.',
      onlineTitle: 'You’re back online',
      onlineText: 'You can carry on.',
    });
    return (
      <Show
        {...{
          'Lose the connection': () =>
            window.dispatchEvent(new Event('offline')),
          'Get it back': () => window.dispatchEvent(new Event('online')),
        }}
      />
    );
  },
};
