import { bg, borderColor, borderRadius, borderStyle, borderWidth, m, p } from './storiesArgs'
import { cardVariantTokens } from './storiesOptions'

/** The controls the stories of `Card` show, on every platform. */
export const cardControls: string[] = [
  'children',
  'variant',
  'icon',
  'title',
  'caption',
  'elevation',
  'bg',
  'borderRadius',
  'borderColor',
  'borderWidth',
  'borderStyle',
  'p',
  'm',
]

/** The argTypes of `Card`'s stories, on every platform - each adds its own `children`. */
export const cardArgTypes = {
  icon: {
    control: { type: 'select' },
    options: [undefined, 'account_tree', 'psychology', 'smart_toy', 'code'],
    description: 'Icon registry name rendered as the topmost element of the card.',
    table: { category: 'Content' },
  },
  title: {
    control: 'text',
    description: 'Rendered as `caption` Typography with `color="primary"` and `fontFamily="mono"`.',
    table: { category: 'Content' },
  },
  caption: {
    control: 'text',
    description: 'Rendered as `caption` Typography with `color="secondary"`.',
    table: { category: 'Content' },
  },
  variant: {
    control: { type: 'inline-radio' },
    options: cardVariantTokens,
    description:
      '`paper` uses a plain Paper surface; `bracketBox` adds corner bracket accents; `interactive` fills with the secondary background on hover.',
    table: { category: 'Visual', defaultValue: { summary: 'paper' } },
  },
  elevation: {
    control: { type: 'range', min: 0, max: 24, step: 1 },
    description: 'Shadow depth - 0 (flat) to 24 (highest). Resolves to theme.shadows[n].',
    table: { category: 'Visual', defaultValue: { summary: '1' } },
  },
  bg,
  borderRadius,
  borderColor,
  borderWidth,
  borderStyle,
  p,
  m,
} as const
