import { inject, type ComputedRef, type InjectionKey } from 'vue'
import type { MenuListContextValue as SharedMenuListContextValue } from '@gild-ui/shared/props/MenuList'

/** What a row reads from the list it sits in: what it looks like, and whom to tell it was chosen. */
export type MenuListContextValue = SharedMenuListContextValue<Event>

/**
 * Given by a `MenuList` to what is inside it: the Vue form of the web's context. A `MenuItem` that
 * finds it is a menu row (`menuitem`); without it, the row is `Select`'s `option`.
 */
export const MenuListContext: InjectionKey<ComputedRef<MenuListContextValue>> = Symbol('MenuList')

/** The list a row sits in, or `null`. Call it in `setup`. */
export const useMenuListContext = (): ComputedRef<MenuListContextValue> | null =>
  inject(MenuListContext, null)
