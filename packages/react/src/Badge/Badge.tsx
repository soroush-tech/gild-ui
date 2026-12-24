import { cloneElement, isValidElement, useId, type ReactElement } from 'react'
import { space } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import { dir } from '@umber-style/rtl'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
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
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import type { BadgeProps } from '@gild-ui/react-core/Badge/Badge.types'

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
})<Omit<BadgeMarkStyleProps, 'theme'>>((props) => ({
  ...badgeMarkStyles(props),
  transform: dir(badgeMarkTranslate(props)),
}))

const VisuallyHidden = styled('span', {
  name: 'Badge',
  slot: 'label',
  label: 'BadgeLabel',
})(badgeLabelStyles)

/**
 * @description A count or a dot anchored over another element. The badge is decoration: it is hidden
 * from assistive technology, and `badgeLabel` is what is heard instead - read with its child, and,
 * for one element, as that element's description. A count over `max` shows as `max+`, and a count
 * of zero shows nothing, unless `shouldShowZero`.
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
        <VisuallyHidden {...slotProps?.label} id={labelId}>
          {badgeLabel}
        </VisuallyHidden>
      )}
      {isShown && (
        <BadgeMark
          {...slotProps?.badge}
          variant={variant}
          color={color}
          anchorOrigin={anchorOrigin}
          overlap={overlap}
          aria-hidden="true"
        >
          {variant === 'dot' ? null : badgeShown(badgeContent, max)}
        </BadgeMark>
      )}
    </BadgeRoot>
  )
}
