import { border, m, p, position } from './storiesArgs'
import { appBarSizeTokens, backgroundTokens } from './storiesOptions'

/** The controls the stories of `AppBar` show, on every platform. */
export const appBarControls: string[] = [
  'children',
  'color',
  'size',
  'elevation',
  'position',
  'blur',
  'border',
  'm',
  'p',
]

/** The argTypes of `AppBar`'s stories, on every platform - each adds its own `children`. */
export const appBarArgTypes = {
  color: {
    control: { type: 'select' },
    options: backgroundTokens,
    description: 'Background color - resolves from theme.background.',
    table: { category: 'Visual' },
  },
  size: {
    control: { type: 'select' },
    options: appBarSizeTokens,
    description: 'Padding preset - resolves from theme.sizes. Default: "md".',
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  elevation: {
    control: { type: 'number', min: 0, max: 24 },
    description: 'Box-shadow elevation - resolves from theme.shadows[n]. Omit for no shadow.',
    table: { category: 'Visual' },
  },
  position,
  blur: {
    control: 'boolean',
    description:
      'Applies `backdrop-filter: blur(theme.blur)` + `-webkit-` prefix. Use with `color="backdrop"` for a frosted-glass effect.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  border,
  m,
  p,
} as const
