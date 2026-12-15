import { getSelectKeyAction, moveSelectHighlight, type SelectOption } from '../styles/Select'

/** What the keys of a select's field read, and what they do. */
export interface SelectKeyState {
  isOpen: boolean
  isDisabled: boolean
  /** The options, in the order of the list. */
  options: readonly SelectOption<unknown>[]
  /** The index of the highlighted option; `-1` with none. */
  highlight: number
  /** Opens the list. */
  onOpen: () => void
  /** Closes the list. */
  onClose: () => void
  /** Chooses the option of this value. */
  onChoose: (value: string | number) => void
  /** Highlights the option at this index. */
  onHighlight: (index: number) => void
}

/** The keys a select's field acts on. */
const SELECT_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ', 'Escape'] as const

/** What a key does to the select; `false` for a key it leaves to the browser. */
function runSelectKey(key: string, select: SelectKeyState): false | void {
  const action = select.isDisabled ? undefined : getSelectKeyAction(key, select.isOpen)
  if (action === undefined) return false
  if (action === 'open') select.onOpen()
  else if (action === 'close') select.onClose()
  else if (action === 'choose') {
    const option = select.options[select.highlight]
    if (option && !option.disabled) select.onChoose(option.value)
  } else select.onHighlight(moveSelectHighlight(select.options, select.highlight, action))
}

/**
 * What each key of a select's field does, by `event.key`: the arrows open a closed list and move the
 * highlight of an open one, Home and End go to its ends, Enter and Space open it or choose the
 * highlighted option, Escape closes it (`getSelectKeyAction`). An action returns `false` for a key the
 * select leaves alone (any key while disabled; Home, End and Escape while closed), which the browser
 * keeps.
 */
export const selectKeyActions = (select: SelectKeyState): Record<string, () => false | void> =>
  Object.fromEntries(SELECT_KEYS.map((key) => [key, () => runSelectKey(key, select)]))

/** Where a select's list opens: under the field, along its start edge (its right one, right to left). */
export const selectOrigins = ({ isRtl }: { isRtl: boolean }) => {
  const edge = isRtl ? 'right' : 'left'
  return {
    anchorOrigin: { vertical: 'bottom', horizontal: edge } as const,
    transformOrigin: { vertical: 'top', horizontal: edge } as const,
  }
}
