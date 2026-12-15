import { borderRadius, height, m, width } from './storiesArgs'
import { skeletonAnimationTokens, skeletonVariantTokens } from './storiesOptions'

/** The controls the stories of `Skeleton` show, on every platform. */
export const skeletonControls: string[] = [
  'variant',
  'borderRadius',
  'animation',
  'width',
  'height',
  'children',
  'm',
]

/** The argTypes of `Skeleton`'s stories, on every platform. */
export const skeletonArgTypes = {
  variant: {
    control: { type: 'select' },
    options: skeletonVariantTokens,
    description: 'Shape of the placeholder.',
    table: { category: 'Layout', defaultValue: { summary: 'text' } },
  },
  animation: {
    control: { type: 'select' },
    options: skeletonAnimationTokens,
    description: 'Loading animation - `false` disables it.',
    table: { category: 'Behavior', defaultValue: { summary: 'pulse' } },
  },
  children: {
    control: 'text',
    description: 'Content to infer width and height from - rendered invisibly.',
    table: { category: 'Content' },
  },
  borderRadius,
  width,
  height,
  m,
} as const
