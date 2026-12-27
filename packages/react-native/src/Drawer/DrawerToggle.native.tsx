import type { DrawerToggleProps } from '@gild-ui/react-core/Drawer/Drawer.types'
import { Button } from '../Button'
import { drawers } from './drawers'

/**
 * @description The button that opens and closes a `Drawer`, found by its `id`. Takes every `Button`
 * prop.
 */
export function DrawerToggle({
  drawer,
  action = 'toggle',
  onClick,
  ...rest
}: Readonly<DrawerToggleProps>) {
  return (
    <Button
      type="button"
      {...rest}
      onClick={(event) => {
        onClick?.(event)
        drawers.get(drawer)?.(action, event)
      }}
    />
  )
}
