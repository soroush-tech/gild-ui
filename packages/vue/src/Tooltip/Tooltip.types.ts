import type { TooltipOwnProps, TooltipSlot } from '@gild-ui/shared/props/Tooltip'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  TooltipOwnerState,
  TooltipPlacement,
  TooltipSlot,
  TooltipThemeConfig,
} from '@gild-ui/shared/props/Tooltip'

/** The elements the parts are drawn as - each keeps its styles. `root` is the surface. */
export interface TooltipElements {
  root?: Tag
  arrow?: Tag
}

/**
 * The props of `Tooltip`: its own props, its `title` as text, `slots`, `style` and `slotProps`. The
 * one element it is about is the default slot, and every attribute it is given but `data-testid` goes
 * on to that element, with its listeners; `data-testid` names the surface. The title is the `title`
 * slot when it is more than text.
 */
export type TooltipProps = TooltipOwnProps & {
  /** What the tooltip says, as text; it also names the child. The `title` slot takes anything else. Nothing says no tooltip. */
  title?: string
  /** Swaps the element a part is drawn as - a tag name or a component; it keeps its styles. `root` is the surface. */
  slots?: TooltipElements
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is the surface. The arrow's position is the tooltip's. */
  slotProps?: SlotProps<TooltipSlot>
  /** Overrides the CSS of the surface: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  'data-testid'?: string
}

/** The slots of the `Tooltip` component: the one element it is about, and what it says. */
export interface TooltipSlots {
  default?: Slot
  title?: Slot
}

/**
 * What a `Tooltip` emits: `open` and `close` when it asks to open or close, with the event, and
 * `update:isOpen` for `v-model:isOpen`.
 */
export type TooltipEmits = {
  open: (event: Event) => true
  close: (event: Event) => true
  'update:isOpen': (isOpen: boolean) => true
}
