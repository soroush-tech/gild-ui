import type { ThemeTransitionEasing } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { TransitionTimeout } from './Transition'

/** Which way a `Collapse` opens. */
export type CollapseOrientation = 'vertical' | 'horizontal'

/** Collapse's own props. Each platform adds the content, the callbacks, `style`, `className` and `slotProps`. */
export interface CollapseOwnProps {
  /** Whether it is open. Default: `false`. */
  isShown?: boolean
  /** Moves on the first render too, when open. Default: `true`. */
  shouldAppear?: boolean
  /** Keeps the content out of the tree until it is first opened. Default: `false`. */
  shouldMountOnEnter?: boolean
  /** Takes the content out of the tree once it is closed. Default: `false`. */
  shouldUnmountOnExit?: boolean
  /** How long it takes in milliseconds, open or closed. Default: `theme.transitions.duration.standard`. */
  timeout?: TransitionTimeout
  /** Which of `theme.transitions.easing` it moves by. Default: `'standard'`. */
  easing?: keyof Theme['transitions']['easing']
  /** The height - or, horizontal, the width - it keeps when closed. Default: `0`. */
  collapsedSize?: string | number
  /** Which way it opens. Default: `'vertical'`. */
  orientation?: CollapseOrientation
}

/** The defaults a theme may set for every `Collapse`. */
export interface CollapseOwnerState {
  orientation?: 'vertical' | 'horizontal'
  collapsedSize?: string | number
  timeout?: number | { enter: number; exit: number }
  easing?: keyof ThemeTransitionEasing
  shouldAppear?: boolean
}

/** The slots of Collapse a theme can style with `styleOverrides`. */
export type CollapseSlot = 'root' | 'wrapper' | 'inner'

/** What `theme.components.Collapse` takes. */
export type CollapseThemeConfig = ComponentConfig<CollapseOwnerState, CollapseSlot>
