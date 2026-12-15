/**
 * What each styled element of `Breadcrumbs` gives the theme - its `theme.components` name, its slot
 * and its label - written once for every platform's `styled`.
 */
export const breadcrumbsElements = {
  root: { name: 'Breadcrumbs', label: 'Breadcrumbs' },
  list: { name: 'Breadcrumbs', slot: 'list', label: 'BreadcrumbsList' },
  item: { name: 'Breadcrumbs', slot: 'item', label: 'BreadcrumbsItem' },
  separator: { name: 'Breadcrumbs', slot: 'separator', label: 'BreadcrumbsSeparator' },
  collapsed: { name: 'Breadcrumbs', slot: 'collapsed', label: 'BreadcrumbsCollapsed' },
  collapsedIcon: { name: 'Breadcrumbs', slot: 'collapsedIcon', label: 'BreadcrumbsCollapsedIcon' },
} as const
