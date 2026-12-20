import { h, nextTick } from 'vue'
import { resetForTests } from '@umber-style/vue/testing'
import { configure, rtl } from '../engine'
import { mountThemed, must } from '../testing/css'
import { Tab, Tabs } from '.'

// What jsdom cannot show: where the browser draws the indicator, a box one pixel long moved and
// stretched by a transform, in both directions, with the plugin and without it.

const indicator = () => must(document.querySelector<HTMLElement>('[class*="TabsIndicator"]'))
// A tab's whole box - its label and its own controls - which the indicator covers.
const box = (value: string) =>
  must(document.querySelector(`[data-tab-value="${value}"]`)).getBoundingClientRect()
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)('the indicator of tabs in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  afterEach(() => {
    document.body.replaceChildren()
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure()
  })

  const show = (orientation: 'horizontal' | 'vertical') => {
    resetForTests()
    configure(hasPlugin ? { plugins: [rtl()] } : {})
    document.documentElement.dir = dir
    return mountThemed(() =>
      h('div', { style: 'width: 400px' }, [
        h(Tabs, { 'aria-label': 'Views', defaultValue: 'canvas', orientation }, () => [
          h(Tab, { value: 'canvas', label: 'Canvas' }),
          h(Tab, { value: 'system', label: 'Design system' }),
          h(Tab, { value: 'tokens', label: 'Tokens' }),
        ]),
      ])
    )
  }

  // Halfway through a move both its edges are as far along their way, as when its start and its
  // length moved; at its end it covers the tab.
  it.each([
    ['horizontal', 'left', 'right'],
    ['vertical', 'top', 'bottom'],
  ] as const)(
    'covers the selected tab of a %s row, and moves over the stretches its edges would',
    async (orientation, a, b) => {
      show(orientation)
      await nextFrame()
      const from = box('canvas')
      const start = indicator().getBoundingClientRect()
      expect(Math.abs(start[a] - from[a])).toBeLessThanOrEqual(1)
      expect(Math.abs(start[b] - from[b])).toBeLessThanOrEqual(1)
      const to = box('tokens')
      must(document.querySelector<HTMLElement>('[data-tab-value="tokens"] [data-tab]')).click()
      await nextTick()
      await nextTick()
      const moves = indicator().getAnimations()
      expect(moves.map((move) => (move as CSSTransition).transitionProperty)).toEqual(['transform'])
      const [move] = moves
      move.pause()
      move.currentTime = 75
      const line = indicator().getBoundingClientRect()
      const along = (edge: typeof a | typeof b) =>
        (line[edge] - from[edge]) / (to[edge] - from[edge])
      expect(along(a)).toBeGreaterThan(0.1)
      expect(along(a)).toBeLessThan(0.9)
      expect(Math.abs(along(a) - along(b))).toBeLessThan(0.01)
      move.finish()
      const end = indicator().getBoundingClientRect()
      expect(Math.abs(end[a] - to[a])).toBeLessThanOrEqual(1)
      expect(Math.abs(end[b] - to[b])).toBeLessThanOrEqual(1)
    }
  )
})
