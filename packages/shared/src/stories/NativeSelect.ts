import { borderRadius, m, maxWidth, minWidth, p, width } from './storiesArgs'
import { textColorTokens, textInputColorTokens } from './storiesOptions'
import {
  fieldFullWidth,
  fieldVariant,
  selectBg,
  selectDisabled,
  selectIconName,
  selectPlaceholder,
  selectSize,
} from './fieldStories'

/** The controls the stories of `NativeSelect` show, on every platform. */
export const nativeSelectControls: string[] = [
  'variant',
  'color',
  'textColor',
  'bg',
  'size',
  'borderRadius',
  'options',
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

/** The argTypes of `NativeSelect`'s stories, on every platform. */
export const nativeSelectArgTypes = {
  borderRadius,
  options: {
    control: 'object',
    description: 'The options to populate the select with - `{ label, value }` each.',
    table: { category: 'Content' },
  },
  variant: fieldVariant,
  color: {
    control: { type: 'select' },
    options: textInputColorTokens,
    description: 'Focus/active border color - resolves to `theme.palette[color]`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  textColor: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Text color of the selected value - resolves against `theme.text`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  bg: selectBg,
  size: selectSize,
  disabled: selectDisabled,
  error: {
    control: 'boolean',
    description: 'Marks the field as invalid - applies error border color.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  required: {
    control: 'boolean',
    description: 'Marks the native select as required.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  fullWidth: fieldFullWidth,
  placeholder: selectPlaceholder,
  iconName: selectIconName,
  p,
  m,
  width,
  minWidth,
  maxWidth,
} as const
