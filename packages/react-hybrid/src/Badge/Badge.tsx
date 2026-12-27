'use client'

import { cloneElement, isValidElement, useId, type ReactElement } from 'react'
import { space } from '@soroush.tech/styled-system'
import {
  badgeMarkShouldForwardProp,
  badgeShouldForwardProp,
  badgeShown,
  isBadgeShown,
  resolveBadge,
} from '@gild-ui/shared/styles/Badge'
import { BaseInline } from '../base/Inline'
import { BaseText } from '../base/Text'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  badgeAnchorStyles,
  badgeCountStyles,
  badgeLabelStyles,
  badgeMarkStyles,
  badgeRootStyles,
} from './Badge.styles'
import type { BadgeProps } from '@gild-ui/react-core/Badge/Badge.types'

const BadgeRoot = styled(BaseInline, {
  name: 'Badge',
  label: 'Badge',
  shouldForwardProp: badgeShouldForwardProp,
  systemProps: systemParsers([space]),
})(badgeRootStyles)

const BadgeAnchor = styled(BaseInline, {
  label: 'BadgeAnchor',
  shouldForwardProp: badgeMarkShouldForwardProp,
})(badgeAnchorStyles)

const BadgeMark = styled(BaseInline, {
  name: 'Badge',
  slot: 'badge',
  label: 'BadgeMark',
  shouldForwardProp: badgeMarkShouldForwardProp,
})(badgeMarkStyles)

const BadgeCount = styled(BaseText, {
  label: 'BadgeCount',
  shouldForwardProp: (prop) => prop !== 'color',
})(badgeCountStyles)

const BadgeLabel = styled(BaseText, {
  name: 'Badge',
  slot: 'label',
  label: 'BadgeLabel',
})(badgeLabelStyles)

/**
 * @description A count or a dot anchored over another element. The badge is decoration: it is hidden
 * from assistive technology, and `badgeLabel` is what is heard instead - read with its child, and,
 * for one element, on the web as that element's description. A count over `max` shows as `max+`, and a
 * count of zero shows nothing, unless `shouldShowZero`. Its props are `@gild-ui/react`'s.
 */
export function Badge({
  children,
  badgeContent,
  max: maxProp,
  variant: variantProp,
  color: colorProp,
  isHidden = false,
  shouldShowZero = false,
  anchorOrigin: anchorOriginProp,
  overlap: overlapProp,
  badgeLabel,
  className,
  style,
  slotProps,
  'data-testid': dataTestid,
  ...spaceProps
}: Readonly<BadgeProps>) {
  const dp = useDefaultProps('Badge')
  const { max, variant, color, anchorOrigin, overlap } = resolveBadge(
    {
      max: maxProp,
      variant: variantProp,
      color: colorProp,
      anchorOrigin: anchorOriginProp,
      overlap: overlapProp,
    },
    dp
  )
  const labelId = useId()

  const isShown = isBadgeShown(badgeContent, { variant, isHidden, shouldShowZero })
  const hasLabel = isShown && badgeLabel !== undefined

  // One element is described by the badge; anything else is read with it.
  const child =
    hasLabel && isValidElement(children)
      ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, {
          'aria-describedby': [
            (children.props as { 'aria-describedby'?: string })['aria-describedby'],
            labelId,
          ]
            .filter(Boolean)
            .join(' '),
        })
      : children

  return (
    <BadgeRoot
      {...mergeOverrides(slotProps?.root, { style, className })}
      data-testid={dataTestid}
      {...spaceProps}
    >
      {child}
      {hasLabel && (
        <BadgeLabel {...mergeOverrides(slotProps?.label)} id={labelId}>
          {badgeLabel}
        </BadgeLabel>
      )}
      {isShown && (
        <BadgeAnchor anchorOrigin={anchorOrigin} overlap={overlap} aria-hidden>
          <BadgeMark {...mergeOverrides(slotProps?.badge)} variant={variant} color={color}>
            {variant === 'dot' ? null : (
              <BadgeCount color={color}>{badgeShown(badgeContent, max)}</BadgeCount>
            )}
          </BadgeMark>
        </BadgeAnchor>
      )}
    </BadgeRoot>
  )
}
