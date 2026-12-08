import type {
  ElementType,
  HTMLAttributes,
  ReactElement,
  ReactNode,
  Ref,
  SyntheticEvent,
} from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { TooltipOwnProps, TooltipSlot } from '@gild-ui/shared/props/Tooltip'

export type {
  TooltipOwnerState,
  TooltipPlacement,
  TooltipSlot,
  TooltipThemeConfig,
} from '@gild-ui/shared/props/Tooltip'

export interface TooltipSlots {
  root?: ElementType
  arrow?: ElementType
}

/**
 * What a parent that clones its child (a `Menu` with a `Tooltip` for a trigger) hands the tooltip
 * instead: it is not the tooltip's, so it goes on to the child. The tooltip's own props are left out.
 */
export type TooltipForwardedProps = Omit<
  HTMLAttributes<HTMLElement>,
  'title' | 'children' | 'className' | 'color' | 'style'
> & { ref?: Ref<HTMLElement> }

export interface TooltipProps extends TooltipForwardedProps, TooltipOwnProps {
  /**
   * The one element the tooltip is about - it holds a `ref` and takes the handlers. Without it, the
   * tooltip is at `anchorPosition`, and open when `isOpen` says so.
   */
  children?: ReactElement
  /** What the tooltip says. Nothing says no tooltip. */
  title?: ReactNode
  /** Swaps the element a part is drawn as - it keeps its styles. `root` is the surface. */
  slots?: TooltipSlots
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is the surface. The arrow's position is the tooltip's. */
  slotProps?: SlotProps<TooltipSlot>
  /** Overrides the CSS of the surface: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Fired when it asks to open. */
  onOpen?: (event: Event | SyntheticEvent) => void
  /** Fired when it asks to close. */
  onClose?: (event: Event | SyntheticEvent) => void
  className?: string
  'data-testid'?: string
}
