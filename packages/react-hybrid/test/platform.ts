import { act, fireEvent, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { resize } from './resizeObserver'
import type { PlatformTest } from './platform.types'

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

/** A drawn value as the phone's stand-in reports it: a length in `px` or a plain number as a number. */
const drawn = (value: string): unknown => {
  if (/^-?\d+(?:\.\d+)?(?:px)?$/.test(value)) return Number.parseFloat(value)
  return hex(value)
}

const camel = (name: string) =>
  name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())

// The shorthands jsdom computes from their longhands, which a test may name as a phone's style does.
const SHORTHANDS = [
  'padding',
  'margin',
  'border-radius',
  'border-width',
  'border-color',
  'gap',
  'overflow',
  'white-space',
  'text-align',
]

export const platform: PlatformTest = {
  platform: 'web',
  select: (choices) => choices.web,
  hostName: (testId) => screen.getByTestId(testId).tagName.toLowerCase(),
  hostProps: (testId) =>
    Object.fromEntries(
      [...screen.getByTestId(testId).attributes].map(({ name, value }) => [name, value])
    ),
  painted: (testId) => {
    const style = getComputedStyle(screen.getByTestId(testId))
    const names = [
      ...Array.from({ length: style.length }, (_, index) => style[index]),
      ...SHORTHANDS,
    ]
    return Object.fromEntries(
      names
        .map((name) => [camel(name), style.getPropertyValue(name)] as const)
        .filter(([name, value]) => value !== '' && !name.startsWith('-'))
        .map(([name, value]) => [name, drawn(value)])
    )
  },
  textOf: (testId) => screen.getByTestId(testId).textContent ?? '',
  press: (testId) => {
    fireEvent.click(screen.getByTestId(testId))
  },
  type: (testId, text) => {
    fireEvent.change(screen.getByTestId(testId), { target: { value: text } })
  },
  layout: (testId, size) => {
    act(() => resize(screen.getByTestId(testId), size))
  },
  renderToString,
}
