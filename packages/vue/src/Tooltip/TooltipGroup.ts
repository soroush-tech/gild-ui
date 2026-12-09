import { computed, defineComponent, provide, type SlotsType } from 'vue'
import type { TooltipGroupOwnProps } from '@gild-ui/shared/props/Tooltip'
import { createTooltipGroupState } from '@gild-ui/shared/dom/tooltip'
import { declare, type Slot } from '../props'
import { TooltipGroupContext } from './TooltipGroupContext'

/** The props of `TooltipGroup`: how long its window is. The tooltips are the default slot. */
export type TooltipGroupProps = TooltipGroupOwnProps

/** The slots of the `TooltipGroup` component: the tooltips. */
export interface TooltipGroupSlots {
  default?: Slot
}

/**
 * @description Lets the tooltips inside it open at once, with no enter delay, when the pointer or
 * the focus moves to the next one just after another closed - a toolbar or a rail read from one icon
 * to the next. It renders nothing of its own. Tooltips outside a group are unchanged, a touch keeps
 * its own delay, and a tooltip whose `isOpen` the app controls is left alone.
 */
export const TooltipGroup = defineComponent<
  TooltipGroupProps,
  Record<never, never>,
  string,
  SlotsType<TooltipGroupSlots>
>(
  (props, { slots }) => {
    provide(
      TooltipGroupContext,
      computed(() => createTooltipGroupState<Event>(props.skipDelayDuration ?? 300))
    )
    return () => slots.default?.()
  },
  { name: 'TooltipGroup', props: declare('skipDelayDuration'), slots: {} }
)
