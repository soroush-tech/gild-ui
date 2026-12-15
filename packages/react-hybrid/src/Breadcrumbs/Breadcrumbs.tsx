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
import { breadcrumbsElements } from '@gild-ui/shared/elements/Breadcrumbs'
import { isBreadcrumbsCollapsed, resolveBreadcrumbs } from '@gild-ui/shared/styles/Breadcrumbs'
import {
  BaseInline,
  BasePressable,
  BaseView,
  focusFirstIn,
  TextScope,
  type TextScopeFont,
} from '../base'
import { useTheme } from '../engine/styleEngine'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { Icon } from '../Icon'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { Typography } from '../Typography'
import {
  breadcrumbsCollapsedIconStyles,
  breadcrumbsCollapsedStyles,
  breadcrumbsItemStyles,
  breadcrumbsListStyles,
  breadcrumbsSeparatorStyles,
} from './Breadcrumbs.styles'
import type { BreadcrumbsProps } from '../../../react/src/Breadcrumbs/Breadcrumbs.types'

type Props = Record<string, unknown>

// The root is a `Typography` of the trail's type, rendered as its `as` (a `nav`): a view on a phone,
// whose texts take the trail's type from its `TextScope`.
const BreadcrumbsRoot = styled(
  Typography,
  breadcrumbsElements.root
)() as unknown as ComponentType<Props>

const BreadcrumbsList = styled(
  BaseView,
  breadcrumbsElements.list
)(breadcrumbsListStyles) as unknown as ComponentType<Props>

const BreadcrumbsItem = styled(
  BaseView,
  breadcrumbsElements.item
)(breadcrumbsItemStyles) as unknown as ComponentType<Props>

const BreadcrumbsSeparator = styled(
  BaseView,
  breadcrumbsElements.separator
)(breadcrumbsSeparatorStyles) as unknown as ComponentType<Props>

const BreadcrumbsCollapsed = styled(
  BasePressable,
  breadcrumbsElements.collapsed
)(...breadcrumbsCollapsedStyles) as unknown as ComponentType<Props>

const BreadcrumbsCollapsedIcon = styled(
  BaseInline,
  breadcrumbsElements.collapsedIcon
)(breadcrumbsCollapsedIconStyles) as unknown as ComponentType<Props>

/**
 * The trail of links from a site's root to the current page: a `nav` landmark named by `aria-label`, its
 * crumbs an ordered list with a separator between two. Past `maxItems` the trail collapses to its first
 * and last crumbs and a button that shows them all. Its props are `@gild-ui/react`'s.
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
  const theme = useTheme()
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
  const tone = theme.text[color]
  const type = theme.typography[typography ?? 'body1']

  const [isExpanded, setIsExpanded] = useState(false)
  const listRef = useRef<unknown>(null)
  // The button goes as the trail opens: on the web the focus moves to the trail's first link, so it is
  // not lost.
  const shouldFocusRef = useRef(false)
  useLayoutEffect(() => {
    if (!shouldFocusRef.current) return
    shouldFocusRef.current = false
    focusFirstIn(listRef.current)
  }, [isExpanded])

  const crumbs = Children.toArray(children)
    .filter(isValidElement)
    // `Children.toArray` gave each crumb a key of its own.
    .map((child) => (
      <BreadcrumbsItem key={child.key} as="li" {...mergeOverrides(slotProps?.item)}>
        {child}
      </BreadcrumbsItem>
    ))

  const isCollapsed = isBreadcrumbsCollapsed(crumbs.length, resolved, isExpanded)
  const CollapsedIcon = slots?.collapsedIcon
  const shown = isCollapsed
    ? [
        ...crumbs.slice(0, itemsBeforeCollapse),
        <BreadcrumbsItem key="collapsed" as="li" {...mergeOverrides(slotProps?.item)}>
          <BreadcrumbsCollapsed
            aria-label={expandLabel}
            {...mergeOverrides(slotProps?.collapsed)}
            onClick={() => {
              shouldFocusRef.current = true
              setIsExpanded(true)
            }}
          >
            <BreadcrumbsCollapsedIcon {...mergeOverrides(slotProps?.collapsedIcon)}>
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
      <TextScope
        color={tone}
        fontSize={type.fontSize}
        // The theme's variants name their weight and spacing as any string.
        fontWeight={type.fontWeight as TextScopeFont['fontWeight']}
        letterSpacing={type.letterSpacing as TextScopeFont['letterSpacing']}
      >
        <BreadcrumbsList ref={listRef} as="ol" {...mergeOverrides(slotProps?.list)}>
          {shown.flatMap((crumb, index) =>
            index === 0
              ? [crumb]
              : [
                  // Keyed by the crumb it comes before: stable as crumbs come and go.
                  <BreadcrumbsSeparator
                    key={`separator-${crumb.key}`}
                    as="li"
                    {...mergeOverrides(slotProps?.separator)}
                    aria-hidden
                  >
                    {separator}
                  </BreadcrumbsSeparator>,
                  crumb,
                ]
          )}
        </BreadcrumbsList>
      </TextScope>
    </BreadcrumbsRoot>
  )
}
