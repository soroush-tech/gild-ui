import {
  cloneVNode,
  defineComponent,
  h,
  isVNode,
  useId,
  type SlotsType,
  type VNodeChild,
} from 'vue'
import { dir } from '@umber-style/rtl'
import { space } from '@soroush.tech/styled-system'
import {
  badgeLabelStyles,
  badgeMarkShouldForwardProp,
  badgeMarkStyles,
  badgeMarkTranslate,
  badgeRootStyles,
  badgeShouldForwardProp,
  badgeShown,
  isBadgeShown,
  resolveBadge,
  type BadgeMarkStyleProps,
} from '@gild-ui/shared/styles/Badge'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import type { BadgeProps, BadgeSlots } from './Badge.types'

const BadgeRoot = styled('span', {
  name: 'Badge',
  label: 'Badge',
  shouldForwardProp: badgeShouldForwardProp,
  systemProps: [space],
})(badgeRootStyles)

const BadgeMark = styled('span', {
  name: 'Badge',
  slot: 'badge',
  label: 'BadgeMark',
  shouldForwardProp: badgeMarkShouldForwardProp,
})((props: BadgeMarkStyleProps) => ({
  ...badgeMarkStyles(props),
  transform: dir(badgeMarkTranslate(props)),
}))

const VisuallyHidden = styled('span', {
  name: 'Badge',
  slot: 'label',
  label: 'BadgeLabel',
})(badgeLabelStyles)

/** One element of the content, which the label describes: an element or a component, alone. */
const describable = (content: VNodeChild) => {
  const [only, ...others] = Array.isArray(content) ? content : [content]
  return others.length === 0 && isVNode(only) && typeof only.type !== 'symbol' ? only : undefined
}

/**
 * @description A count or a dot anchored over another element. The badge is decoration: it is hidden
 * from assistive technology, and `badgeLabel` is what is heard instead - read with its child, and,
 * for one element, as that element's description. A count over `max` shows as `max+`, and a count
 * of zero shows nothing, unless `shouldShowZero`.
 */
export const Badge = defineComponent<
  BadgeProps,
  Record<never, never>,
  string,
  SlotsType<BadgeSlots>
>(
  (props, { attrs, slots }) => {
    const defaults = useDefaultProps('Badge')
    const labelId = useId()
    return () => {
      const { badgeContent, badgeLabel, slotProps, style } = props
      const { max, variant, color, anchorOrigin, overlap } = resolveBadge(props, defaults.value)
      const isShown = isBadgeShown(badgeContent, { ...props, variant })
      const hasLabel = isShown && badgeLabel !== undefined
      const content = slots.default?.()
      // One element is described by the badge; anything else is read with it.
      const child = hasLabel ? describable(content) : undefined
      const described = child
        ? [
            cloneVNode(child, {
              'aria-describedby': [child.props?.['aria-describedby'], labelId]
                .filter(Boolean)
                .join(' '),
            }),
          ]
        : content
      return h(BadgeRoot, rootProps({ slotProps, style }, attrs), () =>
        [
          described,
          hasLabel &&
            h(
              VisuallyHidden,
              { ...mergeOverrides(slotProps?.label), id: labelId },
              () => badgeLabel
            ),
          isShown &&
            h(
              BadgeMark,
              {
                ...mergeOverrides(slotProps?.badge),
                variant,
                color,
                anchorOrigin,
                overlap,
                'aria-hidden': 'true',
              },
              () => (variant === 'dot' ? null : badgeShown(badgeContent, max))
            ),
        ].filter(Boolean)
      )
    }
  },
  {
    name: 'Badge',
    inheritAttrs: false,
    props: {
      ...declare(
        'badgeContent',
        'max',
        'variant',
        'color',
        'anchorOrigin',
        'overlap',
        'badgeLabel',
        'slotProps',
        'style'
      ),
      isHidden: flag,
      shouldShowZero: flag,
    },
    slots: {},
  }
)
