'use client'

import {
  Children,
  isValidElement,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react'
import { styled } from '../style/styled'
import { dir } from '@umber-style/rtl'
import {
  breadcrumbsCollapsedIconStyles,
  breadcrumbsCollapsedStyles,
  breadcrumbsItemStyles,
  breadcrumbsListStyles,
  breadcrumbsSeparatorStyles,
  isBreadcrumbsCollapsed,
  resolveBreadcrumbs,
} from '@gild-ui/shared/styles/Breadcrumbs'
import { useDefaultProps } from '../theme/hooks/useDefaultProps'
import { Icon } from '../Icon'
import { mergeOverrides } from '#overrides'
import type { BreadcrumbsProps } from './Breadcrumbs.types'
import { Typography, type TypographyProps } from '../Typography'

const BreadcrumbsRoot = styled(Typography as ComponentType<TypographyProps>, {
  name: 'Breadcrumbs',
  label: 'Breadcrumbs',
})({})

const BreadcrumbsList = styled('ol', {
  name: 'Breadcrumbs',
  slot: 'list',
  label: 'BreadcrumbsList',
})(breadcrumbsListStyles)

const BreadcrumbsItem = styled('li', {
  name: 'Breadcrumbs',
  slot: 'item',
  label: 'BreadcrumbsItem',
})(breadcrumbsItemStyles)

// Decoration between two crumbs, out of the accessibility tree. An icon separator points the way
// the trail reads, so it mirrors right to left; a character stays as it is.
const BreadcrumbsSeparator = styled('li', {
  name: 'Breadcrumbs',
  slot: 'separator',
  label: 'BreadcrumbsSeparator',
})(breadcrumbsSeparatorStyles(dir({ rtl: 'scaleX(-1)' })))

const BreadcrumbsCollapsed = styled('button', {
  name: 'Breadcrumbs',
  slot: 'collapsed',
  label: 'BreadcrumbsCollapsed',
})(breadcrumbsCollapsedStyles)

const BreadcrumbsCollapsedIcon = styled('span', {
  name: 'Breadcrumbs',
  slot: 'collapsedIcon',
  label: 'BreadcrumbsCollapsedIcon',
})(breadcrumbsCollapsedIconStyles)

/**
 * @description The trail of links from a site's root to the current page - a `nav` landmark named
 * by `aria-label`, its crumbs an ordered list with a separator between two. Past `maxItems` the
 * trail collapses to its first and last crumbs and a button that shows them all.
 */
export function Breadcrumbs({
  children,
  as = 'nav',
  separator: separatorProp,
  maxItems: maxItemsProp,
  itemsBeforeCollapse: itemsBeforeCollapseProp,
  itemsAfterCollapse: itemsAfterCollapseProp,
  expandLabel: expandLabelProp,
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
    {
      maxItems: maxItemsProp,
      itemsBeforeCollapse: itemsBeforeCollapseProp,
      itemsAfterCollapse: itemsAfterCollapseProp,
      expandLabel: expandLabelProp,
      color: colorProp,
    },
    dp
  )
  const { itemsBeforeCollapse, itemsAfterCollapse, expandLabel, color } = resolved

  const [isExpanded, setIsExpanded] = useState(false)
  const listRef = useRef<HTMLOListElement>(null)
  // The button goes as the trail opens: focus moves to the trail's first link, so it isn't lost.
  const shouldFocusRef = useRef(false)
  useLayoutEffect(() => {
    if (!shouldFocusRef.current) return
    shouldFocusRef.current = false
    listRef.current?.querySelector<HTMLElement>('a[href],button,[tabindex]')?.focus()
  }, [isExpanded])

  const crumbs = Children.toArray(children)
    .filter(isValidElement)
    // Children.toArray gave each crumb a key of its own.
    .map((child) => (
      <BreadcrumbsItem key={child.key} {...slotProps?.item}>
        {child}
      </BreadcrumbsItem>
    ))

  const isCollapsed = isBreadcrumbsCollapsed(crumbs.length, resolved, isExpanded)
  const CollapsedIcon = slots?.collapsedIcon
  const shown = isCollapsed
    ? [
        ...crumbs.slice(0, itemsBeforeCollapse),
        <BreadcrumbsItem key="collapsed" {...slotProps?.item}>
          <BreadcrumbsCollapsed
            type="button"
            aria-label={expandLabel}
            {...slotProps?.collapsed}
            onClick={() => {
              shouldFocusRef.current = true
              setIsExpanded(true)
            }}
          >
            <BreadcrumbsCollapsedIcon {...slotProps?.collapsedIcon}>
              {CollapsedIcon ? (
                <CollapsedIcon />
              ) : (
                <Icon name="more_horiz" size="sm" color="inherit" />
              )}
            </BreadcrumbsCollapsedIcon>
          </BreadcrumbsCollapsed>
        </BreadcrumbsItem>,
        ...crumbs.slice(crumbs.length - itemsAfterCollapse),
      ]
    : crumbs

  return (
    <BreadcrumbsRoot
      as={as}
      color={color}
      variant={typography}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <BreadcrumbsList ref={listRef} {...slotProps?.list}>
        {shown.flatMap((crumb, index) =>
          index === 0
            ? [crumb]
            : [
                // Keyed by the crumb it comes before - stable as crumbs come and go.
                <BreadcrumbsSeparator
                  key={`separator-${crumb.key}`}
                  {...slotProps?.separator}
                  aria-hidden
                >
                  {separator}
                </BreadcrumbsSeparator>,
                crumb,
              ]
        )}
      </BreadcrumbsList>
    </BreadcrumbsRoot>
  )
}
