import { defineComponent, h, type SlotsType } from 'vue'
import { menuDividerStyles } from '@gild-ui/shared/styles/MenuDivider'
import { styled } from '../styled'
import { declare } from '../props'
import { mergeOverrides } from '../overrides'
import type { MenuDividerProps, MenuDividerSlots } from './MenuDivider.types'

const MenuDividerRoot = styled('li', { name: 'MenuDivider', label: 'MenuDivider' })(
  menuDividerStyles
)

/**
 * @description A `role="separator"` line between groups of rows in a `MenuList`. The arrow keys pass
 * over it.
 */
export const MenuDivider = defineComponent<
  MenuDividerProps,
  Record<never, never>,
  string,
  SlotsType<MenuDividerSlots>
>(
  (props, { attrs }) =>
    () => {
      const { class: className, ...attributes }: Readonly<Record<string, unknown>> = attrs
      return h(MenuDividerRoot, {
        ...mergeOverrides({ style: props.style, class: className }),
        ...attributes,
        role: 'separator',
      })
    },
  { name: 'MenuDivider', inheritAttrs: false, props: declare('style'), slots: {} }
)
