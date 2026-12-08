import { createShouldForwardProp } from './shouldForwardProp'
import type { ModalScroll } from '../props/Modal'
import type { StyleTheme, Theme } from '../theme/themes'

export const modalShouldForwardProp = createShouldForwardProp(['scroll', 'layer'])

/** The root: fixed over the page, on its layer, laid out for how its content scrolls. */
export const modalRootStyles = ({
  theme,
  scroll,
  layer,
}: {
  theme: StyleTheme
  scroll: ModalScroll
  layer: keyof Theme['zOrder']
}) => ({
  position: 'fixed' as const,
  inset: 0,
  zIndex: theme.zOrder[layer],
  display: 'flex',
  // The Backdrop is `position: fixed`, so it stays a full-viewport scrim and is
  // unaffected by this flex layout regardless of scroll mode.
  ...(scroll === 'paper'
    ? // Centre the content; it scrolls within the consumer's surface.
      { alignItems: 'center', justifyContent: 'center' }
    : // The root itself scrolls. `margin: auto` centres short content but collapses
      // instead of clipping when the content is taller than the viewport.
      {
        flexDirection: 'column' as const,
        overflowY: 'auto' as const,
        '& > :not([aria-hidden="true"])': { margin: 'auto' },
      }),
})
