'use client'

import { panelToggleProps } from '../base/popoverPanel'
import { Button } from '../Button'
import type { DrawerToggleProps } from '@gild-ui/react-core/Drawer/Drawer.types'

/**
 * The button that shows, hides or toggles a `Drawer`: by the HTML `popovertarget` attribute on the web,
 * which works with no script; by the drawer's `id` on a phone. It takes every prop of `Button`. Its
 * props are `@gild-ui/react`'s.
 */
export function DrawerToggle({
  drawer,
  action = 'toggle',
  onClick,
  ...rest
}: Readonly<DrawerToggleProps>) {
  return <Button {...rest} {...panelToggleProps(drawer, action, onClick as never)} />
}
