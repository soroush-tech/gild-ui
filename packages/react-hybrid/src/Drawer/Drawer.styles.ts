import type { DrawerAnchor } from '@gild-ui/shared/props/Drawer'
import {
  keyframes,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'

/** What the panel's styles read. */
export interface DrawerPanelStyleProps {
  anchor: DrawerAnchor
  duration: number
  hasBackdrop: boolean
}

const isSide = (anchor: DrawerAnchor) => anchor === 'left' || anchor === 'right'

// The web's move in, from its edge, run by the browser as the popover opens (scripts or not).
const slideIn: Record<DrawerAnchor, string> = {
  left: keyframes({ from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } }),
  right: keyframes({ from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } }),
  top: keyframes({ from: { transform: 'translateY(-100%)' }, to: { transform: 'translateY(0)' } }),
  bottom: keyframes({
    from: { transform: 'translateY(100%)' },
    to: { transform: 'translateY(0)' },
  }),
}

// Where the web's panel is pinned: to its edge, and along the whole of it.
const EDGE: Record<DrawerAnchor, SharedStyleObject> = {
  left: { top: 0, left: 0, bottom: 0 },
  right: { top: 0, right: 0, bottom: 0 },
  top: { top: 0, left: 0, right: 0 },
  bottom: { bottom: 0, left: 0, right: 0 },
}

/**
 * The panel, filling the axis of its edge (the whole height of a side drawer, the whole width of a top
 * or bottom one). On the web it is the `popover` element: these styles replace the browser's popover
 * box (centred, bordered, padded) with a frame pinned to its edge that slides in as it opens, its
 * backdrop dimmed (`::backdrop`), and hidden where the browser has no Popover API. A phone's panel
 * sits at its edge in its layer, which slides it.
 */
export const drawerPanelStyles: SharedStyleFunction<StyleTheme, DrawerPanelStyleProps> = ({
  theme,
  anchor,
  duration,
  hasBackdrop,
}) => ({
  maxWidth: '100%',
  maxHeight: '100%',
  overflow: 'visible',
  ...(isSide(anchor) ? { height: '100%' } : { width: '100%' }),
  web: {
    position: 'fixed',
    top: 'auto',
    right: 'auto',
    bottom: 'auto',
    left: 'auto',
    ...(EDGE[anchor] as object),
    marginTop: 0,
    marginRight: 0,
    marginBottom: 0,
    marginLeft: 0,
    paddingTop: 0,
    paddingRight: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    borderStyle: 'none',
    backgroundColor: 'transparent',
    color: 'inherit',
    '&:popover-open': {
      animationName: slideIn[anchor],
      animationDuration: `${duration}ms`,
      animationTimingFunction: 'ease-out',
    },
    '&::backdrop': { backgroundColor: hasBackdrop ? theme.background.backdrop : 'transparent' },
    '@media (prefers-reduced-motion: reduce)': { '&:popover-open': { animationName: 'none' } },
    // Without the Popover API the browser never hides a closed popover, and this fixed panel would
    // cover the page: it stays hidden there.
    '@supports not selector(:popover-open)': { display: 'none' },
  },
})
