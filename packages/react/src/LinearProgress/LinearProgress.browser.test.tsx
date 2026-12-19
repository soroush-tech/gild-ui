import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { getStyleRules } from '../utils/test/getStyleRules'
import { LinearProgress } from './LinearProgress'

// A real browser: the engine writes a moving value on the element that reads it, through the CSSOM,
// so a write changes no rule and the browser rechecks that element, not the whole page.

describe('LinearProgress in a browser', () => {
  it('writes its value on the bar, adding no rule, and the bar computes it', () => {
    const view = (value: number) => (
      <LinearProgress variant="determinate" value={value} data-testid="lp" />
    )
    const { rerender } = renderWithTheme(view(0))
    const bar = screen.getByTestId('lp').lastElementChild as HTMLElement
    const rules = getStyleRules().length
    for (let step = 1; step <= 20; step += 1) rerender(view(step * 5))
    expect(getStyleRules()).toHaveLength(rules)
    expect([...bar.style]).toEqual([expect.stringMatching(/^--gild-value-/)])
    expect(bar.style.getPropertyValue(bar.style[0])).toBe('100%')
    expect(getComputedStyle(bar).getPropertyValue(bar.style[0])).toBe('100%')
  })
})
