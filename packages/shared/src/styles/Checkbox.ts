import { createShouldForwardProp, props } from './shouldForwardProp'
import type { CheckboxColor, CheckboxSize } from '../props/Checkbox'
import type { StyleTheme } from '../theme/themes'

export {
  selectionColorStyles as checkboxColorStyles,
  selectionIconShouldForwardProp as checkboxIconShouldForwardProp,
  selectionIconStyles as checkboxIconStyles,
  selectionInputStyles as checkboxInputStyles,
  selectionLabelShouldForwardProp as checkboxLabelShouldForwardProp,
  selectionLabelStyles as checkboxLabelStyles,
} from './selectionControl'

/** What the root's styles read. */
export interface CheckboxStyleProps {
  theme: StyleTheme
  color?: CheckboxColor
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
} as const

export const checkboxBaseStyles = ({ disabled, theme }: CheckboxStyleProps) => ({
  display: 'inline-flex',
  alignItems: 'center',
  position: 'relative' as const,
  cursor: disabled ? 'not-allowed' : 'pointer',
  gap: theme.space[1],
  userSelect: 'none' as const,
  ...(disabled && { opacity: 0.5 }),
  // All three icon spans are always in the DOM. CSS toggles visibility via
  // native :checked / :indeterminate - no JS re-renders needed. Indeterminate
  // selectors come last so they override the :checked rules via cascade.
  '& input:not(:checked):not(:indeterminate) ~ span > .cb-checked': { display: 'none' },
  '& input:not(:checked):not(:indeterminate) ~ span > .cb-indeterminate': { display: 'none' },
  '& input:checked:not(:indeterminate) ~ span > .cb-unchecked': { display: 'none' },
  '& input:checked:not(:indeterminate) ~ span > .cb-indeterminate': { display: 'none' },
  '& input:indeterminate ~ span > .cb-unchecked': { display: 'none' },
  '& input:indeterminate ~ span > .cb-checked': { display: 'none' },
  '&:has(input:focus-visible) > span:first-of-type': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: '2px',
    borderRadius: '3px',
  },
})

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
