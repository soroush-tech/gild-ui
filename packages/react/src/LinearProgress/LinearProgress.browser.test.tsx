import { resetForTests } from '@umber-style/react/testing'
import { afterAll, afterEach, describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { configure, rtl } from '../engine'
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

// A value driven continuously: each change of a bar's transform starts its transition again, unless
// `disableTransition` turns it off. The style is read after each change, as the next frame would.
describe('LinearProgress with a value that changes on every frame', () => {
  const runs = async (disableTransition: boolean) => {
    const view = (value: number) => (
      <LinearProgress
        variant="determinate"
        value={value}
        disableTransition={disableTransition}
        data-testid="lp"
      />
    )
    const { rerender, unmount } = renderWithTheme(view(0))
    const bar = screen.getByTestId('lp').lastElementChild as HTMLElement
    let count = 0
    bar.addEventListener('transitionrun', () => (count += 1))
    // Reading the transform computes the style, which starts a transition of a changed value.
    const flush = () => getComputedStyle(bar).transform
    flush()
    for (let step = 1; step <= 20; step += 1) {
      rerender(view(step * 5))
      flush()
    }
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    unmount()
    return count
  }

  it('runs a transition for each change by default', async () => {
    expect(await runs(false)).toBeGreaterThan(0)
  })

  it('runs none with disableTransition', async () => {
    expect(await runs(true)).toBe(0)
  })
})

// The bars of an indeterminate progress move by a transform: their box moves and their `left` stays.
// Paused at a step, each covers the span of the track that `left` and `right` gave it before, mirrored
// in a right-to-left page with the plugin, as `left` and `right` were. A page keeps the keyframes the
// engine first wrote for it, past `resetForTests`: the cases with the plugin, which write the steps of
// both directions, come first.
describe.each([
  ['rtl', true],
  ['ltr', true],
  ['ltr', false],
  ['rtl', false],
] as const)('LinearProgress in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  const WIDTH = 200

  it('sweeps its bars over the spans of the track that left and right gave them', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
    document.documentElement.dir = dir
    renderWithTheme(
      <>
        <LinearProgress width={WIDTH} data-testid="lp" />
        <LinearProgress
          width={WIDTH}
          variant="determinate"
          buffer
          value={30}
          data-testid="buffer"
        />
      </>
    )
    const root = screen.getByTestId('lp')
    const [, secondary, bar] = root.children
    const dash = screen.getByTestId('buffer').children[0]
    // Where an element is drawn at `time` of its animation, from the start of the track.
    const spanAt = (element: Element, time: number) => {
      const [running] = element.getAnimations()
      running.pause()
      running.currentTime = time
      const box = element.getBoundingClientRect()
      const start = root.getBoundingClientRect().left
      return [box.left - start, box.right - start]
    }
    // The span of a step that was `left: L; right: R`, in percent of the track.
    const isMirrored = dir === 'rtl' && hasPlugin
    const spanOf = (left: number, right: number) =>
      isMirrored
        ? [(right / 100) * WIDTH, WIDTH - (left / 100) * WIDTH]
        : [(left / 100) * WIDTH, WIDTH - (right / 100) * WIDTH]
    const expectSpan = (found: number[], expected: number[]) => {
      expect(found[0]).toBeCloseTo(expected[0], 0)
      expect(found[1]).toBeCloseTo(expected[1], 0)
    }

    expectSpan(spanAt(bar, 0), spanOf(-35, 100))
    expect(getComputedStyle(bar).left).toBe('0px')
    expectSpan(spanAt(bar, 1260), spanOf(100, -90))
    expect(getComputedStyle(bar).left).toBe('0px')
    // The second bar starts after its delay of 1150ms.
    expectSpan(spanAt(secondary, 1150), spanOf(-200, 100))
    expectSpan(spanAt(secondary, 1150 + 1260), spanOf(107, -8))
    expect(getComputedStyle(secondary).left).toBe('0px')
    // The band of dots, 200px longer than the track, is halfway back at 80% of its run.
    expect(spanAt(dash, 2400)[0]).toBeCloseTo(-100, 0)
  })
})
