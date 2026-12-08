import { bg, cursor, height, m, opacity, p, width } from './storiesArgs'
import { borderRadiiTokens } from './storiesOptions'

/** The controls the stories of `Paper` show, on every platform. */
export const paperControls: string[] = [
  'children',
  'elevation',
  'bg',
  'borderRadius',
  'aspectRatio',
  'transition',
  'opacity',
  'cursor',
  'm',
  'p',
  'width',
  'height',
]

/** The argTypes of `Paper`'s stories, on every platform - each adds its own `children`. */
export const paperArgTypes = {
  elevation: {
    control: { type: 'range', min: 0, max: 24, step: 1 },
    description: 'Shadow depth - 0 (flat) to 24 (highest). Resolves to theme.shadows[n].',
    table: { category: 'Visual', defaultValue: { summary: '1' } },
  },
  bg,
  borderRadius: {
    control: { type: 'inline-radio' },
    options: borderRadiiTokens,
    description: 'Border radius - resolves from theme.radii.',
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  aspectRatio: {
    control: 'text',
    description: 'CSS aspect-ratio for fixed-ratio surfaces (e.g. "16/9", "1").',
    table: { category: 'Layout' },
  },
  transition: {
    control: 'text',
    description: 'CSS transition for surface animations (e.g. "box-shadow 0.3s ease").',
    table: { category: 'Visual' },
  },
  opacity,
  cursor,
  m,
  p,
  width,
  height,
} as const

/** The args of `Paper`'s default story, on every platform. */
export const paperDefaultArgs = {
  elevation: 1,
  p: 3,
  width: '320px',
  children: 'A surface with default elevation, background, and border radius.',
} as const
