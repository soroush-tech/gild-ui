import { get } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type {
  TransferListItem,
  TransferListOwnerState,
  TransferListOwnProps,
  TransferListValue,
  TransferSide,
} from '../props/TransferList'
import type { StyleTheme } from '../theme/themes'

// ─── The look ─────────────────────────────────────────────────────────────────

export const transferListRootShouldForwardProp = createShouldForwardProp([...props, 'isDisabled'])

/** The row of the two lists and the buttons between them. */
export const transferListRootStyles = ({
  theme,
  isDisabled,
}: {
  theme: StyleTheme
  isDisabled: boolean
}) => ({
  display: 'flex',
  alignItems: 'stretch',
  // Along a column, such as a FormControl's, it takes the whole width.
  alignSelf: 'stretch',
  gap: theme.space[2],
  ...(isDisabled && { opacity: 0.5 }),
})

/**
 * What a list passes on to its `Paper`: all but `isError`. The `Paper` is a component, so its own props
 * (`elevation`, `p`) reach it; a test of HTML attributes would drop them, and the list would be raised
 * and padded.
 */
export const transferListListShouldForwardProp = (prop: string) => prop !== 'isError'

/** A list: a flat `Paper` with a border, in the error color when the field is in error. */
export const transferListListStyles = ({
  theme,
  isError,
}: {
  theme: StyleTheme
  isError: boolean
}) => ({
  flex: '1 1 0',
  minWidth: 0,
  overflow: 'hidden',
  border: `${theme.borderWidths.thin} solid ${get(theme, isError ? 'palette.error.main' : 'border.default')}`,
})

/** A list's header: its select-all checkbox, its title and its count. */
export const transferListHeaderStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[1],
  padding: `${theme.space[1]} ${theme.space[2]}`,
  borderBottom: `${theme.borderWidths.thin} solid ${get(theme, 'border.default')}`,
})

export const transferListTitleStyles = { flex: 1, minWidth: 0 } as const

export const transferListCountStyles = ({ theme }: { theme: StyleTheme }) => ({
  color: theme.text.secondary,
  whiteSpace: 'nowrap' as const,
})

/** The rows of a list, which scroll. */
export const transferListItemsStyles = { height: '14rem', overflowY: 'auto' } as const

/** A row: the checkbox is the row - its label fills it, so the whole row toggles. */
export const transferListItemStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'flex',
  '&:hover': { backgroundColor: get(theme, 'background.secondary') },
  '& > label': {
    flex: 1,
    padding: `${theme.space[1]} ${theme.space[2]}`,
    boxSizing: 'border-box' as const,
  },
})

/** The column of the buttons between the lists. */
export const transferListControlsStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'flex',
  flexDirection: 'column' as const,
  justifyContent: 'center',
  alignItems: 'stretch',
  gap: theme.space[1],
})

/**
 * A move's chevrons point the way the items go, so right to left they turn around: `mirrored` is the
 * transform, the engine's `dir()` of each platform. Two chevrons (a move of all) overlap.
 */
export const transferListIconStyles = <Mirrored>(mirrored: Mirrored) => ({
  display: 'inline-flex',
  alignItems: 'center',
  transform: mirrored,
  '& > :nth-of-type(2)': { marginInlineStart: '-0.5em' },
})

/** The transform of a move's chevrons, for the engine's `dir()`: turned around right to left. */
export const transferListIconTransform = { rtl: 'scaleX(-1)' } as const

// ─── The settings ─────────────────────────────────────────────────────────────

/** The settings of a transfer list - the instance's, else the theme's. No built-in English. */
export const resolveTransferList = (
  given: Pick<TransferListOwnProps, keyof TransferListOwnerState>,
  defaults: TransferListOwnerState
) => ({
  size: given.size ?? defaults.size,
  color: given.color ?? defaults.color,
  moveAllRightLabel: given.moveAllRightLabel ?? defaults.moveAllRightLabel,
  moveRightLabel: given.moveRightLabel ?? defaults.moveRightLabel,
  moveLeftLabel: given.moveLeftLabel ?? defaults.moveLeftLabel,
  moveAllLeftLabel: given.moveAllLeftLabel ?? defaults.moveAllLeftLabel,
  shouldShowMoveAll: given.shouldShowMoveAll ?? defaults.shouldShowMoveAll ?? false,
  hasSelectAll: given.hasSelectAll ?? defaults.hasSelectAll ?? false,
})

