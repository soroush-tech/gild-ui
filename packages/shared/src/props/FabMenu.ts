import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeColor, ThemeSize } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

export type FabMenuDirection = 'up' | 'down' | 'left' | 'right'
export type FabMenuAlign = 'start' | 'end'

/**
 * FabMenu's own props. Each platform adds the icons and the label (nodes, or slots), the callbacks
 * of opening and closing, `aria-label`, `style`, `className` and `slotProps`.
 */
export interface FabMenuOwnProps extends SpaceProps {
  /** Whether it is open. Controlled with `onOpen` and `onClose`. */
  isOpen?: boolean
  /** Whether it is open at first, when uncontrolled. Default: `false`. */
  defaultOpen?: boolean
  /**
   * Which way the actions go from the trigger: a column above or below it, or a row beside it.
   * `'left'` and `'right'` are the page's start and end, so they swap right to left. Default: `'up'`.
   */
  direction?: FabMenuDirection
  /**
   * Which edge of the trigger a column of actions lines up with; mirrored right to left. A row of
   * actions is as tall as the trigger and sits level with it, so this does not apply. Default: the
   * side with more room - not given, here or in the theme's `defaultProps`, the column goes toward
   * the side of the window with more room, measured as it opens: a trigger in the page's end corner
   * lines up with its end edge, one in the start half of the window with its start edge.
   */
  align?: FabMenuAlign
  /** Color of the trigger - resolves to `theme.palette`. Default: `'primary'`. */
  color?: keyof Theme['palette']
  /** Size of the trigger, and of the items. Default: `'md'`. */
  size?: keyof Theme['sizes']
}

/** What a `FabMenuItem` reads from the `FabMenu` it sits in; `Event` is the platform's event. */
export interface FabMenuContextValue<Event = unknown> {
  /** Asks the menu to close - an item does, once it is chosen. */
  close: (event: Event) => void
  /** The size of the trigger, which the items take. */
  size: keyof Theme['sizes']
}

/** The defaults a theme may set for every `FabMenu`. */
export interface FabMenuOwnerState {
  direction?: FabMenuDirection
  align?: FabMenuAlign
  color?: ThemeColor
  size?: ThemeSize
}

/** The slots of FabMenu a theme can style with `styleOverrides`. */
export type FabMenuSlot = 'root' | 'list'

/** What `theme.components.FabMenu` takes. */
export type FabMenuThemeConfig = ComponentConfig<FabMenuOwnerState, FabMenuSlot>
