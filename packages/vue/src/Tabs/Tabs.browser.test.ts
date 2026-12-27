import { h, nextTick } from 'vue'
import { resetForTests } from '@umber-style/vue/testing'
import { expectIndicatorMove } from '@gild-ui/shared/testing/tabsIndicator'
import { configure, rtl } from '../engine'
import { mountThemed, must } from '../testing/css'
import { Tab, Tabs } from '.'

// What jsdom cannot show: where the browser draws the indicator, a box one pixel long moved and
// stretched by a transform, in both directions, with the plugin and without it.

const indicator = () => must(document.querySelector<HTMLElement>('[class*="TabsIndicator"]'))
// The tab itself - its label, not the buttons beside it - which the indicator covers.
const box = (value: string) =>
  must(document.querySelector(`[data-tab-value="${value}"] [data-tab]`)).getBoundingClientRect()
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
      expectIndicatorMove(indicator, from, to, [a, b])
    }
  )
})

describe('the indicator of a tab with a menu and a close button', () => {
  afterEach(() => document.body.replaceChildren())

  it('spans the label alone, not the buttons beside it', async () => {
    mountThemed(() =>
      h(Tabs, { 'aria-label': 'Files', defaultValue: 'readme', onTabClose: () => {} }, () => [
        h(Tab, {
          value: 'readme',
          label: 'README.md',
          closeLabel: 'Close README.md',
          contextMenuItems: [{ label: 'Rename' }],
          contextMenuLabel: 'README.md actions',
        }),
        h(Tab, { value: 'notes', label: 'Notes' }),
      ])
    )
    await nextFrame()
    const label = box('readme')
    const line = indicator().getBoundingClientRect()
    expect(Math.round(line.left)).toBe(Math.round(label.left))
    expect(Math.round(line.width)).toBe(Math.round(label.width))
    const root = must(document.querySelector('[data-tab-value="readme"]')).getBoundingClientRect()
    expect(root.width).toBeGreaterThan(label.width + 10)
  })

  it('is placed again when the selected label changes size with no render', async () => {
    mountThemed(() =>
      h(Tabs, { 'aria-label': 'Views', defaultValue: 'canvas' }, () => [
        h(Tab, { value: 'canvas', label: 'Canvas' }),
        h(Tab, { value: 'system', label: 'Design system' }),
      ])
    )
    await nextFrame()
    const width = () => Math.round(indicator().getBoundingClientRect().width)
    const before = width()
    // A late web font, as the page sees it: the label grows, and Vue renders nothing.
    must(
      document.querySelector<HTMLElement>('[data-tab-value="canvas"] [data-tab]')
    ).style.letterSpacing = '4px'
    await vi.waitFor(() => expect(width()).toBe(Math.round(box('canvas').width)))
    expect(width()).toBeGreaterThan(before)
  })
})
