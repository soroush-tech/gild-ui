'use client'

import { forwardRef, type ForwardedRef } from 'react'
import { Fab } from '#src/Fab'
import { useFabMenu } from '@gild-ui/react-core/FabMenu/FabMenuContext'
import { fabMenuItemDefaultColor } from '@gild-ui/shared/styles/FabMenu'
import type { FabMenuItemProps } from '@gild-ui/react-core/FabMenu/FabMenuItem/FabMenuItem.types'

export type { FabMenuItemProps } from '@gild-ui/react-core/FabMenu/FabMenuItem/FabMenuItem.types'

/**
 * @description One action of a `FabMenu`: an extended `Fab` of the menu's size - a pill with an
 * icon and a label. Pressing it runs `onClick` and closes the menu, and focus goes back to the
 * trigger. It takes any `Fab` prop but its shape.
 */
export const FabMenuItem = forwardRef<HTMLButtonElement, FabMenuItemProps>(function FabMenuItem(
  { icon, children, color, onClick, ...rest }: Readonly<FabMenuItemProps>,
  ref: ForwardedRef<HTMLButtonElement>
) {
  const menu = useFabMenu('FabMenuItem')
  return (
    <Fab
      {...rest}
      ref={ref}
      data-fab-menu-item=""
      variant="extended"
      size={menu.size}
      color={color ?? fabMenuItemDefaultColor}
      startIcon={icon}
      onClick={(event) => {
        onClick?.(event)
        menu.close(event)
      }}
    >
      {children}
    </Fab>
  )
})
