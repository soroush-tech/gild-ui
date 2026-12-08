import { computed, defineComponent, h, provide, ref, type SlotsType } from 'vue'
import { space } from '@soroush.tech/styled-system'
import {
  ACCORDION_KEYS,
  ACCORDION_SUMMARIES,
  accordionGroupShouldForwardProp,
  accordionGroupStyles,
  getAccordionTarget,
} from '@gild-ui/shared/styles/AccordionGroup'
import { styled } from '../../styled'
import { declare, flag, rootProps } from '../../props'
import { useDefaultProps } from '../../useDefaultProps'
import { AccordionGroupContext } from '../AccordionContext'
import type { AccordionGroupProps, AccordionGroupSlots } from './AccordionGroup.types'

const GroupRoot = styled('div', {
  name: 'AccordionGroup',
  label: 'AccordionGroup',
  shouldForwardProp: accordionGroupShouldForwardProp,
  systemProps: [space],
})(accordionGroupStyles)

/**
 * @description A column of accordions that move by the keys - ArrowDown and ArrowUp step between
 * their summaries (round the ends), Home and End go to the first and last - and, with
 * `isExclusive`, keep one open at a time. A summary that is off is skipped. An accordion given
 * `isExpanded` is its owner's, and the group leaves it alone.
 */
export const AccordionGroup = defineComponent<
  AccordionGroupProps,
  Record<never, never>,
  string,
  SlotsType<AccordionGroupSlots>
>(
  (props, { attrs, slots }) => {
    const defaults = useDefaultProps('AccordionGroup')
    const openId = ref<string | null | undefined>(undefined)
    provide(
      AccordionGroupContext,
      computed(() => ({
        isExclusive: props.isExclusive ?? defaults.value.isExclusive ?? false,
        openId: openId.value,
        setOpenId: (id: string | null) => {
          openId.value = id
        },
      }))
    )

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!ACCORDION_KEYS.has(event.key)) return
      const root = event.currentTarget as HTMLElement
      const summaries = [...root.querySelectorAll<HTMLElement>(ACCORDION_SUMMARIES)]
      const from = summaries.indexOf(event.target as HTMLElement)
      // A key on anything but a summary - a button in a region - is that control's own.
      if (from === -1) return
      event.preventDefault()
      getAccordionTarget(summaries, from, event.key).focus()
    }

    return () =>
      h(
        GroupRoot,
        {
          variant: props.variant ?? defaults.value.variant ?? 'separated',
          onKeydown: handleKeyDown,
          ...rootProps({ style: props.style }, attrs),
        },
        slots
      )
  },
  {
    name: 'AccordionGroup',
    inheritAttrs: false,
    props: { ...declare('variant', 'style'), isExclusive: flag },
    slots: {},
  }
)
