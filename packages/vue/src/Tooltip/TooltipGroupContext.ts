import type { ComputedRef, InjectionKey } from 'vue'
import type { TooltipGroupState } from '@gild-ui/shared/dom/tooltip'

/** The group a `TooltipGroup` gives the tooltips inside it: the Vue form of the web's context. */
export const TooltipGroupContext: InjectionKey<ComputedRef<TooltipGroupState<Event>>> =
  Symbol('TooltipGroup')
