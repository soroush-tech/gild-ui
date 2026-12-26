import { space } from '@soroush.tech/styled-system'
import {
  badgeMarkShouldForwardProp,
  badgeOffset,
  badgeShouldForwardProp,
  badgeShown,
  isBadgeShown,
  resolveBadge,
  type BadgeMarkStyleProps,
} from '@gild-ui/shared/styles/Badge'
import type { BadgeProps } from '@gild-ui/react-core/Badge/Badge.types'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'

// The phone's Badge, over the same props as the web's. A phone has no `inline-flex`, no logical inset of
// the web and no percentage transform: the root is a row the size of its child, the badge is centred on a
// point of no size at its corner, and that point is placed with the platform's `start` and `end`, which
// `Direction` mirrors right to left. The count is a `Text` in the badge; the label is a `Text` a screen
// reader reads after the child (a phone has no `aria-describedby`).

type MarkProps = Omit<BadgeMarkStyleProps, 'theme'>

const BadgeRoot = styled('div', {
  name: 'Badge',
  label: 'Badge',
  shouldForwardProp: badgeShouldForwardProp,
  systemProps: [space],
})({ position: 'relative', flexDirection: 'row', alignSelf: 'flex-start', flexShrink: 0 })

// The corner the badge sits on: on its curve for a circle, on the side the text starts or ends. A row,
// whose absolute badge is as wide as its count: the layout engine (Yoga) keeps a child of a point of no
// size no wider than it, in its flow or absolute in a column, and so cropped the count to the badge's
// least width.
const BadgeAnchor = styled('div', {
  label: 'BadgeAnchor',
  shouldForwardProp: badgeMarkShouldForwardProp,
})<Pick<MarkProps, 'anchorOrigin' | 'overlap'>>(({ anchorOrigin, overlap }) => {
  const offset = badgeOffset(overlap)
  return {
    position: 'absolute',
    [anchorOrigin.vertical]: offset,
    [anchorOrigin.horizontal]: offset,
    width: 0,
    height: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  }
})

const BadgeMark = styled('div', {
  name: 'Badge',
  slot: 'badge',
  label: 'BadgeMark',
  shouldForwardProp: badgeMarkShouldForwardProp,
})<Pick<MarkProps, 'variant' | 'color'>>(({ theme, variant, color }) => ({
  // Absolute, centred on the point by its row, and as wide as its count.
  position: 'absolute',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.palette[color].main,
  borderRadius: 9999,
  // A count is at least as tall as the web's pill, and taller for a text that is (a larger text size).
  ...(variant === 'dot'
    ? { width: 8, height: 8, minWidth: 8, padding: 0 }
    : { minWidth: 20, minHeight: 20, paddingHorizontal: theme.space[1] }),
}))

const BadgeCount = styled('span', {
  label: 'BadgeCount',
  shouldForwardProp: (prop) => prop !== 'color',
})<Pick<MarkProps, 'color'>>(({ theme, color }) => ({
  color: theme.palette[color].contrastText,
  fontSize: theme.fontSizes[0],
  fontWeight: theme.fontWeights.medium,
  // Android's padding of the font above and below would push the count off the pill's middle.
  includeFontPadding: false,
}))

// Heard by a screen reader, not seen.
const BadgeLabel = styled('span', { name: 'Badge', slot: 'label', label: 'BadgeLabel' })({
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: 'hidden',
})

/**
 * @description A count or a dot anchored over another element. The badge is decoration: it is hidden
 * from assistive technology, and `badgeLabel` is what is heard instead, after its child. A count over
 * `max` shows as `max+`, and a count of zero shows nothing, unless `shouldShowZero`.
 */
export function Badge({
  children,
  badgeContent,
  max: maxProp,
  variant: variantProp,
  color: colorProp,
  // Not given, each is false: `isBadgeShown` reads them so.
  isHidden,
  shouldShowZero,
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
  const isShown = isBadgeShown(badgeContent, { variant, isHidden, shouldShowZero })

  return (
    <BadgeRoot
      {...mergeOverrides(slotProps?.root, { style, className })}
      data-testid={dataTestid}
      {...spaceProps}
    >
      {children}
      {isShown && badgeLabel !== undefined && (
        <BadgeLabel {...mergeOverrides(slotProps?.label)}>{badgeLabel}</BadgeLabel>
      )}
      {isShown && (
        <BadgeAnchor anchorOrigin={anchorOrigin} overlap={overlap} aria-hidden>
          <BadgeMark {...mergeOverrides(slotProps?.badge)} variant={variant} color={color}>
            {variant !== 'dot' && (
              <BadgeCount color={color}>{badgeShown(badgeContent, max)}</BadgeCount>
            )}
          </BadgeMark>
        </BadgeAnchor>
      )}
    </BadgeRoot>
  )
}
