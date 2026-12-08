import { inject, type ComputedRef, type InjectionKey } from 'vue'
import type { FabMenuContextValue } from '@gild-ui/shared/props/FabMenu'

/** What a `FabMenuItem` reads from the `FabMenu` it sits in: the Vue form of the web's context. */
export const FabMenuContext: InjectionKey<ComputedRef<FabMenuContextValue<Event>>> =
  Symbol('FabMenu')

/** The menu a part sits in - a part with none is a mistake, so it says so. Call it in `setup`. */
export function useFabMenu(part: string): ComputedRef<FabMenuContextValue<Event>> {
  const menu = inject(FabMenuContext, null)
  if (!menu) throw new Error(`A ${part} must be inside a FabMenu.`)
  return menu
}
