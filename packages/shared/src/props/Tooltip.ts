import type { ThemeBackground, ThemeRadii, ThemeText, ThemeZOrder } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { PopoverPosition } from './Popover'

/** A side of its child a tooltip sits on - and, after the dash, which end of that side it lines up with. */
export type FixedTooltipPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end'

/** A fixed placement, or `auto` - the side with the most room, chosen as it is placed. */
export type TooltipPlacement = FixedTooltipPlacement | 'auto' | 'auto-start' | 'auto-end'

/**
 * Tooltip's own props. Each platform adds the child, the `title` (a node, or a slot), the open and
 * close callbacks, `slots`, `slotProps`, `style` and `className`, and what the child is handed.
 */
export interface TooltipOwnProps {
  /**
   * A point in the window - client coordinates, as Popover's - to place the tooltip at instead of
   * beside the child: a hint that depends on where the pointer is. It follows the point and the
   * `title` as they change.
   */
  anchorPosition?: PopoverPosition
  /** The side of the child it sits on, and the end it lines up with; `auto` takes the side with the most room. Flips for want of room. Default: `'top'`. */
  placement?: TooltipPlacement
  /** Draws an arrow towards the child. Default: `false`. */
  hasArrow?: boolean
  /** How long the pointer or focus rests on the child before it opens, in milliseconds. Default: `100`. */
  enterDelay?: number
  /** How long after they leave before it closes. Default: `0`. */
  leaveDelay?: number
  /** How long a touch is held before it opens. Default: `700`. */
  enterTouchDelay?: number
  /** How long after a touch ends before it closes. Default: `1500`. */
  leaveTouchDelay?: number
  /** Describes the child (`aria-describedby`, while open) instead of naming it (`aria-label`). Default: `false`. */
  shouldDescribeChild?: boolean
  /**
   * With `shouldDescribeChild`: the child is described the whole time, as by a native `title`, not
   * only while the tooltip is open. A visually hidden copy of a `title` sits beside the child for it
   * to point at. Default: `false`.
   */
  isDescriptionPersistent?: boolean
  /** Whether it is shown. Controlled with `onOpen` and `onClose`. */
  isOpen?: boolean
  /** Whether it is shown at first, when uncontrolled. Default: `false`. */
  defaultOpen?: boolean
  /**
   * Whether a disabled child (`disabled`) is wrapped in an element of its own, which takes the pointer
   * handlers and the placement, since a disabled control sends no pointer events. Left out for a child
   * that is only marked disabled and still takes them - a menu row. Default: `true`.
   */
  shouldWrapDisabledChild?: boolean
  /**
   * Whether the pointer can be moved onto the tooltip, which then stays open (WCAG 1.4.13). With
   * `false` it takes no pointer events - a click goes to what is under it - and closes as the
   * pointer leaves the child: for a text hint that holds nothing to use. Default: `true`.
   */
  isInteractive?: boolean
  /** Opens on hover. Default: `true`. */
  shouldOpenOnHover?: boolean
  /** Opens on keyboard focus. Default: `true`. */
  shouldOpenOnFocus?: boolean
  /** Opens on a long touch. Default: `true`. */
  shouldOpenOnTouch?: boolean
  /** Corner radius, resolves against `theme.radii`. Default: `theme.defaults.surfaceRadius`, else square. */
  borderRadius?: keyof Theme['radii']
  /** Background, resolves against `theme.background`. Default: `'modal'`. */
  bg?: keyof Theme['background']
  /** Text color, resolves against `theme.text`. Default: `theme.defaults.textColor`, else `'initial'`. */
  textColor?: keyof Theme['text']
  /** Stacking layer from `theme.zOrder`. Default: `'tooltip'`. */
  layer?: keyof Theme['zOrder']
}

/** TooltipGroup's own props. Each platform adds the content. */
export interface TooltipGroupOwnProps {
  /**
   * How long after a tooltip of the group closes the next one opens with no enter delay, in
   * milliseconds - and for as long as one is open. After it, the tooltip's own `enterDelay`
   * applies again. A tooltip that opens closes the one still showing, at once. It wins over
   * `skipDelayDuration` in `theme.components.Tooltip.defaultProps`.
   */
  skipDelayDuration?: number
}

/** The defaults a theme may set for every `Tooltip`. */
export interface TooltipOwnerState {
  borderRadius?: keyof ThemeRadii
  bg?: keyof ThemeBackground
  textColor?: keyof ThemeText
  placement?:
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end'
    | 'right'
    | 'right-start'
    | 'right-end'
    | 'auto'
    | 'auto-start'
    | 'auto-end'
  hasArrow?: boolean
  enterDelay?: number
  leaveDelay?: number
  enterTouchDelay?: number
  leaveTouchDelay?: number
  shouldDescribeChild?: boolean
  isDescriptionPersistent?: boolean
  isInteractive?: boolean
  shouldWrapDisabledChild?: boolean
  /**
   * Theme only. With a value above 0, every tooltip under the theme shares one delay window, as in a
   * `TooltipGroup` of that duration: no enter delay while another is open or within this many
   * milliseconds of the last close. A `TooltipGroup` around a tooltip wins.
   */
  skipDelayDuration?: number
  shouldOpenOnHover?: boolean
  shouldOpenOnFocus?: boolean
  shouldOpenOnTouch?: boolean
  layer?: keyof ThemeZOrder
}

/** The slots of Tooltip a theme can style with `styleOverrides`. */
export type TooltipSlot = 'root' | 'arrow'

/** What `theme.components.Tooltip` takes. */
export type TooltipThemeConfig = ComponentConfig<TooltipOwnerState, TooltipSlot>
