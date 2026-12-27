import { selectionRootStyles } from './selectionRoot'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type { CheckboxColor, CheckboxSize } from '../props/Checkbox'
import type { StyleTheme } from '../theme/themes'

export {
  selectionIconShouldForwardProp as checkboxIconShouldForwardProp,
  selectionIconStyles as checkboxIconStyles,
  selectionInputStyles as checkboxInputStyles,
  selectionLabelShouldForwardProp as checkboxLabelShouldForwardProp,
  selectionLabelStyles as checkboxLabelStyles,
} from './selectionControl'

/** What the root's styles read. */
export interface CheckboxStyleProps {
  theme: StyleTheme
  color: CheckboxColor
  size?: CheckboxSize
  disabled?: boolean
  fullWidth?: boolean
}

export const checkboxShouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'size',
  'disabled',
  'fullWidth',
])

/** The icon a checkbox shows: the class of its element, which the root's styles show or hide by the input's state. */
export const checkboxIconClasses = {
  unchecked: 'cb-unchecked',
  checked: 'cb-checked',
  indeterminate: 'cb-indeterminate',
  /** The check or the dash of the default icons, drawn on the fill. */
  mark: 'cb-mark',
} as const

/**
 * The colors of a checkbox: unchecked, its box in the controls' `track`; checked or indeterminate,
 * filled in its palette color's `main` and marked in its `contrastText`. A custom icon takes the color
 * of its state.
 */
export const checkboxColorStyles = ({
  theme,
  color,
}: Pick<CheckboxStyleProps, 'theme' | 'color'>) => {
  const { main, contrastText } = theme.palette[color]
  return {
    '& .cb-unchecked': { color: theme.control.track },
    '& .cb-checked, & .cb-indeterminate': { color: main },
    '& .cb-checked .cb-mark': { stroke: contrastText },
    '& .cb-indeterminate .cb-mark': { fill: contrastText },
  }
}

export const checkboxBaseStyles = (props: CheckboxStyleProps) =>
  selectionRootStyles(
    props,
    {
      // All three icon spans are always in the DOM. CSS toggles visibility via
      // native :checked / :indeterminate - no JS re-renders needed. Indeterminate
      // selectors come last so they override the :checked rules via cascade.
      '& input:not(:checked):not(:indeterminate) ~ span > .cb-checked': { display: 'none' },
      '& input:not(:checked):not(:indeterminate) ~ span > .cb-indeterminate': { display: 'none' },
      '& input:checked:not(:indeterminate) ~ span > .cb-unchecked': { display: 'none' },
      '& input:checked:not(:indeterminate) ~ span > .cb-indeterminate': { display: 'none' },
      '& input:indeterminate ~ span > .cb-unchecked': { display: 'none' },
      '& input:indeterminate ~ span > .cb-checked': { display: 'none' },
    },
    '3px'
  )

export const checkboxFullWidthStyles = ({ fullWidth }: Pick<CheckboxStyleProps, 'fullWidth'>) =>
  fullWidth ? ({ display: 'flex', width: '100%' } as const) : {}

/** What a checkbox shows: indeterminate wins over checked. */
export type CheckboxState = 'unchecked' | 'checked' | 'indeterminate'

/** What a checkbox shows, from its checked and indeterminate state. */
export const checkboxState = (checked: boolean, indeterminate: boolean): CheckboxState => {
  if (indeterminate) return 'indeterminate'
  return checked ? 'checked' : 'unchecked'
}

/** The checked state a screen reader is told: `'mixed'` for an indeterminate checkbox. */
export const checkboxAriaChecked = (state: CheckboxState): boolean | 'mixed' => {
  if (state === 'indeterminate') return 'mixed'
  return state === 'checked'
}
