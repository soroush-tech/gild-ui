import { selectKeyActions, selectOrigins, type SelectKeyState } from './Select'

const OPTIONS = [
  { value: 'a', label: 'A', disabled: false },
  { value: 'b', label: 'B', disabled: true },
  { value: 3, label: 'C', disabled: false },
]

const state = (own: Partial<SelectKeyState> = {}): SelectKeyState => ({
  isOpen: false,
  isDisabled: false,
  options: OPTIONS,
  highlight: -1,
  onOpen: vi.fn(),
  onClose: vi.fn(),
  onChoose: vi.fn(),
  onHighlight: vi.fn(),
  ...own,
})

describe('selectKeyActions', () => {
  it('acts on the arrows, Home, End, Enter, Space and Escape', () => {
    expect(Object.keys(selectKeyActions(state()))).toEqual([
      'ArrowDown',
      'ArrowUp',
      'Home',
      'End',
      'Enter',
      ' ',
      'Escape',
    ])
  })

  it('opens a closed list on the arrows, Enter and Space, and leaves Home, End and Escape', () => {
    const closed = state()
    const keys = selectKeyActions(closed)
    for (const key of ['ArrowDown', 'ArrowUp', 'Enter', ' ']) expect(keys[key]()).toBeUndefined()
    expect(closed.onOpen).toHaveBeenCalledTimes(4)
    for (const key of ['Home', 'End', 'Escape']) expect(keys[key]()).toBe(false)
  })

  it('moves the highlight of an open list past the disabled options, to its ends, and closes it', () => {
    const open = state({ isOpen: true, highlight: 0 })
    const keys = selectKeyActions(open)
    keys.ArrowDown()
    keys.ArrowUp()
    keys.Home()
    keys.End()
    expect(vi.mocked(open.onHighlight).mock.calls.flat()).toEqual([2, 0, 0, 2])
    keys.Escape()
    expect(open.onClose).toHaveBeenCalledOnce()
  })

  it('chooses the highlighted option, but a disabled one or none', () => {
    const chosen = state({ isOpen: true, highlight: 2 })
    selectKeyActions(chosen).Enter()
    expect(chosen.onChoose).toHaveBeenCalledWith(3)
    const off = state({ isOpen: true, highlight: 1 })
    selectKeyActions(off)[' ']()
    const none = state({ isOpen: true })
    expect(selectKeyActions(none).Enter()).toBeUndefined()
    expect(off.onChoose).not.toHaveBeenCalled()
    expect(none.onChoose).not.toHaveBeenCalled()
  })

  it('leaves every key while disabled', () => {
    const disabled = state({ isDisabled: true })
    expect(selectKeyActions(disabled).ArrowDown()).toBe(false)
    expect(disabled.onOpen).not.toHaveBeenCalled()
  })
})

describe('selectOrigins', () => {
  it('opens under the field along its start edge', () => {
    expect(selectOrigins({ isRtl: false })).toEqual({
      anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
      transformOrigin: { vertical: 'top', horizontal: 'left' },
    })
    expect(selectOrigins({ isRtl: true }).anchorOrigin.horizontal).toBe('right')
  })
})
