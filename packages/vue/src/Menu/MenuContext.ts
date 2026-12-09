import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'
import { useTheme } from '@umber-style/vue'
import type { MenuContextValue as SharedMenuContextValue } from '@gild-ui/shared/props/Menu'
import type { MenuItemValue } from '@gild-ui/shared/props/MenuItem'
import type { SlotOverride } from '../overrides'

// What a menu gives its lists and rows: how its lists are placed and drawn, and whom a chosen row
// tells. Internal - not exported from the entry.

/** How a menu's lists are placed and drawn - a submenu opens the way its menu does. */
export type MenuContextValue = SharedMenuContextValue<SlotOverride>

export const MenuContext: InjectionKey<ComputedRef<MenuContextValue>> = Symbol('Menu')

/**
 * Given by a `Menu` round its lists: told when any row anywhere in the menu is chosen, with or without
 * a `value`, so the whole menu can close.
 */
export const MenuActivationContext: InjectionKey<
  (value: MenuItemValue | undefined, event: Event) => void
> = Symbol('MenuActivation')

/** The surrounding menu's settings - or, for a `MenuList` on its own, `Menu`'s defaults. Call it in `setup`. */
export function useMenuContext(): ComputedRef<MenuContextValue> {
  const theme = useTheme()
  const menu = inject(MenuContext, null)
  return (
    menu ??
    computed(() => ({
      align: 'start',
      margin: Number.parseFloat(String(theme.value.space[2])),
      elevation: 8,
      layer: 'modal',
    }))
  )
}
