/**
 * What each styled element of `NavGroup` gives the theme - its `theme.components` name, its slot and
 * its label - written once for every platform's `styled`. A group that folds puts the same slots on
 * other elements (`details`, `summary`).
 */
export const navGroupElements = {
  root: { name: 'NavGroup', label: 'NavGroup' },
  label: { name: 'NavGroup', slot: 'label', label: 'NavGroupLabel' },
  list: { name: 'NavGroup', slot: 'list', label: 'NavGroupList' },
} as const
