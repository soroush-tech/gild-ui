import { act, renderHook } from '@testing-library/react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { useNumberInput, type UseNumberInputParams } from './useNumberInput'

const base: UseNumberInputParams = {
  step: 1,
  smallStep: 0.1,
  largeStep: 10,
  shouldSnapOnStep: false,
  isFrozen: false,
}
const typed = (value: string) =>
  ({ currentTarget: { value } }) as unknown as ChangeEvent<HTMLInputElement>
const key = (name: string) => {
  const event = { key: name, shiftKey: false, altKey: false, preventDefault: vi.fn() }
  return event as unknown as KeyboardEvent<HTMLInputElement> & { preventDefault: () => void }
}
const hook = (params: Partial<UseNumberInputParams> = {}) =>
  renderHook((props: UseNumberInputParams) => useNumberInput(props), {
    initialProps: { ...base, ...params },
  })

describe('useNumberInput', () => {
  it('holds its own number, none by default, and tells each one typed', () => {
    const onChange = vi.fn()
    const { result } = hook({ onChange })
    expect(result.current).toMatchObject({ value: null, text: '' })
    act(() => result.current.handleChange(typed('12')))
    expect(result.current).toMatchObject({ value: 12, text: '12' })
    expect(onChange).toHaveBeenLastCalledWith(12)
    act(() => result.current.handleChange(typed('12')))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('leaves text that is not a number yet, and none for an empty field', () => {
    const { result } = hook({ defaultValue: 3 })
    expect(result.current.text).toBe('3')
    act(() => result.current.handleChange(typed('-')))
    expect(result.current).toMatchObject({ value: 3, text: '-' })
    act(() => result.current.handleChange(typed(' ')))
    expect(result.current.value).toBeNull()
  })

  it('commits the draft on blur, clamped, and nothing when there is no draft', () => {
    const onChangeCommitted = vi.fn()
    const { result } = hook({ max: 5, onChangeCommitted })
    act(() => result.current.handleBlur())
    expect(onChangeCommitted).not.toHaveBeenCalled()
    act(() => result.current.handleChange(typed('9')))
    act(() => result.current.handleBlur())
    expect(onChangeCommitted).toHaveBeenLastCalledWith(5)
    expect(result.current).toMatchObject({ value: 5, text: '5' })
  })

  it('steps by its buttons and keys, and commits on Enter', () => {
    const { result } = hook({ defaultValue: 1, min: 0, max: 20 })
    act(() => result.current.stepBy(1))
    expect(result.current.value).toBe(2)
    const up = key('ArrowUp')
    act(() => result.current.handleKeyDown(up))
    expect(up.preventDefault).toHaveBeenCalled()
    expect(result.current.value).toBe(3)
    act(() => result.current.handleKeyDown(key('End')))
    expect(result.current.value).toBe(20)
    act(() => result.current.handleChange(typed('7')))
    act(() => result.current.handleKeyDown(key('Enter')))
    expect(result.current).toMatchObject({ value: 7, text: '7' })
    act(() => result.current.handleKeyDown(key('a')))
    expect(result.current.value).toBe(7)
  })

  it('follows its owner, and takes no step or key when frozen', () => {
    const onChange = vi.fn()
    const { result } = hook({ value: 4, onChange, isFrozen: true })
    act(() => result.current.stepBy(1))
    act(() => result.current.handleKeyDown(key('ArrowUp')))
    expect(onChange).not.toHaveBeenCalled()
    expect(result.current.value).toBe(4)
  })
})
