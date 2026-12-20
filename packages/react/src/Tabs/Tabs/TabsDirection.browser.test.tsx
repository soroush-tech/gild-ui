import { resetForTests } from '@umber-style/react/testing'
import { act, screen } from '@testing-library/react'
import { useLayoutEffect, type ReactNode } from 'react'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { configure, rtl } from '../../engine'
import { renderWithTheme } from '../../utils/test/renderWithTheme'
import { View } from '../../View'
import { Tab } from '../Tab'
import { Tabs, type TabsProps } from './Tabs'

// The indicator is under the selected tab from the first frame, in both directions, with the plugin
// and without it - also where the page's direction is set after the tabs measured it, as a page
// that sets `dir` in its own layout effect does (its children's effects run first), and where the
// list changes width with no render.

const indicator = () => screen.getByRole('tablist').querySelector<HTMLElement>('[aria-hidden]')!

// Sets the page's direction as it mounts, after its children's layout effects.
function PageDirection({ dir, children }: Readonly<{ dir: 'ltr' | 'rtl'; children: ReactNode }>) {
  useLayoutEffect(() => {
    document.documentElement.dir = dir
  }, [dir])
  return children
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)('the indicator of tabs in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  const expectUnder = (name: string) => {
    // Under the whole tab - its box, the label and its own controls.
    const tab = screen.getByRole('tab', { name }).parentElement!.getBoundingClientRect()
    const line = indicator().getBoundingClientRect()
    expect(Math.abs(line.left - tab.left)).toBeLessThanOrEqual(1)
    expect(Math.abs(line.right - tab.right)).toBeLessThanOrEqual(1)
  }

  const show = (
    selected: string,
    width = '400px',
    orientation: TabsProps['orientation'] = 'horizontal',
    variant: TabsProps['variant'] = 'underline'
  ) => {
    resetForTests()
    configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
    return renderWithTheme(
      <PageDirection dir={dir}>
        <View width={width} data-testid="room">
          <Tabs
            aria-label="Views"
            defaultValue={selected}
            orientation={orientation}
            variant={variant}
          >
            <Tab value="canvas" label="Canvas" />
            <Tab value="system" label="Design system" />
            <Tab value="tokens" label="Tokens" />
          </Tabs>
        </View>
      </PageDirection>
    )
  }

  it.each(['Canvas', 'Design system'])(
    'is under %s on the first frame, where the direction is set after it was measured',
    async (name) => {
      show(name === 'Canvas' ? 'canvas' : 'system')
      await nextFrame()
      expect(document.documentElement.dir).toBe(dir)
      expectUnder(name)
    }
  )

  it('stays under its tab when the list grows, with no render', async () => {
    // The direction is set before, so the tabs measure the page they are shown in.
    document.documentElement.dir = dir
    const { getByTestId } = show('system')
    await nextFrame()
    expectUnder('Design system')
    await nextFrame()
    getByTestId('room').style.width = '600px'
    await nextFrame()
    expectUnder('Design system')
  })

  // The line moves by a transform about its middle: halfway through a move both its edges are as far
  // along their way, as when its start and its length moved.
  it.each([
    ['horizontal', 'left', 'right'],
    ['vertical', 'top', 'bottom'],
  ] as const)(
    'moves a %s line over the stretches its edges would pass',
    async (orientation, a, b) => {
      document.documentElement.dir = dir
      show('canvas', '400px', orientation)
      await nextFrame()
      const box = (name: string) =>
        screen.getByRole('tab', { name }).parentElement!.getBoundingClientRect()
      const from = box('Canvas')
      const to = box('Tokens')
      // A click of the DOM, its update flushed at once: no frame passes before the move is read, so
      // it has only begun, however busy the machine is.
      act(() => screen.getByRole('tab', { name: 'Tokens' }).click())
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

  // A column's line - the divider, the indicator, the opening of the enclosed look's selected tab
  // - is on its end side, toward what the tabs show: the left, right to left.
  it('draws the line of a column on its end side', async () => {
    document.documentElement.dir = dir
    show('system', '400px', 'vertical')
    await nextFrame()
    const list = screen.getByRole('tablist').getBoundingClientRect()
    const line = indicator().getBoundingClientRect()
    const endEdge = dir === 'rtl' ? list.left : list.right
    expect(Math.abs((dir === 'rtl' ? line.left : line.right) - endEdge)).toBeLessThanOrEqual(1)
    // An inset shadow on the end side: drawn from the right with a negative x, from the left with
    // a positive one.
    const divider = getComputedStyle(screen.getByRole('tablist').parentElement!).boxShadow
    expect(divider).toMatch(
      dir === 'rtl' ? /\) 1px 0px 0px 0px inset/ : /\) -1px 0px 0px 0px inset/
    )
  })

  it('leaves the end side of the selected enclosed tab of a column open', async () => {
    document.documentElement.dir = dir
    show('system', '400px', 'vertical', 'enclosed')
    await nextFrame()
    const selected = screen.getByRole('tab', { name: 'Design system' }).parentElement!
    const edges = getComputedStyle(selected).boxShadow
    // The start side is drawn, the end side - the divider's - is not.
    const start = /\) 1px 0px 0px 0px inset/
    const end = /\) -1px 0px 0px 0px inset/
    // A shadow drawn from the left has a positive x; from the right, a negative one.
    expect(edges).toMatch(dir === 'rtl' ? end : start)
    expect(edges).not.toMatch(dir === 'rtl' ? start : end)
  })

  // A row's selected enclosed tab is outlined on both sides, the same in either direction: the
  // plugin must not move one side onto the other.
  it('outlines both sides of the selected enclosed tab of a row', async () => {
    document.documentElement.dir = dir
    show('system', '400px', 'horizontal', 'enclosed')
    await nextFrame()
    const selected = screen.getByRole('tab', { name: 'Design system' }).parentElement!
    const edges = getComputedStyle(selected).boxShadow
    expect(edges).toMatch(/\) 1px 0px 0px 0px inset/)
    expect(edges).toMatch(/\) -1px 0px 0px 0px inset/)
  })
})
