import * as React from 'react';

import * as Button from '@/components/ui/button';
import { mountHBuddy } from '@/lib/h-buddy-engine';
import * as HBuddy from './h-buddy';

export default { title: 'Displaying Data/H Buddy', component: HBuddy.Root };

export const Default = {
  render: () => <HBuddy.Root />,
};

const STATES = [
  'idle',
  'listening',
  'thinking',
  'speaking',
  'success',
  'error',
  'sending',
  'polite',
  'focus',
  'shy',
  'aside',
  'sleep',
] as const;

export const States = {
  render: () => (
    <div className='grid grid-cols-3 gap-6 sm:grid-cols-6'>
      {STATES.map((state) => (
        <div key={state} className='flex flex-col items-center gap-2'>
          <HBuddy.Root state={state} />
          <span className='text-label-xs text-text-sub-600'>{state}</span>
        </div>
      ))}
    </div>
  ),
};

export const Sizes = {
  render: () => (
    <div className='flex items-center gap-4'>
      {[28, 40, 56, 64, 72].map((size) => (
        <HBuddy.Root key={size} size={size} />
      ))}
    </div>
  ),
};

export const Medallion = {
  render: () => (
    <div className='rounded-20 bg-bg-weak-50 flex items-center gap-6 p-6'>
      <HBuddy.Root medallion size={40} />
      <HBuddy.Root medallion />
    </div>
  ),
};

function MomentButtons() {
  const { moment, pulse } = HBuddy.useControls();
  return (
    <div className='flex flex-wrap justify-center gap-2'>
      {(['proud', 'curious', 'found', 'money', 'empathy'] as const).map(
        (name) => (
          <Button.Root
            key={name}
            variant='neutral'
            mode='stroke'
            size='small'
            onClick={() => moment(name)}
          >
            {name}
          </Button.Root>
        )
      )}
      <Button.Root
        variant='neutral'
        mode='stroke'
        size='small'
        onClick={() => pulse('success', 1800)}
      >
        success
      </Button.Root>
    </div>
  );
}

export const Moments = {
  render: () => (
    <HBuddy.Provider>
      <div className='flex flex-col items-center gap-6'>
        <HBuddy.Root medallion />
        <MomentButtons />
      </div>
    </HBuddy.Provider>
  ),
};

export const LookAt = {
  render: () => (
    <div className='flex items-center gap-6'>
      <HBuddy.Root lookAt={[-1, 0]} />
      <HBuddy.Root lookAt={[0, -1]} />
      <HBuddy.Root lookAt={[0, 1]} />
      <HBuddy.Root lookAt={[1, 0]} />
    </div>
  ),
};

function PlainHost() {
  const host = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!host.current) return;
    const h = mountHBuddy(host.current, { state: 'thinking' });
    return () => h.destroy();
  }, []);
  return <div ref={host} className='flex' />;
}

export const WithoutReact = {
  render: () => <PlainHost />,
};
