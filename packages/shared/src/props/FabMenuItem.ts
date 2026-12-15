/**
 * The props of `Fab` a `FabMenuItem` does not take: its shape and size are the menu's, its icon is
 * `icon` and its label the content. Each platform's item is its `Fab` without these, with `icon`.
 */
export type FabMenuItemOmittedProps = 'variant' | 'size' | 'isCollapsed' | 'startIcon' | 'children'
