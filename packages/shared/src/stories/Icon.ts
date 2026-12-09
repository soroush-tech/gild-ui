import { iconData } from '../icons/icons'
import { textColorTokens } from './storiesOptions'

/** The controls the stories of `Icon` show, on every platform. */
export const iconControls: string[] = ['name', 'color', 'size']

/** The argTypes of `Icon`'s stories, on every platform. */
export const iconArgTypes = {
  name: {
    control: { type: 'select' },
    options: Object.keys(iconData),
    description: 'Registry key of the icon to render.',
    table: { category: 'Content' },
  },
  color: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Icon color - resolves from `theme.text` and fills the SVG via `currentColor`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  size: {
    control: 'text',
    description: 'Sets both width and height - any valid CSS length.',
    table: { category: 'Layout', defaultValue: { summary: '1.5rem' } },
  },
} as const
