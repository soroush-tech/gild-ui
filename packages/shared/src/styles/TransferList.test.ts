import { describe, expect, it, vi } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import type { TransferListItem, TransferListValue } from '../props/TransferList'
import {
  createTransferList,
  resolveTransferList,
  transferListControlsStyles,
  transferListCountLabel,
  transferListCountStyles,
  transferListHeaderState,
  transferListHeaderStyles,
  transferListIconStyles,
  transferListIconTransform,
  transferListIds,
  transferListItemIds,
  transferListItemsStyles,
  transferListItemStyles,
  transferListListShouldForwardProp,
  transferListListStyles,
  transferListRootShouldForwardProp,
  transferListRootStyles,
  transferListTitleStyles,
  type TransferListStore,
} from './TransferList'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of TransferList', () => {
  it('lays the lists out in a row, faded when disabled', () => {
    expect(transferListRootStyles({ theme, isDisabled: false })).toEqual({
      display: 'flex',
      alignItems: 'stretch',
      alignSelf: 'stretch',
      gap: darkTheme.space[2],
    })
    expect(transferListRootStyles({ theme, isDisabled: true })).toMatchObject({ opacity: 0.5 })
    expect(transferListRootShouldForwardProp('isDisabled')).toBe(false)
    expect(transferListRootShouldForwardProp('m')).toBe(false)
    expect(transferListRootShouldForwardProp('role')).toBe(true)
  })

  it('borders a list in the border color, or the error color', () => {
    expect(transferListListStyles({ theme, isError: false }).border).toBe(
      `${darkTheme.borderWidths.thin} solid ${darkTheme.border.default}`
    )
    expect(transferListListStyles({ theme, isError: true }).border).toBe(
      `${darkTheme.borderWidths.thin} solid ${darkTheme.palette.error.main}`
    )
    expect(transferListListShouldForwardProp('isError')).toBe(false)
    // Its Paper's own props reach it: the list is flat and unpadded.
    expect(transferListListShouldForwardProp('elevation')).toBe(true)
    expect(transferListListShouldForwardProp('p')).toBe(true)
  })

  it('styles the header, the rows and the buttons', () => {
    expect(transferListHeaderStyles({ theme })).toMatchObject({ display: 'flex' })
    expect(transferListTitleStyles).toEqual({ flex: 1, minWidth: 0 })
    expect(transferListCountStyles({ theme })).toEqual({
      color: darkTheme.text.secondary,
      whiteSpace: 'nowrap',
    })
    expect(transferListItemsStyles).toEqual({ height: '14rem', overflowY: 'auto' })
    expect(transferListItemStyles({ theme })).toMatchObject({
      '&:hover': { backgroundColor: darkTheme.background.secondary },
    })
    expect(transferListControlsStyles({ theme })).toMatchObject({ flexDirection: 'column' })
    expect(transferListIconStyles('turned')).toMatchObject({ transform: 'turned' })
    expect(transferListIconTransform).toEqual({ rtl: 'scaleX(-1)' })
  })
})

describe('the settings of TransferList', () => {
  it('takes the instance, else the theme, else none', () => {
    expect(resolveTransferList({}, {})).toEqual({
      size: undefined,
      color: undefined,
      moveAllRightLabel: undefined,
      moveRightLabel: undefined,
      moveLeftLabel: undefined,
      moveAllLeftLabel: undefined,
      shouldShowMoveAll: false,
      hasSelectAll: false,
    })
    expect(
      resolveTransferList(
        { moveRightLabel: 'Right', hasSelectAll: false },
        { moveRightLabel: 'R', moveLeftLabel: 'L', shouldShowMoveAll: true, hasSelectAll: true }
      )
    ).toMatchObject({
      moveRightLabel: 'Right',
      moveLeftLabel: 'L',
      shouldShowMoveAll: true,
      hasSelectAll: false,
    })
  })

  it('counts and names its parts', () => {
    expect(transferListCountLabel(1, 3)).toBe('1/3')
    expect(transferListIds('b', 'left')).toEqual({ title: 'b-left-title', all: 'b-left-all' })
    expect(transferListItemIds('b', 2)).toEqual({ checkbox: 'b-2', label: 'b-2-label' })
  })
})

const items: TransferListItem[] = [
  { value: 1, label: 'One' },
  { value: 2, label: 'Two' },
  { value: 3, label: 'Three', disabled: true },
  { value: 4, label: 'Four' },
]

/** A store of plain values, as a platform's state would hold them, and the state over it. */
function list(right: TransferListValue[] = []) {
  const store: TransferListStore = {
    right,
    setRight: (next) => (store.right = next),
    checked: [],
    setChecked: (next) => (store.checked = next),
  }
  const onChange = vi.fn()
  return { store, onChange, state: () => createTransferList(items, store, onChange) }
}

describe('the state of TransferList', () => {
  it('splits the items by the values on the right, in their own order', () => {
    const { state } = list([4, 1])
    expect(state().left.map((item) => item.value)).toEqual([2, 3])
    expect(state().right.map((item) => item.value)).toEqual([1, 4])
  })

  it('checks and unchecks, never a disabled item', () => {
    const { state, store } = list()
    state().toggle(items[0])
    state().toggle(items[2])
    expect(state().isChecked(items[0])).toBe(true)
    expect(state().isChecked(items[2])).toBe(false)
    state().toggle(items[0])
    expect(store.checked).toEqual([3])
  })

  it('checks all of a side, then none', () => {
    const { state } = list([4])
    state().toggleAll('left')
    expect(
      state()
        .getChecked('left')
        .map((item) => item.value)
    ).toEqual([1, 2])
    expect(transferListHeaderState(state(), 'left')).toEqual({
      enabledCount: 2,
      checkedCount: 2,
      total: 3,
      isAll: true,
      isSome: false,
    })
    state().toggleAll('left')
    expect(state().getChecked('left')).toEqual([])
    state().toggle(items[0])
    expect(transferListHeaderState(state(), 'left')).toMatchObject({ isAll: false, isSome: true })
  })

  it('moves the checked, and all the enabled, both ways, unchecking what it moves', () => {
    const { state, store, onChange } = list()
    expect(state().isMoveOff('left', true)).toBe(true)
    expect(state().isMoveOff('left', false)).toBe(false)
    state().toggle(items[1])
    state().moveRight()
    expect(onChange).toHaveBeenLastCalledWith([2])
    expect(store).toMatchObject({ right: [2], checked: [] })
    state().moveAllRight()
    expect(store.right).toEqual([2, 1, 4])
    state().toggle(items[0])
    state().moveLeft()
    expect(store.right).toEqual([2, 4])
    state().moveAllLeft()
    expect(store.right).toEqual([])
    expect(state().isMoveOff('right', false)).toBe(true)
  })
})
