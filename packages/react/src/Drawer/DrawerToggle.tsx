'use client'

import { Button } from '../Button'
import type { DrawerToggleProps } from '@gild-ui/react-core/Drawer/Drawer.types'

export type { DrawerToggleProps } from '@gild-ui/react-core/Drawer/Drawer.types'

/**
 * @description The button that opens and closes a `Drawer`, through the HTML
 * `popovertarget` attribute - it works without JavaScript. Takes every `Button` prop.
 */
export function DrawerToggle({ drawer, action = 'toggle', ...rest }: Readonly<DrawerToggleProps>) {
  return <Button popoverTarget={drawer} popoverTargetAction={action} {...rest} />
}
