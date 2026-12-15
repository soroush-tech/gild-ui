import { m, maxWidth, minWidth, p, width } from './storiesArgs'
import {
  borderRadiiTokens,
  selectColorTokens,
  selectVariantTokens,
  textColorTokens,
} from './storiesOptions'
import {
  selectBg,
  selectDisabled,
  selectIconName,
  selectPlaceholder,
  selectSize,
} from './fieldStories'

/** The controls the stories of `Select` show, on every platform. */
export const selectControls: string[] = [
  'native',
  'multiple',
  'autoWidth',
  'defaultOpen',
  'variant',
  'color',
  'textColor',
  'bg',
  'size',
  'borderRadius',
  'disabled',
  'error',
  'required',
  'fullWidth',
  'placeholder',
  'iconName',
  'p',
  'm',
  'width',
  'minWidth',
  'maxWidth',
]

/** The argTypes of `Select`'s stories, on every platform. */
export const selectArgTypes = {
  defaultOpen: {
    control: 'boolean',
    description: 'Open at first, uncontrolled - takes effect when the story is reloaded.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  native: {
    control: 'boolean',
    description: 'Render a native `<select>` (single-select) instead of the custom listbox.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  multiple: {
    control: 'boolean',
    description: 'Allow selecting several options. Ignored on the native path.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  autoWidth: {
    control: 'boolean',
    description:
      "Size the trigger to the current selection. When `false` (default) it reserves the widest option's width, avoiding layout shift on selection.",
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  variant: {
    control: { type: 'select' },
    options: selectVariantTokens,
    description:
      '`outlined`/`default` - full border box · `underline` - bottom border only · `text` - no border.',
    table: { category: 'Visual', defaultValue: { summary: 'default' } },
  },
  color: {
    control: { type: 'select' },
    options: selectColorTokens,
    description: 'Focus/active border color - resolves to `theme.palette[color]`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  textColor: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Text color of the trigger value - resolves against `theme.text`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  bg: selectBg,
  size: selectSize,
  borderRadius: {
    control: { type: 'select' },
    options: borderRadiiTokens,
    description:
      'Corner radius - applies only to `default`/`outlined` variants. Resolves against `theme.radii`.',
    table: { category: 'Layout' },
  },
  disabled: selectDisabled,
  error: {
    control: 'boolean',
    description: 'Marks the field as invalid - applies the error border color.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  required: {
    control: 'boolean',
    description: 'Marks the field as required.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  fullWidth: {
    control: 'boolean',
    description: 'Stretches the trigger to fill its container.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  placeholder: selectPlaceholder,
  iconName: selectIconName,
  p,
  m,
  width,
  minWidth,
  maxWidth,
} as const
