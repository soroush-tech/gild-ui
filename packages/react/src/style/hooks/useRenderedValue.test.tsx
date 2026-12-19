import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useRenderedValue } from './useRenderedValue'

describe('useRenderedValue', () => {
  it('holds the number of each render, with one reference and no render of its own', () => {
    let renders = 0
    const { result, rerender } = renderHook(
      ({ value }) => {
        renders += 1
        return useRenderedValue(value, '%')
      },
      { initialProps: { value: 10 } }
    )
    expect(result.current.get()).toBe(10)
    const reference = String(result.current)
    expect(reference).toMatch(/^var\(--gild-value-\w+, 10%\)$/)
    rerender({ value: 25 })
    expect(result.current.get()).toBe(25)
    expect(String(result.current)).toBe(reference)
    rerender({ value: 25 })
    expect(renders).toBe(3)
  })

  it('holds 0 for a number that is not finite', () => {
    const { result } = renderHook(() => useRenderedValue(Number.NaN, 'px'))
    expect(result.current.get()).toBe(0)
  })
})
