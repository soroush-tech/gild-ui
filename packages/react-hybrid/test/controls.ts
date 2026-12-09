import { screen } from '@testing-library/react'
import type { ControlsTest } from './controls.types'

/** `rgb(1, 2, 3)` as `#010203`; any other value as it is. */
const hex = (value: string) => {
  const match = /^rgba?\((\d+), (\d+), (\d+)(?:, 1)?\)$/.exec(value)
  return match
    ? `#${match
        .slice(1)
        .map((channel) => Number(channel).toString(16).padStart(2, '0'))
        .join('')}`
    : value
}

export const controls: ControlsTest = {
  around: (testId) => {
    const parent = screen.getByTestId(testId).parentElement!
    const style = getComputedStyle(parent)
    return Object.fromEntries(
      Array.from({ length: style.length }, (_, index) => style[index]).map((name) => [
        name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
        style.getPropertyValue(name),
      ])
    )
  },
  drawnColors: (testId) =>
    [...screen.getByTestId(testId).querySelectorAll('svg')].map((svg) =>
      hex(getComputedStyle(svg).color)
    ),
}
