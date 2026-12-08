import { createShouldForwardProp, props } from './shouldForwardProp'
import type { RadioColor, RadioSize, RadioValue } from '../props/Radio'
import type { StyleTheme } from '../theme/themes'

export {
  selectionColorStyles as radioColorStyles,
  selectionIconShouldForwardProp as radioIconShouldForwardProp,
  selectionIconStyles as radioIconStyles,
  selectionInputStyles as radioInputStyles,
  selectionLabelShouldForwardProp as radioLabelShouldForwardProp,
  selectionLabelStyles as radioLabelStyles,
} from './selectionControl'

/** What the root's styles read. */
export interface RadioStyleProps {
  theme: StyleTheme
  color?: RadioColor
  size?: RadioSize
  disabled?: boolean
}

export const radioShouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'size',
  'disabled',
])

/** The icon a radio shows: the class of its element, which the root's styles show or hide by the input's state. */
export const radioIconClasses = { unchecked: 'rb-unchecked', checked: 'rb-checked' } as const

export const radioBaseStyles = ({ disabled, theme }: RadioStyleProps) => ({
  display: 'inline-flex',
  alignItems: 'center',
  position: 'relative' as const,
  cursor: disabled ? 'not-allowed' : 'pointer',
  gap: theme.space[1],
  userSelect: 'none' as const,
  ...(disabled && { opacity: 0.5 }),
  // Both icon spans are always in the DOM. CSS toggles visibility via the
  // native :checked state so uncontrolled mode works without JS re-renders.
  '& input:not(:checked) ~ span > .rb-checked': { display: 'none' },
  '& input:checked ~ span > .rb-unchecked': { display: 'none' },
  '&:has(input:focus-visible) > span:first-of-type': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: '2px',
    borderRadius: '50%',
  },
})

/**
 * Whether a radio is checked: its own `checked` wins; else, given the value its group holds, whether
 * that is the radio's `value`; else not known (the platform's own state decides).
 */
export const isRadioChecked = (
  checked: boolean | undefined,
  value: RadioValue | undefined,
  groupValue: RadioValue | undefined
): boolean | undefined => {
  if (checked !== undefined) return checked
  if (groupValue === undefined) return undefined
  return groupValue === value
}
