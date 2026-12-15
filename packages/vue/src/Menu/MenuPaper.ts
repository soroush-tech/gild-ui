import { keep } from '@umber-style/rtl'
import {
  menuPaperElevation,
  menuPaperShouldForwardProp,
  menuPaperStyles,
} from '@gild-ui/shared/styles/Menu'
import { styled } from '../styled'

// The surface a `Paper` would draw, on an element that can be placed: fixed in the window, as high as
// the window allows, scrolling a long list. Hidden until placed, so it never shows at the wrong spot.
export const MenuPaper = styled('div', {
  name: 'Menu',
  slot: 'paper',
  label: 'MenuPaper',
  shouldForwardProp: menuPaperShouldForwardProp,
})(menuPaperStyles(keep), menuPaperElevation)
