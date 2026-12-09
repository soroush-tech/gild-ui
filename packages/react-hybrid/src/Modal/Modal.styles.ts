import type { ModalScroll } from '@gild-ui/shared/props/Modal'
import type { Theme } from '@gild-ui/shared/theme/themes'
import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'

/** What the styles of the root read. */
export interface ModalRootStyleProps {
  scroll: ModalScroll
  layer: keyof Theme['zOrder']
}

/**
 * The root, on its layer. On the web it is fixed over the window, and laid out for how its content
 * scrolls: centred (`paper`), or a column that scrolls itself with the content centred by its margins
 * (`body`). On a phone it fills the platform's modal, which is the window, and its content scrolls itself.
 */
export const modalRootStyles: SharedStyleFunction<StyleTheme, ModalRootStyleProps> = ({
  theme,
  scroll,
  layer,
}) => ({
  zIndex: theme.zOrder[layer],
  web: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    display: 'flex',
    ...(scroll === 'paper'
      ? { alignItems: 'center', justifyContent: 'center' }
      : {
          flexDirection: 'column',
          overflowY: 'auto',
          // Short content is centred; tall content scrolls instead of being clipped.
          '& > :not([aria-hidden="true"])': {
            marginTop: 'auto',
            marginRight: 'auto',
            marginBottom: 'auto',
            marginLeft: 'auto',
          },
        }),
  },
  native: { flex: 1 },
})

/**
 * The backdrop of a modal takes the press that closes it, on both platforms: the web's lets it through
 * otherwise. With `hasBackdrop` off it is there to be pressed, and not seen.
 */
export const modalBackdropStyles = {
  shown: { web: { pointerEvents: 'auto' } },
  clear: { opacity: 0, web: { pointerEvents: 'auto' } },
} satisfies Record<string, SharedStyleObject>

/**
 * The focus trap around the content: on a phone it fills the modal and centres the content in it, and
 * lets a press of its empty part through to the backdrop. The web's root centres it.
 */
export const modalContentStyles: SharedStyleObject = {
  native: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'box-none',
  },
}
