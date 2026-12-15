import { platform } from '../../test/platform'
import { fabMenuKeyActions, type FabMenuKeysOptions } from './fabMenuKeys'

/** An element the keys may move the focus to. */
const part = () => ({ focus: vi.fn() })

const first = part()
const last = part()
const trigger = part()

const keysOf = (options: Partial<FabMenuKeysOptions> = {}) =>
  fabMenuKeyActions({
    isOpen: true,
    direction: 'up',
    isRtl: false,
    // The action between the two is off: the keys pass over it.
    items: { current: [first, null, last] },
    trigger: { current: trigger },
    open: vi.fn(),
    close: vi.fn(),
    ...options,
  })

/** A key pressed on `target`. */
const press = (key: string, target: unknown) => ({ key, target }) as never

/** How many times the focus moved to `element`: the web's keyboard alone moves it. */
const movedTo = (element: { focus: ReturnType<typeof vi.fn> }) => element.focus.mock.calls.length

afterEach(() => {
  vi.clearAllMocks()
})

describe('fabMenuKeyActions', () => {
  it('opens a closed menu on an arrow of the axis its actions are drawn on, and acts on no other key', () => {
    const open = vi.fn()
    expect(Object.keys(keysOf({ isOpen: false, open }))).toEqual(['ArrowUp', 'ArrowDown'])
    expect(Object.keys(keysOf({ isOpen: false, direction: 'left' }))).toEqual([
      'ArrowLeft',
      'ArrowRight',
    ])
    const event = press('ArrowUp', trigger)
    keysOf({ isOpen: false, open }).ArrowUp!(event)
    expect(open).toHaveBeenCalledWith(event)
  })

  it('closes an open menu on Escape, asking for the focus back', () => {
    const close = vi.fn()
    const event = press('Escape', first)
    keysOf({ close }).Escape!(event)
    expect(close).toHaveBeenCalledWith(event, { returnFocus: true })
  })

  it('walks the actions and the trigger as they are drawn, passing over one that is off', () => {
    const keys = keysOf()
    // Up from the trigger, the actions are drawn above it: the last is the nearest.
    keys.ArrowUp!(press('ArrowUp', trigger))
    expect(movedTo(last)).toBe(platform.select({ web: 1, native: 0 }))
    keys.Home!(press('Home', last))
    expect(movedTo(first)).toBe(platform.select({ web: 1, native: 0 }))
    keys.End!(press('End', first))
    expect(movedTo(trigger)).toBe(platform.select({ web: 1, native: 0 }))
  })

  it('walks a row toward the end of the line, which is the left right to left', () => {
    keysOf({ direction: 'right' }).ArrowRight!(press('ArrowRight', trigger))
    expect(movedTo(first)).toBe(platform.select({ web: 1, native: 0 }))
    keysOf({ direction: 'right', isRtl: true }).ArrowLeft!(press('ArrowLeft', trigger))
    expect(movedTo(first)).toBe(platform.select({ web: 2, native: 0 }))
  })

  it('leaves a key pressed on what is none of its parts', () => {
    // `false`: the key is not held back from the element it was pressed on.
    expect(keysOf().ArrowDown!(press('ArrowDown', part()))).toBe(false)
    expect([movedTo(first), movedTo(last), movedTo(trigger)]).toEqual([0, 0, 0])
  })
})
