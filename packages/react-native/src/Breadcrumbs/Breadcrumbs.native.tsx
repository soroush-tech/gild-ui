import { Children, isValidElement, useState, type ReactNode } from 'react'
import { at, state } from '@umber-style/react-native'
import { themeDefault } from '@gild-ui/core/theme'
import { isBreadcrumbsCollapsed, resolveBreadcrumbs } from '@gild-ui/shared/styles/Breadcrumbs'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { alpha, styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { Typography } from '@gild-ui/react-core/Typography'
import type { BreadcrumbsProps } from '@gild-ui/react-core/Breadcrumbs/Breadcrumbs.types'
import { Icon } from '../Icon'

// The phone's Breadcrumbs, over the same props as the web's: a `Typography` root as a view (`nav`), its
// crumbs a row that wraps, a separator between two, and past `maxItems` a platform `Pressable` standing
// for the crumbs between. A phone's text takes no color from a view around it: the trail's color and
// type reach its separator, its button's icon and nothing else - a crumb carries its own. An icon
// separator is not mirrored right to left (a phone has no rule for the drawing in a view).

// The root is `Typography` rendered as this view (its `as`), which carries the theme's name, as Link's
// text does: a phone draws every tag of the web's `as` as a view.
const BreadcrumbsNav = styled('nav', { name: 'Breadcrumbs', label: 'Breadcrumbs' })({})

const BreadcrumbsList = styled('ol', {
  name: 'Breadcrumbs',
  slot: 'list',
  label: 'BreadcrumbsList',
})({ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' })

const BreadcrumbsItem = styled('li', {
  name: 'Breadcrumbs',
  slot: 'item',
  label: 'BreadcrumbsItem',
})({ flexDirection: 'row', alignItems: 'center' })

const BreadcrumbsSeparator = styled('li', {
  name: 'Breadcrumbs',
  slot: 'separator',
  label: 'BreadcrumbsSeparator',
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row',
  marginStart: theme.space[1],
  marginEnd: theme.space[1],
}))

// The button standing for the crumbs between: a small raised pill, tinted while a finger holds it.
const BreadcrumbsCollapsed = styled('button', {
  name: 'Breadcrumbs',
  slot: 'collapsed',
  label: 'BreadcrumbsCollapsed',
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  marginStart: theme.space[0.5],
  marginEnd: theme.space[0.5],
  paddingStart: theme.space[0.5],
  paddingEnd: theme.space[0.5],
  borderRadius: theme.radii.sm,
  backgroundColor: theme.background.paper,
  ...at(state('pressed'), {
    backgroundColor: alpha(theme.palette[themeDefault(theme, 'color', 'primary')].main, 0.12),
  }),
}))

const BreadcrumbsCollapsedIcon = styled('div', {
  name: 'Breadcrumbs',
  slot: 'collapsedIcon',
  label: 'BreadcrumbsCollapsedIcon',
})({ flexDirection: 'row' })

/**
 * @description The trail of screens from an app's root to the current one - a navigation landmark
 * named by `aria-label`, its crumbs in a row with a separator between two. Past `maxItems` the trail
 * collapses to its first and last crumbs and a button that shows them all.
 */
export function Breadcrumbs({
  children,
  // Every tag is a view on a phone: the root is the trail's own.
  as: _as,
  separator: separatorProp,
  maxItems,
  itemsBeforeCollapse,
  itemsAfterCollapse,
  expandLabel,
  color: colorProp,
  typography,
  slots,
  slotProps,
  style,
  className,
  ...rest
}: Readonly<BreadcrumbsProps>) {
  const dp = useDefaultProps('Breadcrumbs')
  // The theme's separator is typed for every platform (`unknown`): a React theme gives a node.
  const separator = separatorProp ?? (dp.separator as ReactNode) ?? '/'
  const resolved = resolveBreadcrumbs(
    { maxItems, itemsBeforeCollapse, itemsAfterCollapse, expandLabel, color: colorProp },
    dp
  )
  const { color } = resolved
  const [isExpanded, setIsExpanded] = useState(false)

  const crumbs = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => (
      <BreadcrumbsItem key={child.key} {...mergeOverrides(slotProps?.item)}>
        {child}
      </BreadcrumbsItem>
    ))

  const isCollapsed = isBreadcrumbsCollapsed(crumbs.length, resolved, isExpanded)
  const CollapsedIcon = slots?.collapsedIcon
  const shown = isCollapsed
    ? [
        ...crumbs.slice(0, resolved.itemsBeforeCollapse),
        <BreadcrumbsItem key="collapsed" {...mergeOverrides(slotProps?.item)}>
          <BreadcrumbsCollapsed
            role="button"
            aria-label={resolved.expandLabel}
            {...mergeOverrides(slotProps?.collapsed)}
            onClick={() => setIsExpanded(true)}
          >
            <BreadcrumbsCollapsedIcon {...mergeOverrides(slotProps?.collapsedIcon)}>
              {CollapsedIcon ? (
                <CollapsedIcon />
              ) : (
                <Icon name="more_horiz" size="sm" color={color} />
              )}
            </BreadcrumbsCollapsedIcon>
          </BreadcrumbsCollapsed>
        </BreadcrumbsItem>,
        ...crumbs.slice(crumbs.length - resolved.itemsAfterCollapse),
      ]
    : crumbs

  // A separator of text is a text of the trail's color and type; any other is drawn as it is.
  const separatorContent =
    typeof separator === 'string' || typeof separator === 'number' ? (
      <Typography as="span" color={color} variant={typography}>
        {separator}
      </Typography>
    ) : (
      separator
    )

  return (
    <Typography
      as={BreadcrumbsNav}
      role="navigation"
      color={color}
      variant={typography}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <BreadcrumbsList {...mergeOverrides(slotProps?.list)}>
        {shown.flatMap((crumb, index) =>
          index === 0
            ? [crumb]
            : [
                <BreadcrumbsSeparator
                  key={`separator-${crumb.key}`}
                  {...mergeOverrides(slotProps?.separator)}
                  aria-hidden
                >
                  {separatorContent}
                </BreadcrumbsSeparator>,
                crumb,
              ]
        )}
      </BreadcrumbsList>
    </Typography>
  )
}
