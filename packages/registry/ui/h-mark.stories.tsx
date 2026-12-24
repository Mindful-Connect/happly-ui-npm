import * as Badge from '@/components/ui/badge';
import * as Button from '@/components/ui/button';
import * as HMark from './h-mark';

export default { title: 'Displaying Data/H Mark', component: HMark.Root };

export const Default = {
  render: () => (
    <div className='text-label-sm text-text-sub-600 flex items-center gap-2'>
      <HMark.Root />
      Suggested answer
    </div>
  ),
};

export const Sizes = {
  render: () => (
    <div className='flex items-center gap-4'>
      <HMark.Root className='size-4' />
      <HMark.Root />
      <HMark.Root className='size-6' />
    </div>
  ),
};

export const OnButtons = {
  render: () => (
    <div className='flex flex-wrap items-center gap-3'>
      <Button.Root>
        <Button.Icon as={HMark.Root} tone='current' />
        Check my eligibility
      </Button.Root>
      <Button.Root variant='neutral'>
        <Button.Icon as={HMark.Root} tone='current' />
        Write a draft
      </Button.Root>
      <Button.Root variant='neutral' mode='stroke'>
        <Button.Icon as={HMark.Root} />
        Suggest an answer
      </Button.Root>
    </div>
  ),
};

export const OnBadges = {
  render: () => (
    <div className='flex flex-wrap items-center gap-3'>
      <Badge.Root size='medium' variant='stroke'>
        <Badge.Icon as={HMark.Root} />
        Written with AI
      </Badge.Root>
      <Badge.Root size='medium' variant='filled'>
        <Badge.Icon as={HMark.Root} tone='current' />
        AI match
      </Badge.Root>
    </div>
  ),
};
