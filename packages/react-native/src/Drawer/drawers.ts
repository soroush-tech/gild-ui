import type { DrawerToggleAction } from '@gild-ui/shared/props/Drawer'

// A phone has no `popovertarget`: a `DrawerToggle` finds its `Drawer` by its `id` here. Each drawer
// registers what a toggle does to it while it is mounted.

/** What a toggle does to the drawer it names, with the press that asked for it. */
export type DrawerToggleHandler = (action: DrawerToggleAction, event: unknown) => void

/** The mounted drawers, by `id`. */
export const drawers = new Map<string, DrawerToggleHandler>()
