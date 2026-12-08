import {
  Comment,
  defineComponent,
  Fragment,
  h,
  isVNode,
  onUpdated,
  ref,
  Text,
  type SlotsType,
  type VNode,
  type VNodeChild,
} from 'vue'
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
import { styled } from '../styled'
import { declare } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Typography } from '../Typography'
import { Icon } from '../Icon'
import type { BreadcrumbsProps, BreadcrumbsSlots } from './Breadcrumbs.types'

const BreadcrumbsRoot = styled(Typography, { name: 'Breadcrumbs', label: 'Breadcrumbs' })({})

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

/** The crumbs of the default slot: its elements and components, fragments opened; text and comments are left out, as on the web. */
const crumbsOf = (content: VNodeChild): VNode[] =>
  (Array.isArray(content) ? content : [content]).flatMap((child) => {
    if (!isVNode(child)) return []
    if (child.type === Fragment) return crumbsOf(child.children as VNodeChild)
    return child.type === Text || child.type === Comment ? [] : [child]
  })

/**
 * @description The trail of links from a site's root to the current page - a `nav` landmark named
 * by `aria-label`, its crumbs an ordered list with a separator between two. Past `maxItems` the
 * trail collapses to its first and last crumbs and a button that shows them all. The crumbs are the
 * default slot.
 */
export const Breadcrumbs = defineComponent<
  BreadcrumbsProps,
  Record<never, never>,
  string,
  SlotsType<BreadcrumbsSlots>
>(
  (props, { attrs, slots }) => {
    const defaults = useDefaultProps('Breadcrumbs')
    const isExpanded = ref(false)
    // A styled component renders its element alone: its ref is the element.
    const list = ref<HTMLElement | null>(null)
    // The button goes as the trail opens: focus moves to the trail's first link, so it isn't lost.
    let shouldFocus = false
    onUpdated(() => {
      if (!shouldFocus) return
      shouldFocus = false
      list.value!.querySelector<HTMLElement>('a[href],button,[tabindex]')?.focus()
    })
    // The attributes of the root, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs
    return () => {
      const { slotProps, style } = props
      const dp = defaults.value
      const resolved = resolveBreadcrumbs(props, dp)
      // The slot, the prop, then the theme's: text, as the prop.
      const separator = () => slots.separator?.() ?? props.separator ?? dp.separator ?? '/'
      const item = (key: PropertyKey, content: () => VNodeChild) =>
        h(BreadcrumbsItem, { key, ...mergeOverrides(slotProps?.item) }, content)
      const crumbs = crumbsOf(slots.default?.()).map((crumb, index) =>
        item(crumb.key ?? index, () => crumb)
      )
      const isCollapsed = isBreadcrumbsCollapsed(crumbs.length, resolved, isExpanded.value)
      const shown = isCollapsed
        ? [
            ...crumbs.slice(0, resolved.itemsBeforeCollapse),
            item('collapsed', () =>
              h(
                BreadcrumbsCollapsed,
                {
                  type: 'button',
                  'aria-label': resolved.expandLabel,
                  ...mergeOverrides(slotProps?.collapsed),
                  onClick: () => {
                    shouldFocus = true
                    isExpanded.value = true
                  },
                },
                () =>
                  h(BreadcrumbsCollapsedIcon, mergeOverrides(slotProps?.collapsedIcon), () =>
                    slots.collapsedIcon
                      ? slots.collapsedIcon()
                      : h(Icon, { name: 'more_horiz', size: 'sm', color: 'inherit' })
                  )
              )
            ),
            ...crumbs.slice(crumbs.length - resolved.itemsAfterCollapse),
          ]
        : crumbs
      return h(
        BreadcrumbsRoot,
        {
          as: props.as ?? 'nav',
          color: resolved.color,
          variant: props.typography,
          ...attributes,
          ...mergeOverrides(slotProps?.root, { style, class: attributes.class }),
        },
        () =>
          h(BreadcrumbsList, { ref: list, ...mergeOverrides(slotProps?.list) }, () =>
            shown.flatMap((crumb, index) =>
              index === 0
                ? [crumb]
                : [
                    // Keyed by the crumb it comes before - stable as crumbs come and go.
                    h(
                      BreadcrumbsSeparator,
                      {
                        key: `separator-${String(crumb.key)}`,
                        ...mergeOverrides(slotProps?.separator),
                        'aria-hidden': 'true',
                      },
                      separator
                    ),
                    crumb,
                  ]
            )
          )
      )
    }
  },
  {
    name: 'Breadcrumbs',
    inheritAttrs: false,
    props: declare(
      'typography',
      'separator',
      'maxItems',
      'itemsBeforeCollapse',
      'itemsAfterCollapse',
      'expandLabel',
      'color',
      'as',
      'slotProps',
      'style'
    ),
    slots: {},
  }
)
