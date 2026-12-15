import type { StyleTheme } from '../theme/themes'

/** A rule that hides an icon of the control while the input is in another state. */
type Hidden = { display: 'none' }

/**
 * The root of a checkbox or a radio: the control and its label in a row, dimmed when disabled. Every
 * icon of the control is in the markup, and the selectors of `iconRules` hide the ones the native
 * input's state does not show; the focused input draws its ring around the icon box, rounded by
 * `focusRadius`.
 */
export const selectionRootStyles = <IconRules extends Record<string, Hidden>>(
  { disabled, theme }: { disabled?: boolean; theme: StyleTheme },
  iconRules: IconRules,
  focusRadius: string
) => ({
  display: 'inline-flex',
  alignItems: 'center',
  position: 'relative' as const,
  cursor: disabled ? 'not-allowed' : 'pointer',
  gap: theme.space[1],
  userSelect: 'none' as const,
  ...(disabled && { opacity: 0.5 }),
  ...iconRules,
  '&:has(input:focus-visible) > span:first-of-type': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: '2px',
    borderRadius: focusRadius,
  },
})
