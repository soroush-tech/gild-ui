import type { TabOwnProps } from '../props/Tab'
import {
  backgroundTokens,
  borderRadiiTokens,
  buttonColorTokens,
  tabIconPositionTokens,
  textColorTokens,
  textInputSizeTokens,
} from './storiesOptions'

// A tab's own look falls back to its row's: the default its color, textColor and size document.
const rowDefault = { summary: "its Tabs'" }

/** The controls the stories of `Tab` show, on every platform. */
export const tabControls: string[] = [
  'label',
  'icon',
  'iconPosition',
  'color',
  'textColor',
  'size',
  'bg',
  'selectedBg',
  'borderRadius',
  'disabled',
  'isWrapped',
  'closeLabel',
  'contextMenuLabel',
  'title',
]

/** The args of `Tab`'s stories, on every platform, after its catalog example's. */
export const tabArgs = { disabled: false, isWrapped: false } satisfies Partial<TabOwnProps>

/**
 * The argTypes of `Tab`'s stories, on every platform. `label` and `icon` are each platform's to
 * describe - and the icon its to map - so here they hold only their control and table.
 */
export const tabArgTypes = {
  label: {
    control: 'text',
    table: { category: 'Content' },
  },
  icon: {
    control: { type: 'select' },
    table: { category: 'Content' },
  },
  iconPosition: {
    control: { type: 'select' },
    options: tabIconPositionTokens,
    description: 'Where the icon sits around the label.',
    table: { category: 'Layout', defaultValue: { summary: 'top' } },
  },
  disabled: {
    control: 'boolean',
    description: "The tab can't be chosen, and the arrow keys pass it.",
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  isWrapped: {
    control: 'boolean',
    description: 'The label may take two lines.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  closeLabel: {
    control: 'text',
    description: "Makes the tab closable: its close button's tooltip. Delete closes it.",
    table: { category: 'Content' },
  },
  contextMenuLabel: {
    control: 'text',
    description:
      "The tooltip of the button that opens the tab's menu (`contextMenuItems`), and the menu's name. Shift+F10 opens it from the focused tab.",
    table: { category: 'Content' },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: "The tab's accent - resolves to `theme.palette`. Its row's when unset.",
    table: { category: 'Visual', defaultValue: rowDefault },
  },
  textColor: {
    control: { type: 'select' },
    options: textColorTokens,
    description: "The label's color - resolves against `theme.text`. Its row's when unset.",
    table: { category: 'Visual', defaultValue: rowDefault },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: "Density - resolves against `theme.sizes`. Its row's when unset.",
    table: { category: 'Layout', defaultValue: rowDefault },
  },
  selectedBg: {
    control: { type: 'select' },
    options: backgroundTokens,
    description: "The tab's ground while selected - resolves against `theme.background`.",
    table: { category: 'Visual', defaultValue: { summary: "its Tabs' selectedBg" } },
  },
  bg: {
    control: { type: 'select' },
    options: backgroundTokens,
    description: "The tab's ground while unselected - resolves against `theme.background`.",
    table: { category: 'Visual' },
  },
  borderRadius: {
    control: { type: 'select' },
    options: borderRadiiTokens,
    description: 'Corner radius - resolves against `theme.radii`.',
    table: { category: 'Visual' },
  },
  title: {
    control: 'text',
    description: 'Hover text.',
    table: { category: 'Content' },
  },
} as const
