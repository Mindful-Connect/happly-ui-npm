import { beforeEach, describe, expect, mock, test } from 'bun:test';

import {
  arrangeToasts,
  runToastAction,
  stayFor,
  toast,
  toastStore,
  undoToasts,
} from './toast-store';

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const up = () => toastStore.get();
const titles = () => up().map((m) => m.title);

beforeEach(() => toast.close());

describe('adding', () => {
  test('the same words come once and are counted', () => {
    const first = toast.success('Link copied');
    expect(toast.success('Link copied')).toBe(first);
    expect(up()).toHaveLength(1);
    expect(up()[0]!.bump).toBe(1);
  });

  test('the same id updates the message', () => {
    toast({ id: 'net', status: 'warning', keep: true, title: 'Offline' });
    toast({ id: 'net', title: 'Online' });
    expect(titles()).toEqual(['Online']);
    expect(up()[0]!.keep).toBeUndefined();
  });

  test('two undoable messages with the same words both stay', () => {
    const undo = { label: 'Undo', onUndo: () => {}, doneTitle: 'Back' };
    toast.success('Moved', { undo, group: 'drafts' });
    toast.success('Moved', { undo, group: 'drafts' });
    expect(up()).toHaveLength(2);
    expect(arrangeToasts(up()).pile).toHaveLength(1);
  });

  test('two pieces of work with the same words both stay', () => {
    const [one, two] = [
      toast.loading('Uploading…'),
      toast.loading('Uploading…'),
    ];
    expect(one).not.toBe(two);
    expect(up()).toHaveLength(2);
  });
  test('a card that gets another message comes to the front', () => {
    const undo = { label: 'Undo', onUndo: () => {}, doneTitle: 'Back' };
    toast.success('A gone', { group: 'g', undo });
    toast.success('Copied');
    toast.success('B gone', { group: 'g', undo });
    expect(arrangeToasts(up()).pile.map((c) => c.list.length)).toEqual([1, 2]);
    toast.success('One');
    toast.success('Two');
    expect(titles()).toEqual(['A gone', 'B gone', 'One', 'Two']);
  });
  test('good news does not come back up when a problem is closed', () => {
    toast.error('No');
    toast.success('One');
    const work = toast.loading('Working');
    toast.success('Two');
    toast.update(work, { status: 'error', title: 'Failed' });
    expect(titles()).toEqual(['No', 'Failed', 'Two']);
  });
  test('covered work comes to the front to say it is done', () => {
    const work = toast.loading('Working');
    ['One', 'Two', 'Three'].forEach((title) => toast.success(title));
    toast.update(work, { status: 'success', title: 'Done' });
    expect(titles()).toEqual(['Two', 'Three', 'Done']);
  });
  test('good news that does not fit is dropped and says it closed', () => {
    const onClose = mock();
    toast.success('1', { onClose });
    ['2', '3', '4'].forEach((title) => toast.success(title));
    expect(titles()).toEqual(['2', '3', '4']);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('a problem or running work is never dropped', () => {
    toast.error('Bad');
    toast.loading('Working…');
    ['1', '2', '3'].forEach((title) => toast.success(title));
    expect(titles()).toContain('Bad');
    expect(titles()).toContain('Working…');
  });
});

describe('how long it stays', () => {
  const staying = (id: string) => stayFor(up().find((m) => m.id === id)!);
  test('by what it is', () => {
    expect(staying(toast.success('Saved'))).toBe(5000);
    expect(staying(toast.warning('Not ready'))).toBe(10000);
    expect(staying(toast.error('Not saved'))).toBeNull();
    expect(staying(toast.loading('Saving…'))).toBeNull();
  });
  test('longer for a long text, up to ten seconds', () => {
    expect(staying(toast.success('x'.repeat(90)))).toBe(7000);
    expect(staying(toast.success('y'.repeat(900)))).toBe(10000);
  });
});

describe('buttons', () => {
  test('a button closes the toast', () => {
    const id = toast.success('Published');
    runToastAction(id, { label: 'View', onClick: () => {} });
    expect(up()).toHaveLength(0);
  });
  test('unless the toast moved on', () => {
    const id = toast.error('Not saved');
    runToastAction(id, {
      label: 'Try again',
      onClick: () => toast.update(id, { status: 'loading', title: 'Saving…' }),
    });
    expect(titles()).toEqual(['Saving…']);
  });
  test('the old buttons do not outlive the old state', () => {
    const actions = [{ label: 'Try again', onClick: () => {} }];
    const id = toast.error('Not saved', { actions });
    toast.update(id, { status: 'success', title: 'Saved' });
    expect(up()[0]!.actions).toBeUndefined();
  });
});

describe('work', () => {
  const words = {
    loading: { title: 'Saving…' },
    success: { title: 'Saved' },
    error: { title: 'Not saved' },
    retry: 'Try again',
  };
  test('quick work shows only its end', async () => {
    const work = toast.promise(async () => 7, words);
    expect(up()).toHaveLength(0);
    expect(await work).toBe(7);
    expect(titles()).toEqual(['Saved']);
  });
  test('slow work says it started, in one message', async () => {
    const work = toast.promise(() => wait(60), { ...words, after: 10 });
    await wait(30);
    expect(titles()).toEqual(['Saving…']);
    await work;
    expect(titles()).toEqual(['Saved']);
  });
  test('a problem can be tried again in the same message', async () => {
    let tries = 0;
    await toast.promise(async () => {
      if (++tries === 1) throw new Error('offline');
    }, words);
    expect(titles()).toEqual(['Not saved']);
    runToastAction(up()[0]!.id, up()[0]!.actions![0]!);
    expect(titles()).toEqual(['Saving…']);
    await wait(5);
    expect(titles()).toEqual(['Saved']);
    expect(tries).toBe(2);
  });
  test('its help goes with it', async () => {
    await toast.promise(() => wait(20), {
      ...words,
      loading: { title: 'Saving…', text: 'Keep this tab open.' },
      after: 0,
    });
    expect(up()[0]).toMatchObject({ title: 'Saved', text: undefined });
  });
  test('words that throw do not make done work look failed', async () => {
    const work = toast.promise(async () => 7, {
      ...words,
      success: () => {
        throw new Error('typo');
      },
    });
    expect(work).rejects.toThrow('typo');
    await wait(5);
    expect(up()).toHaveLength(0);
  });
  test('words that throw after a problem do not leave it working', async () => {
    const work = toast.promise(() => Promise.reject(new Error('no')), {
      loading: { title: 'Saving…' },
      success: { title: 'Saved' },
      error: () => {
        throw new TypeError('words');
      },
      after: 0,
    });
    expect(await work.catch((e: unknown) => String(e))).toContain('words');
    expect(up()).toHaveLength(0);
  });
  test('it can end without a word', async () => {
    await toast.promise(async () => {}, { ...words, success: null });
    expect(up()).toHaveLength(0);
  });
});

describe('undo', () => {
  const undo = (onUndo: () => unknown) => ({
    label: 'Undo',
    onUndo,
    doneTitle: 'Back',
    doneTitleMany: (n: number) => `${n} back`,
    failedTitle: 'Still gone',
    retryLabel: 'Try again',
  });
  test('says it is back when the thing is not in view', async () => {
    toast.success('Removed', { undo: undo(() => {}) });
    await undoToasts(up());
    expect(titles()).toEqual(['Back']);
  });
  test('takes back a whole group in one message', async () => {
    const back = mock();
    toast.success('A gone', { group: 'g', undo: undo(back) });
    toast.success('B gone', { group: 'g', undo: undo(back) });
    await undoToasts(up());
    expect(back).toHaveBeenCalledTimes(2);
    expect(titles()).toEqual(['2 back']);
  });
  test('takes back the newest first', async () => {
    const order: number[] = [];
    [1, 2, 3].forEach((n) =>
      toast.success(`${n}`, { group: 'g', undo: undo(() => order.push(n)) })
    );
    await undoToasts(up());
    expect(order).toEqual([3, 2, 1]);
  });

  test('one that closes itself does not leave the others working', async () => {
    toast.success('A gone', { group: 'g', undo: undo(() => wait(80)) });
    const b: string = toast.success('B gone', {
      group: 'g',
      undo: undo(async () => {
        await wait(80);
        toast.close(b);
      }),
    });
    await undoToasts(up());
    expect(up()).toHaveLength(1);
    expect(up()[0]!.status).toBe('success');
    expect(up()[0]!.undoing).toBeUndefined();
  });

  test('a failed one says so and tries only what failed again', async () => {
    let fail = true;
    const good = mock();
    toast.success('A gone', { group: 'g', undo: undo(good) });
    toast.success('B gone', {
      group: 'g',
      undo: undo(async () => {
        if (fail) throw new Error('offline');
      }),
    });
    await undoToasts(up());
    expect(titles()).toEqual(['Still gone']);
    fail = false;
    runToastAction(up()[0]!.id, up()[0]!.actions![0]!);
    expect(up()).toHaveLength(1);
    await wait(5);
    expect(titles()).toEqual(['Back']);
    expect(good).toHaveBeenCalledTimes(1);
  });
  test('what is back leaves by itself, also when it waited to be closed', async () => {
    toast.success('Gone', { keep: true, undo: undo(() => {}) });
    await undoToasts(up());
    expect(titles()).toEqual(['Back']);
    expect(stayFor(up()[0]!)).toBe(5000);
  });
  test('runs once, however often it is pressed', async () => {
    const back = mock(() => wait(80));
    toast.success('Gone', { group: 'g', undo: undo(back) });
    const list = up();
    const first = undoToasts(list);
    void undoToasts(list);
    void undoToasts(up());
    await first;
    expect(back).toHaveBeenCalledTimes(1);
  });
  test('a new message of the group waits on its own card', async () => {
    toast.success('A gone', { group: 'g', undo: undo(() => wait(80)) });
    const work = undoToasts(up());
    toast.success('B gone', { group: 'g', undo: undo(() => {}) });
    expect(arrangeToasts(up()).pile).toHaveLength(2);
    await work;
    expect(titles()).toEqual(['Back', 'B gone']);
  });
  test('trying again works when the newest one went well', async () => {
    let fail = true;
    toast.success('A gone', {
      group: 'g',
      text: 'A',
      undo: undo(async () => {
        if (fail) throw new Error('offline');
      }),
    });
    toast.success('B gone', { group: 'g', text: 'B', undo: undo(() => {}) });
    const { card } = up()[0]!;
    await undoToasts(up());
    expect(up()[0]).toMatchObject({ title: 'Still gone', text: 'A', card });
    const again = () => runToastAction(up()[0]!.id, up()[0]!.actions![0]!);
    again();
    again();
    await wait(5);
    expect(titles()).toEqual(['Still gone']);
    fail = false;
    again();
    await wait(5);
    expect(titles()).toEqual(['Back']);
  });
  test('a failure is told even if the message was closed', async () => {
    toast.success('Gone', {
      undo: undo(async () => {
        await wait(20);
        throw new Error('offline');
      }),
    });
    const work = undoToasts(up());
    toast.close();
    await work;
    expect(titles()).toEqual(['Still gone']);
  });
});
