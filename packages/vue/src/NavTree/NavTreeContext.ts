import type { ComputedRef, InjectionKey } from 'vue'
import type { NavTreeContextValue } from '@gild-ui/shared/props/NavTree'

export type { NavTreeContextValue } from '@gild-ui/shared/props/NavTree'

/**
 * What a `NavGroup` and a `NavLink` read from the `NavTree` they sit in: the Vue form of the web's
 * context, a computed value under this key. Outside a tree, a link takes `'primary'`.
 */
export const NavTreeContext: InjectionKey<ComputedRef<NavTreeContextValue>> = Symbol('NavTree')
