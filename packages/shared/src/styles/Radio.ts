import { selectionRootStyles } from './selectionRoot'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type { RadioColor, RadioSize, RadioValue } from '../props/Radio'
import type { StyleTheme } from '../theme/themes'

export {
  selectionIconShouldForwardProp as radioIconShouldForwardProp,
  selectionIconStyles as radioIconStyles,
  selectionInputStyles as radioInputStyles,
  selectionLabelShouldForwardProp as radioLabelShouldForwardProp,
  selectionLabelStyles as radioLabelStyles,
} from './selectionControl'

/** What the root's styles read. */
export interface RadioStyleProps {
  theme: StyleTheme
  color: RadioColor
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

/**
 * The colors of a radio: unchecked, its ring in the controls' `track`; chosen, its ring and its dot in
 * its palette color's `main`. A custom icon takes the color of its state.
 */
export const radioColorStyles = ({ theme, color }: Pick<RadioStyleProps, 'theme' | 'color'>) => ({
  '& .rb-unchecked': { color: theme.control.track },
  '& .rb-checked': { color: theme.palette[color].main },
})

export const radioBaseStyles = (props: RadioStyleProps) =>
  selectionRootStyles(
    props,
    {
      // Both icon spans are always in the DOM. CSS toggles visibility via the
      // native :checked state so uncontrolled mode works without JS re-renders.
      '& input:not(:checked) ~ span > .rb-checked': { display: 'none' },
      '& input:checked ~ span > .rb-unchecked': { display: 'none' },
    },
    '50%'
  )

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
