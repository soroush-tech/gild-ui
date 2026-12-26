import { act, fireEvent, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { setReducedMotion } from './matchMedia'
import { resize } from './resizeObserver'
import type { PlatformTest } from './platform.types'

// The addresses of the links a click followed, which jsdom does not open: a click that nothing
// prevented on an anchor with `href` is held back here, after every handler of the page.
const followed: string[] = []
// A test of a server render runs where there is no document.
globalThis.document?.addEventListener('click', (event) => {
  const anchor = (event.target as Element).closest('a[href]')
  if (anchor === null || event.defaultPrevented) return
  followed.push(anchor.getAttribute('href') ?? '')
  event.preventDefault()
})

/** A block of a cascade layer, `@layer name { ... }`. */
const isLayer = (rule: CSSRule): rule is CSSLayerBlockRule => rule instanceof CSSLayerBlockRule

/** Gives `element` a value of a property jsdom computes as 0. */
const define = (element: HTMLElement, name: string, value: number) =>
  Object.defineProperty(element, name, { configurable: true, writable: true, value })

// The size of jsdom's window, which a test that resizes it gives back (a test of a server has none).
const startingWindow = {
  width: globalThis.window?.innerWidth,
  height: globalThis.window?.innerHeight,
}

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
  pressArea: (testId, width, height) => {
    if (screen.getByTestId(testId).hasAttribute('hitslop'))
      throw new Error(`The element "${testId}" was given a phone's hitSlop.`)
    return { width, height }
  },
  textOf: (testId) => screen.getByTestId(testId).textContent ?? '',
  press: (testId) => {
    fireEvent.click(screen.getByTestId(testId))
  },
  type: (testId, text) => {
    fireEvent.change(screen.getByTestId(testId), { target: { value: text } })
  },
  layout: (testId, { x = 0, y = 0, ...size }) => {
    const element = screen.getByTestId(testId)
    define(element, 'offsetLeft', x)
    define(element, 'offsetTop', y)
    act(() => resize(element, size))
  },
  renderToString,
  blur: (testId) => {
    act(() => screen.getByTestId(testId).blur())
  },
  keyDown: (testId, key) => {
    fireEvent.keyDown(screen.getByTestId(testId), { key })
  },
  submitEditing: (testId) => {
    fireEvent.keyDown(screen.getByTestId(testId), { key: 'Enter' })
  },
  screenReaderAction: () => {},
  wheel: (testId, deltaY) => {
    fireEvent.wheel(screen.getByTestId(testId), { deltaY })
  },
  pressIn: (testId) => {
    fireEvent.pointerDown(screen.getByTestId(testId), { button: 0, pointerId: 1 })
  },
  pressOut: (testId) => {
    fireEvent.pointerUp(screen.getByTestId(testId), { button: 0, pointerId: 1 })
  },
  focus: (testId) => {
    act(() => screen.getByTestId(testId).focus())
  },
  key: (testId, key) => {
    fireEvent.keyDown(screen.getByTestId(testId), { key })
    fireEvent.keyUp(screen.getByTestId(testId), { key })
  },
  opened: () => followed.splice(0),
  scroll: (testId, { x = 0, y = 0, content, view }) => {
    const element = screen.getByTestId(testId)
    define(element, 'scrollWidth', content.width)
    define(element, 'scrollHeight', content.height)
    define(element, 'clientWidth', view.width)
    define(element, 'clientHeight', view.height)
    act(() => resize(element, view))
    define(element, 'scrollLeft', x)
    define(element, 'scrollTop', y)
    act(() => {
      element.dispatchEvent(new Event('scroll'))
    })
  },
  resizeWindow: ({ width, height } = startingWindow) => {
    act(() => {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
      Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
      window.dispatchEvent(new Event('resize'))
    })
  },
  reduceMotion: (isReduced) => {
    act(() => setReducedMotion(isReduced))
  },
  screenReaderFocus: () => [],
  layersOf: (testId) => {
    const classes = new Set([...screen.getByTestId(testId).classList].map((name) => `.${name}`))
    const layers = [...document.styleSheets].flatMap((sheet) =>
      [...sheet.cssRules]
        .filter(isLayer)
        .flatMap((layer) =>
          [...layer.cssRules].some(
            (rule) => rule instanceof CSSStyleRule && classes.has(rule.selectorText)
          )
            ? [layer.name]
            : []
        )
    )
    return [...new Set(layers)]
  },
  mover: (testId) => ({
    props: platform.hostProps(testId),
    painted: platform.painted(testId),
    node: screen.getByTestId(testId),
  }),
}
