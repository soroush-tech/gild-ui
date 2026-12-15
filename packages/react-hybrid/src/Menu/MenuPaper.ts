'use client'

import type { ComponentType } from 'react'
import { menuPaperShouldForwardProp } from '@gild-ui/shared/styles/Menu'
import { BaseScrollView, BaseView } from '../base'
import { styled } from '../style/styled'
import { menuPaperStyles, menuScrollStyles, type MenuPaperStyleProps } from './MenuPaper.styles'

export type { MenuPaperStyleProps, MenuPlaced } from './MenuPaper.styles'

/** The surface's props: its own, and what any element takes. */
export type MenuPaperProps = MenuPaperStyleProps & Record<string, unknown>

// The surface of a menu's list, placed against its anchor (`useMenuPlacement`), under the theme's
// `Menu` `paper` slot.
export const MenuPaper = styled(BaseView, {
  name: 'Menu',
  slot: 'paper',
  label: 'MenuPaper',
  shouldForwardProp: (prop) => prop !== 'placed' && menuPaperShouldForwardProp(prop),
})(...menuPaperStyles) as unknown as ComponentType<MenuPaperProps>

// What scrolls inside the surface: the rows past the height the surface may take.
export const MenuScroll = styled(BaseScrollView, { label: 'MenuScroll' })(
  menuScrollStyles
) as unknown as ComponentType<Record<string, unknown>>
