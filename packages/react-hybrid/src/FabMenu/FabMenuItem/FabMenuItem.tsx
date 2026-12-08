'use client'

import { useContext, type Ref } from 'react'
import { fabMenuItemDefaultColor } from '@gild-ui/shared/styles/FabMenu'
import { Fab } from '../../Fab'
import { FabMenuPlaceContext, useFabMenu } from '../FabMenuContext'
import type { FabMenuItemProps } from '../../../../react/src/FabMenu/FabMenuItem/FabMenuItem.types'

/** Gives `node` to a ref of any kind. */
const assign = (ref: Ref<HTMLButtonElement> | undefined, node: HTMLButtonElement | null) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

/**
 * One action of a `FabMenu`: an extended `Fab` of the menu's size - a pill with an icon and a label,
 * `secondary` unless it is given a color. Pressing it runs `onClick` and closes the menu, and the focus
 * goes back to the trigger. It takes any `Fab` prop but its shape. Its props are `@gild-ui/react`'s.
 */
export function FabMenuItem({
  icon,
  children,
  color,
  onClick,
  ref,
  ...rest
}: Readonly<FabMenuItemProps>) {
  const menu = useFabMenu('FabMenuItem')
  const place = useContext(FabMenuPlaceContext)
  return (
    <Fab
      {...rest}
      ref={(node: HTMLButtonElement | null) => {
        assign(ref, node)
        // The keys pass over an action that is off.
        menu.register(place, rest.disabled ? null : node)
      }}
      variant="extended"
      size={menu.size}
      color={color ?? fabMenuItemDefaultColor}
      startIcon={icon}
      onClick={(event) => {
        onClick?.(event)
        menu.close(event, { returnFocus: true })
      }}
    >
      {children}
    </Fab>
  )
}
