import {
  Comment,
  computed,
  defineComponent,
  Fragment,
  h,
  inject,
  isVNode,
  provide,
  ref,
  useId,
  type SlotsType,
  type VNodeArrayChildren,
  type VNodeChild,
} from 'vue'
import { space } from '@soroush.tech/styled-system'
import {
  accordionRootStyles,
  accordionShouldForwardProp,
  getRegionId,
  getSummaryId,
} from '@gild-ui/shared/styles/Accordion'
import { styled } from '../../styled'
import { declare, flag } from '../../props'
import { mergeOverrides } from '../../overrides'
import { useDefaultProps } from '../../useDefaultProps'
import { Collapse } from '../../Collapse'
import { AccordionContext, AccordionGroupContext } from '../AccordionContext'
import type { AccordionEmits, AccordionProps, AccordionSlots } from './Accordion.types'

const AccordionRoot = styled('div', {
  name: 'Accordion',
  label: 'Accordion',
  shouldForwardProp: accordionShouldForwardProp,
  systemProps: [space],
})(accordionRootStyles)

const AccordionRegion = styled('div', {
  name: 'Accordion',
  slot: 'region',
  label: 'AccordionRegion',
})({})

/**
 * The children of the default slot as the web counts them: fragments and lists opened; comments,
 * `null`, `undefined` and booleans left out.
 */
const childrenOf = (nodes: VNodeArrayChildren): VNodeChild[] =>
  nodes.flatMap((node): VNodeChild[] => {
    if (Array.isArray(node)) return childrenOf(node)
    if (isVNode(node)) {
      if (node.type === Fragment) return childrenOf(node.children as VNodeArrayChildren)
      return node.type === Comment ? [] : [node]
    }
    return node === null || node === undefined || typeof node === 'boolean' ? [] : [node]
  })

/**
 * @description A heading that opens and closes a region, as the web's. The first child of the default
 * slot is the `AccordionSummary`, a button in a heading; the rest is the region it opens - a
 * `role="region"` named by the summary, which in turn `aria-expanded` and `aria-controls` it. Open
 * or closed it owns, until `isExpanded` (`v-model:isExpanded`) takes it over. In an
 * `AccordionGroup` the arrows, Home and End move between the summaries, and the group may keep one
 * open at a time.
 */
export const Accordion = defineComponent<
  AccordionProps,
  AccordionEmits,
  string,
  SlotsType<AccordionSlots>
>(
  (props, { attrs, emit, slots }) => {
    const defaults = useDefaultProps('Accordion')
    const baseId = useId()
    const group = inject(AccordionGroupContext, undefined)
    const ownExpanded = ref(props.defaultExpanded ?? false)
    // An owner's word first; then the group's, once it has been asked to open one; then its own.
    const isExpanded = computed(() => {
      if (props.isExpanded !== undefined) return props.isExpanded
      const { isExclusive = false, openId = undefined } = group?.value ?? {}
      return isExclusive && openId !== undefined ? openId === baseId : ownExpanded.value
    })
    const hasGutters = computed(() => props.hasGutters ?? defaults.value.hasGutters ?? true)
    provide(
      AccordionContext,
      computed(() => ({
        baseId,
        isExpanded: isExpanded.value,
        disabled: props.disabled ?? false,
        hasGutters: hasGutters.value,
        toggle: (event: Event) => {
          const next = !isExpanded.value
          ownExpanded.value = next
          group?.value.setOpenId(next ? baseId : null)
          emit('update:isExpanded', next)
          emit('change', event, next)
        },
      }))
    )
    // The attributes of the root, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs
    return () => {
      const dp = defaults.value
      const { slotProps, style, transition = Collapse } = props
      const [summary, ...region] = childrenOf([slots.default?.()])
      return h(
        AccordionRoot,
        {
          ...attributes,
          borderRadius: props.borderRadius ?? dp.borderRadius,
          bg: props.bg ?? dp.bg,
          textColor: props.textColor ?? dp.textColor,
          ...mergeOverrides(slotProps?.root, { style, class: attributes.class }),
        },
        () => [
          summary,
          h(transition, { isShown: isExpanded.value, shouldAppear: false }, () =>
            h(
              AccordionRegion,
              {
                ...mergeOverrides(slotProps?.region),
                role: 'region',
                id: getRegionId(baseId),
                'aria-labelledby': getSummaryId(baseId),
              },
              () => region
            )
          ),
        ]
      )
    }
  },
  {
    name: 'Accordion',
    inheritAttrs: false,
    props: {
      ...declare('borderRadius', 'bg', 'textColor', 'transition', 'slotProps', 'style'),
      isExpanded: flag,
      defaultExpanded: flag,
      disabled: flag,
      hasGutters: flag,
    },
    emits: { change: () => true, 'update:isExpanded': () => true },
    slots: {},
  }
)
