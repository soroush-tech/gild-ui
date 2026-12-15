import { createShouldForwardProp } from './shouldForwardProp'
import type { PopoverOrigin } from '../props/Popover'
import type { Theme } from '../theme/themes'

/** Where both origins are when they are not given: the top of the start side. */
export const popoverOriginDefault: PopoverOrigin = { vertical: 'top', horizontal: 'left' }

export const popoverPositionerShouldForwardProp = createShouldForwardProp(['isPositioned'])

/**
 * The measured, positioned wrapper. Kept transparent so the inner Paper owns the visuals - its rounded
 * corners are never clipped. Hidden until first positioned.
 */
export const popoverPositionerStyles = ({ isPositioned }: { isPositioned: boolean }) => ({
  position: 'absolute' as const,
  ...(isPositioned ? {} : { opacity: 0 }),
})

/** The surface: it scrolls what does not fit, and keeps a gap to the window. */
export const popoverSurfaceStyles = {
  overflowY: 'auto' as const,
  overflowX: 'hidden' as const,
  minWidth: 16,
  minHeight: 16,
  maxWidth: 'calc(100vw - 32px)',
  maxHeight: 'calc(100vh - 32px)',
  outline: 0,
}

/** The gap to the window's edges in pixels, for the placement: the spacing token resolved, or `null`. */
export const popoverMargin = (
  theme: { space: Theme['space'] },
  marginThreshold: Exclude<keyof Theme['space'], 'auto'> | null
): number | null =>
  marginThreshold == null ? null : Number.parseFloat(String(theme.space[marginThreshold]))
