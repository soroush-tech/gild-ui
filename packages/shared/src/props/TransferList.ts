import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeColor, ThemeSize } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

export type TransferListValue = string | number

export interface TransferListItem {
  /** What `value` holds for it - unique among the items. */
  value: TransferListValue
  /** What the row says, and what names its checkbox. */
  label: string
  /** Stays where it is and can't be checked. */
  disabled?: boolean
}

/** One of the two lists. */
export type TransferSide = 'left' | 'right'

/**
 * TransferList's own props: its items and which are on the right, the names of its lists and
 * buttons, its look and its field. Each platform adds the change listener, `className`, `style`,
 * `slotProps` and the attributes of its group.
 */
export interface TransferListOwnProps extends SpaceProps {
  /** Every item, on either side. */
  items: readonly TransferListItem[]
  /** The values on the right. Controlled with `onChange`. */
  value?: readonly TransferListValue[]
  /** The values on the right at first, when uncontrolled. Default: none. */
  defaultValue?: readonly TransferListValue[]
  /** The left list's title, which names it. */
  leftLabel?: string
  /** The right list's title, which names it. */
  rightLabel?: string
  /** Names the button that moves every item right. */
  moveAllRightLabel?: string
  /** Names the button that moves the checked items right. */
  moveRightLabel?: string
  /** Names the button that moves the checked items left. */
  moveLeftLabel?: string
  /** Names the button that moves every item left. */
  moveAllLeftLabel?: string
  /** Adds the buttons that move every enabled item at once. Default: `false`. */
  shouldShowMoveAll?: boolean
  /** A checkbox in each list's header - all, some or none checked - and the count beside it. Default: `false`. */
  hasSelectAll?: boolean
  /** The count in a header: what is checked, of how many. Default: `n/total`. */
  getCountLabel?: (checked: number, total: number) => string
  /** The checkboxes' and buttons' size. Default: its `FormControl`'s, else `'md'`. */
  size?: keyof Theme['sizes']
  /** The checkboxes' and buttons' color - resolves to `theme.palette`. Default: its `FormControl`'s. */
  color?: keyof Theme['palette']
  /** The text color of the titles - resolves to `theme.text`. Default: its `FormControl`'s or `Form`'s. */
  textColor?: keyof Theme['text']
  disabled?: boolean
  /** The lists take the error color. */
  error?: boolean
  /** On the group, which a `FormLabel` names it by. Default: its `FormControl`'s. */
  id?: string
}

/** The defaults a theme may set for every `TransferList` - its button labels give it a language. */
export interface TransferListOwnerState {
  size?: ThemeSize
  color?: ThemeColor
  shouldShowMoveAll?: boolean
  hasSelectAll?: boolean
  moveAllRightLabel?: string
  moveRightLabel?: string
  moveLeftLabel?: string
  moveAllLeftLabel?: string
}

/** The slots of TransferList a theme can style with `styleOverrides`. */
export type TransferListSlot =
  | 'root'
  | 'list'
  | 'header'
  | 'title'
  | 'count'
  | 'items'
  | 'item'
  | 'controls'
  | 'icon'

/** What `theme.components.TransferList` takes. */
export type TransferListThemeConfig = ComponentConfig<TransferListOwnerState, TransferListSlot>
