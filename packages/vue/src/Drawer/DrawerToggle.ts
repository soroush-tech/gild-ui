import { defineComponent, h, type SlotsType } from 'vue'
import { declare } from '../props'
import { Button } from '../Button'
import type { ButtonProps } from '../Button/Button.types'
import type { DrawerToggleProps, DrawerToggleSlots } from './Drawer.types'

/**
 * @description The button that opens and closes a `Drawer`, through the HTML `popovertarget`
 * attribute - it works without JavaScript. Takes every `Button` prop and slot.
 */
export const DrawerToggle = defineComponent<
  DrawerToggleProps,
  Record<never, never>,
  string,
  SlotsType<DrawerToggleSlots>
>(
  (props, { attrs, slots }) =>
    () => {
      // The Button's props and attributes, and the two of the popover it names, which are Vue's
      // attributes of a `button` (Vue's types do not list them yet).
      const attributes: Record<string, unknown> = {
        popovertarget: props.drawer,
        popovertargetaction: props.action ?? 'toggle',
        ...attrs,
      }
      return h(Button, attributes as ButtonProps, slots)
    },
  {
    name: 'DrawerToggle',
    inheritAttrs: false,
    props: { ...declare('action'), drawer: { type: String, required: true } },
    slots: {},
  }
)
