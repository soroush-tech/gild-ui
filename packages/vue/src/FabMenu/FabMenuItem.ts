import { defineComponent, h, type SlotsType } from 'vue'
import { declare } from '../props'
import { Fab } from '../Fab'
import { fabMenuItemAttribute, fabMenuItemDefaultColor } from '@gild-ui/shared/styles/FabMenu'
import { useFabMenu } from './FabMenuContext'
import type { FabMenuItemProps, FabMenuItemSlots } from './FabMenuItem.types'

type Listener = (event: MouseEvent) => void

/**
 * @description One action of a `FabMenu`: an extended `Fab` of the menu's size - a pill with an
 * icon and a label. Pressing it runs `@click` and closes the menu, and focus goes back to the
 * trigger. It takes any `Fab` prop but its shape.
 */
export const FabMenuItem = defineComponent<
  FabMenuItemProps,
  Record<never, never>,
  string,
  SlotsType<FabMenuItemSlots>
>(
  (props, { attrs, slots }) => {
    const menu = useFabMenu('FabMenuItem')
    return () => {
      const { onClick, ...rest }: Readonly<Record<string, unknown>> = attrs
      const listeners = [onClick].flat().filter(Boolean) as Listener[]
      return h(
        Fab,
        {
          ...rest,
          [fabMenuItemAttribute]: '',
          variant: 'extended',
          size: menu.value.size,
          color: props.color ?? fabMenuItemDefaultColor,
          onClick: (event: MouseEvent) => {
            for (const listener of listeners) listener(event)
            menu.value.close(event)
          },
        },
        { default: () => slots.default?.(), ...(slots.icon && { startIcon: slots.icon }) }
      )
    }
  },
  { name: 'FabMenuItem', inheritAttrs: false, props: declare('color'), slots: {} }
)
