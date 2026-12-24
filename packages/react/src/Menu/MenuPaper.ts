'use client'

import { styled } from '@gild-ui/react-core/style/styled'
import { keep } from '@umber-style/rtl'
import {
  menuPaperElevation,
  menuPaperShouldForwardProp,
  menuPaperStyles,
  type MenuPaperStyleProps,
} from '@gild-ui/shared/styles/Menu'

export type MenuPaperProps = MenuPaperStyleProps

// The surface a `Paper` would draw, on an element that can be placed: fixed in the window,
// as high as the window allows, scrolling a long list. Hidden until placed (`useMenuPlacement`
// shows it), so it never shows at the wrong spot.
export const MenuPaper = styled('div', {
  name: 'Menu',
  slot: 'paper',
  label: 'MenuPaper',
  shouldForwardProp: menuPaperShouldForwardProp,
})<MenuPaperProps>(menuPaperStyles(keep), menuPaperElevation)
