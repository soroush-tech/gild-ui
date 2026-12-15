import {
  computed,
  defineComponent,
  h,
  provide,
  ref,
  type ComponentPublicInstance,
  type PropType,
} from 'vue'
import { flipMenuAlign } from '@gild-ui/shared/dom/menu'
import { mergeOverrides } from '../overrides'
import { elementOf } from '../Tooltip/element'
import { MenuContext, useMenuContext } from '../Menu/MenuContext'
import { MenuListSlot } from '../Menu/MenuListSlot'
import { MenuPaper } from '../Menu/MenuPaper'
import { useMenuPlacement } from '../Menu/placement'

/**
 * A row's submenu: a `MenuList` on its own surface, placed beside the row the way its menu places its
 * list (`align`, the window margin), and drawn on the menu's layer.
 */
export const Submenu = defineComponent<{
  /** The row's entry - the submenu opens beside it. */
  anchor: () => HTMLElement | null
  listId: string
  /** The row's id - it names the submenu. */
  labelledBy: string
}>(
  (props, { slots }) => {
    const menu = useMenuContext()
    const surface = ref<Element | ComponentPublicInstance | null>(null)
    const isFlipped = useMenuPlacement({
      isOpen: () => true,
      anchor: () => props.anchor(),
      surface: () => elementOf(surface.value),
      placement: 'beside',
      align: () => menu.value.align,
      margin: () => menu.value.margin,
    })
    // Opened the other way for want of room, its own submenus go on that way - away from the menu,
    // not back over it.
    provide(
      MenuContext,
      computed(() => ({
        ...menu.value,
        align: isFlipped.value ? flipMenuAlign(menu.value.align) : menu.value.align,
      }))
    )
    return () => {
      const { elevation, layer, margin, listProps } = menu.value
      return h(MenuPaper, { ref: surface, elevation, layer, margin }, () =>
        h(
          MenuListSlot,
          {
            ...mergeOverrides(listProps),
            id: props.listId,
            'aria-labelledby': props.labelledBy,
            width: '100%',
          },
          () => slots.default?.()
        )
      )
    }
  },
  {
    name: 'Submenu',
    props: {
      anchor: { type: Function as PropType<() => HTMLElement | null>, required: true },
      listId: { type: String, required: true },
      labelledBy: { type: String, required: true },
    },
  }
)
