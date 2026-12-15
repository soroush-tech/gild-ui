'use client'

import { useMemo, type ReactNode } from 'react'
import { flipMenuAlign } from '@gild-ui/shared/dom/menu'
import { AnchorLayer } from '../base'
import { MenuLayer } from '../base/MenuLayer'
import { useMenuPlacement } from '../Menu/hooks/useMenuPlacement'
import { MenuContext, useMenuContext } from '../Menu/MenuContext'
import { MenuListSlot } from '../Menu/MenuListSlot'
import { MenuPaper, MenuScroll } from '../Menu/MenuPaper'

export interface SubmenuProps {
  /** The row's entry: the submenu opens beside it. */
  anchor: () => unknown
  listId: string
  /** The row's id - it names the submenu. */
  labelledBy: string
  /** Closes the submenu: a press beside it or the back button, on a phone. */
  onClose: () => void
  children: ReactNode
}

/**
 * A row's submenu: a `MenuList` on its own surface, placed beside the row the way its menu places its
 * list (`align`, the margin) - or under it (or over it) when there is no room on either side, as on a
 * phone - and drawn on the menu's layer.
 */
export function Submenu({ anchor, listId, labelledBy, onClose, children }: Readonly<SubmenuProps>) {
  const menu = useMenuContext()
  const { align, margin, elevation, layer, listProps } = menu
  const { placement, surfaceRef, surfaceProps, layerProps } = useMenuPlacement({
    isOpen: true,
    anchor,
    placement: 'beside',
    align,
    margin,
  })
  // Opened the other way for want of room, its own submenus go on that way - away from the menu, not
  // back over it.
  const isFlipped = placement?.isFlipped ?? false
  const context = useMemo(
    () => ({ ...menu, align: isFlipped ? flipMenuAlign(align) : align }),
    [menu, isFlipped, align]
  )
  return (
    <MenuLayer layer={layer} onClose={onClose}>
      <AnchorLayer {...layerProps}>
        <MenuPaper
          ref={surfaceRef}
          {...surfaceProps}
          elevation={elevation}
          layer={layer}
          margin={margin}
          placed={placement}
        >
          <MenuScroll>
            <MenuContext.Provider value={context}>
              <MenuListSlot {...listProps} id={listId} aria-labelledby={labelledBy} width="100%">
                {children}
              </MenuListSlot>
            </MenuContext.Provider>
          </MenuScroll>
        </MenuPaper>
      </AnchorLayer>
    </MenuLayer>
  )
}
