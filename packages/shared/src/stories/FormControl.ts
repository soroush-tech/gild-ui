import { m, p } from './storiesArgs'
import { formColorTokens, formSizeTokens, textColorTokens } from './storiesOptions'

/** The controls the stories of `FormControl` show, on every platform. */
export const formControlControls: string[] = [
  'error',
  'disabled',
  'required',
  'size',
  'fullWidth',
  'color',
  'textColor',
  'p',
  'm',
]

/** The argTypes of `FormControl`'s stories, on every platform. */
export const formControlArgTypes = {
  error: {
    control: 'boolean',
    description: 'Marks the field invalid - trickles to the control and helper text.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables the field - trickles to the control.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  required: {
    control: 'boolean',
    description: 'Marks the field required - trickles to the label indicator and control.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  size: {
    control: { type: 'select' },
    options: formSizeTokens,
    description: 'Control size - trickles to the control.',
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  fullWidth: {
    control: 'boolean',
    description: 'Stretches the field and control to fill the container.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: formColorTokens,
    description: 'Accent color - trickles to the control.',
    table: { category: 'Visual' },
  },
  textColor: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Text color for the label/helper/input - resolves against `theme.text`.',
    table: { category: 'Visual' },
  },
  p,
  m,
} as const
