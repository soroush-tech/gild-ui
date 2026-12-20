import { animation } from '@umber-style/motion'
import { keyframes } from '@umber-style/core'
import { createShouldForwardProp } from './shouldForwardProp'
import type { DrawerAnchor } from '../props/Drawer'
import type { StyleTheme } from '../theme/themes'

export const drawerShouldForwardProp = createShouldForwardProp([
  'anchor',
  'duration',
  'hasBackdrop',
])

const slideIn: Record<DrawerAnchor, string> = {
  left: keyframes({ from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } }),
  right: keyframes({ from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } }),
  top: keyframes({ from: { transform: 'translateY(-100%)' }, to: { transform: 'translateY(0)' } }),
  bottom: keyframes({
    from: { transform: 'translateY(100%)' },
    to: { transform: 'translateY(0)' },
  }),
}

const anchorPosition: Record<DrawerAnchor, Record<string, string | number>> = {
  left: { top: 0, left: 0, bottom: 0, height: '100%' },
  right: { top: 0, right: 0, bottom: 0, height: '100%' },
  top: { top: 0, left: 0, right: 0, width: '100%' },
  bottom: { bottom: 0, left: 0, right: 0, width: '100%' },
}

/**
 * The `popover` element of a drawer: the browser shows it in the top layer, closes it on Escape or a
 * click outside, and hides it while closed - no JavaScript needed. These styles replace the user-agent
 * popover box (centred, bordered, padded) with a frame pinned to one edge that slides in when it
 * opens; the Paper inside is the visible surface.
 */
export const drawerPanelStyles = ({
  theme,
  anchor,
  duration,
  hasBackdrop,
}: {
  theme: StyleTheme
  anchor: DrawerAnchor
  duration: number
  hasBackdrop: boolean
}) => ({
  position: 'fixed' as const,
  inset: 'auto',
  margin: 0,
  padding: 0,
  border: 'none',
  background: 'transparent',
  color: 'inherit',
  maxWidth: '100%',
  maxHeight: '100%',
  overflow: 'visible' as const,
  ...anchorPosition[anchor],
  '&:popover-open': {
    ...animation({ keyframes: slideIn[anchor], duration, easing: 'ease-out', reduce: 'none' }),
  },
  '&::backdrop': {
    backgroundColor: hasBackdrop ? theme.background.backdrop : 'transparent',
  },
  '@media (prefers-reduced-motion: reduce)': {
    '&:popover-open': { animation: 'none' },
  },
  // Without the Popover API the browser never hides a closed popover, and this fixed panel would
  // cover the page - so it stays hidden there.
  '@supports not selector(:popover-open)': {
    display: 'none',
  },
})