/** The count in a header by default: what is checked, of how many. */
export const transferListCountLabel = (checked: number, total: number) => `${checked}/${total}`

/** The ids of a list's parts, under one base: its title, its select-all checkbox. */
export const transferListIds = (baseId: string, side: TransferSide) => ({
  title: `${baseId}-${side}-title`,
  all: `${baseId}-${side}-all`,
})

/**
 * The ids of an item's checkbox and label: positioned in the items, not named by value - a value may
 * hold a space, an id may not.
 */
export const transferListItemIds = (baseId: string, position: number) => ({
  checkbox: `${baseId}-${position}`,
  label: `${baseId}-${position}-label`,
})

// ─── The state ────────────────────────────────────────────────────────────────

const isEnabled = (item: TransferListItem) => !item.disabled

/** Where a transfer list keeps its state: each platform's own (React's state, Vue's refs). */
export interface TransferListStore {
  /** The values on the right: its owner's, else its own. */
  right: readonly TransferListValue[]
  /** Keeps the values on the right as its own (its owner's, when controlled, stay). */
  setRight: (value: TransferListValue[]) => void
  /** The checked values, on both sides. */
  checked: readonly TransferListValue[]
  setChecked: (checked: TransferListValue[]) => void
}

/**
 * A transfer list's state, every platform's: which items are on each side, which are checked, and the
 * moves between the sides. A move takes the checked, enabled items of its source - or all the enabled
 * ones, which its button is off without - and unchecks what it moves; the items keep their own order
 * on each side. `onChange` is told the values now on the right.
 */
export function createTransferList(
  items: readonly TransferListItem[],
  store: TransferListStore,
  onChange?: (value: TransferListValue[]) => void
) {
  const { right: rightValues, checked } = store
  const isRight = (item: TransferListItem) => rightValues.includes(item.value)
  const sides = { left: items.filter((item) => !isRight(item)), right: items.filter(isRight) }

  const isChecked = (item: TransferListItem) => !item.disabled && checked.includes(item.value)
  const getChecked = (side: TransferSide) => sides[side].filter(isChecked)
  const getEnabled = (side: TransferSide) => sides[side].filter(isEnabled)

  const toggle = (item: TransferListItem) =>
    store.setChecked(
      checked.includes(item.value)
        ? checked.filter((entry) => entry !== item.value)
        : [...checked, item.value]
    )

  // All of a side's enabled items are checked, or - when they all are already - none.
  const toggleAll = (side: TransferSide) => {
    const enabled = getEnabled(side).map((item) => item.value)
    const isAll = enabled.every((entry) => checked.includes(entry))
    const rest = checked.filter((entry) => !enabled.includes(entry))
    store.setChecked(isAll ? rest : [...rest, ...enabled])
  }

  const move = (to: TransferSide, moving: TransferListItem[]) => {
    const moved = moving.map((item) => item.value)
    store.setChecked(checked.filter((entry) => !moved.includes(entry)))
    const next =
      to === 'right'
        ? [...rightValues, ...moved]
        : rightValues.filter((entry) => !moved.includes(entry))
    store.setRight(next)
    onChange?.(next)
  }

  /** Whether a move's button is off: nothing checked, or nothing enabled, on its side. */
  const isMoveOff = (side: TransferSide, ofChecked: boolean) =>
    (ofChecked ? getChecked(side) : getEnabled(side)).length === 0

  return {
    items,
    left: sides.left,
    right: sides.right,
    isChecked,
    getChecked,
    getEnabled,
    toggle,
    toggleAll,
    isMoveOff,
    moveRight: () => move('right', getChecked('left')),
    moveLeft: () => move('left', getChecked('right')),
    moveAllRight: () => move('right', getEnabled('left')),
    moveAllLeft: () => move('left', getEnabled('right')),
  }
}

/** The state `createTransferList` gives. */
export type TransferListState = ReturnType<typeof createTransferList>

/** What a list's header shows: how many are checked, of how many enabled, and its checkbox's state. */
export const transferListHeaderState = (state: TransferListState, side: TransferSide) => {
  const enabledCount = state.getEnabled(side).length
  const checkedCount = state.getChecked(side).length
  const isAll = enabledCount > 0 && checkedCount === enabledCount
  return {
    enabledCount,
    checkedCount,
    total: state[side].length,
    isAll,
    isSome: checkedCount > 0 && !isAll,
  }
}
