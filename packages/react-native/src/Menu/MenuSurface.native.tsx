import type { ReactNode } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import type { PaperElevation } from '@gild-ui/shared/props/Paper'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides, type SlotOverride } from '../platform/overrides'
import { MenuPaper } from './MenuPaper'
import { styled } from '@gild-ui/react-core/style/styled'
import { Portal } from '../Portal'

// What a menu and a context menu draw over the screens, on a phone: a layer in the app's `PortalHost`,
// a press anywhere on which but the list closes the menu, and the list's surface on it, placed where
// the menu measured it. The surface is the web's `paper` slot, a Paper's look.

const MenuLayer = styled('div', {
  label: 'MenuLayer',
  shouldForwardProp: createShouldForwardProp(['layer']),
})<{ layer: keyof Theme['zOrder']; onLayout: () => void }>(({ theme, layer }) => ({
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  zIndex: theme.zOrder[layer],
}))

// Over the whole layer, behind the surface: a press on it is a press away from the menu.
const MenuBackdrop = styled('button', { label: 'MenuBackdrop' })({
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
})

export interface MenuSurfaceProps {
  layer: keyof Theme['zOrder']
  elevation: PaperElevation
  borderRadius?: keyof Theme['radii']
  /** Where the list goes in the layer, once measured. */
  placement: { top: number; left: number } | null
  /** The menu's `slotProps.paper`. */
  paperProps?: SlotOverride
  /** The surface to draw: `MenuPaper`, or a slot of its own over it. */
  Paper?: typeof MenuPaper
  layerRef: (node: unknown) => void
  onLayerLayout: () => void
  onSurfaceLayout: (event: LayoutChangeEvent) => void
  /** A press away from the list. */
  onDismiss: (event: Event) => void
  children: ReactNode
}

/** @description The layer and the surface of a menu's list, over the screens. */
export function MenuSurface({
  layer,
  elevation,
  borderRadius,
  placement,
  paperProps,
  Paper = MenuPaper,
  layerRef,
  onLayerLayout,
  onSurfaceLayout,
  onDismiss,
  children,
}: Readonly<MenuSurfaceProps>) {
  return (
    <Portal>
      <MenuLayer ref={layerRef} layer={layer} onLayout={onLayerLayout}>
        <MenuBackdrop aria-hidden onClick={() => onDismiss(new Event('blur'))} />
        <Paper
          {...mergeOverrides(paperProps)}
          elevation={elevation}
          borderRadius={borderRadius}
          placement={placement}
          onLayout={onSurfaceLayout}
        >
          {children}
        </Paper>
      </MenuLayer>
    </Portal>
  )
}
