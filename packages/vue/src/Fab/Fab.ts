import { defineComponent, h, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag, rootProps, type Slot } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Button } from '../Button'
import {
  fabLabelShouldForwardProp,
  fabLabelStyles,
  fabLabelTextStyles,
  fabRootStyles,
  fabShouldForwardProp,
  fabSystemProps,
} from '@gild-ui/shared/styles/Fab'
import type { FabProps, FabSlots } from './Fab.types'

const FabRoot = styled(Button, {
  name: 'Fab',
  label: 'Fab',
  shouldForwardProp: fabShouldForwardProp,
  systemProps: fabSystemProps,
})(fabRootStyles)

const FabLabel = styled('span', {
  name: 'Fab',
  slot: 'label',
  label: 'FabLabel',
  shouldForwardProp: fabLabelShouldForwardProp,
})(fabLabelStyles)

const FabLabelText = styled('span', {
  name: 'Fab',
  slot: 'labelText',
  label: 'FabLabelText',
})(fabLabelTextStyles)

/**
 * A floating action button: the one main action of a page, circular - its icon - or extended, a
 * pill with a label. It is a `Button`, raised on a shadow; where it floats is the page's. A fab with
 * no text - a circular one - must be named: `aria-label` or `aria-labelledby`.
 */
export const Fab = defineComponent<FabProps, Record<never, never>, string, SlotsType<FabSlots>>(
  (props, { attrs, slots }) => {
    const defaults = useDefaultProps('Fab')
    return () => {
      const { slotProps, style, color, size, isCollapsed = false } = props
      const dp = defaults.value
      const variant = props.variant ?? dp.variant ?? 'circular'
      const isExtended = variant === 'extended'
      const content: Record<string, Slot> = isExtended
        ? {
            default: () =>
              h(FabLabel, { isCollapsed, ...mergeOverrides(slotProps?.label) }, () =>
                h(
                  FabLabelText,
                  { 'data-fab-label': '', ...mergeOverrides(slotProps?.labelText) },
                  () => slots.default?.()
                )
              ),
          }
        : { default: () => slots.default?.() }
      if (isExtended && slots.startIcon) content.startIcon = slots.startIcon
      return h(
        FabRoot,
        {
          fabVariant: variant,
          isCollapsed: isExtended && isCollapsed,
          variant: 'contained',
          color: color ?? dp.color ?? 'primary',
          size: size ?? dp.size ?? 'md',
          // The room between the icon and the label is the label's own, so it collapses with it.
          gap: isExtended ? 0 : undefined,
          ...rootProps({ slotProps, style }, attrs),
        },
        content
      )
    }
  },
  {
    name: 'Fab',
    inheritAttrs: false,
    props: {
      ...declare('variant', 'color', 'size', 'slotProps', 'style'),
      isCollapsed: flag,
    },
    slots: {},
  }
)
