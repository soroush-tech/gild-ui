import type { FabMenuOwnProps, FabMenuSlot } from '@gild-ui/shared/props/FabMenu'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  FabMenuAlign,
  FabMenuDirection,
  FabMenuOwnerState,
  FabMenuSlot,
  FabMenuThemeConfig,
} from '@gild-ui/shared/props/FabMenu'

/**
 * The props of `FabMenu`: its own props, and the trigger's name. The actions, the icons and the
 * label are slots; opening and closing are its events. `data-*` and `aria-*` attributes go to the
 * trigger, the style props and `class` to the root.
 */
export type FabMenuProps = FabMenuOwnProps & {
  /** Names a trigger with no label - the same open or closed: `aria-expanded` says which. */
  'aria-label'?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<FabMenuSlot>
  'data-testid'?: string
}

/**
 * The slots of the `FabMenu` component: the `FabMenuItem`s, the trigger's icon while closed and
 * while open (an add and a close icon by default), and a label that makes it an extended fab.
 */
export interface FabMenuSlots {
  default?: Slot
  icon?: Slot
  closeIcon?: Slot
  label?: Slot
}

/**
 * What a `FabMenu` emits: `open` when it asks to open, `close` when it asks to close - on Escape, a
 * press away, or an action chosen - each with the event, and `update:isOpen` for `v-model:isOpen`.
 */
export type FabMenuEmits = {
  open: (event: Event) => true
  close: (event: Event) => true
  'update:isOpen': (isOpen: boolean) => true
}
