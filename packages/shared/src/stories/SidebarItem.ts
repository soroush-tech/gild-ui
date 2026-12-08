import { iconData } from '../icons/icons'
import { buttonColorTokens, textInputSizeTokens } from './storiesOptions'

/** The controls the stories of `SidebarItem` show, on every platform. */
export const sidebarItemControls: string[] = [
  'icon',
  'label',
  'variant',
  'color',
  'size',
  'isSelected',
  'disabled',
]

/** The argTypes of `SidebarItem`'s stories, on every platform. */
export const sidebarItemArgTypes = {
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    // Its tokens as the type: a `color` name otherwise gets a color picker, which takes a string.
    type: { name: 'enum', value: buttonColorTokens },
    description: 'Palette the selected fill and press highlight derive from.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: 'Padding and font size - resolves against `theme.sizes`.',
    table: { category: 'Layout', defaultValue: { summary: 'sm' } },
  },
  icon: {
    control: 'select',
    options: Object.keys(iconData),
    description: 'Icon shown in both the collapsed and open states.',
    table: { category: 'Content' },
  },
  label: {
    control: 'text',
    description: 'Accessible name; also the default visible content while open.',
    table: { category: 'Content' },
  },
  variant: {
    control: 'radio',
    options: ['text', 'outlined', 'plain'],
    description:
      'Borderless (`text`), bordered (`outlined`), or `plain` - no fill or hover feedback.',
    table: { category: 'Visual' },
  },
  isSelected: {
    control: 'boolean',
    description: 'Active state - drives `aria-pressed` and the selected fill.',
    table: { category: 'State' },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables the item.',
    table: { category: 'State' },
  },
} as const
