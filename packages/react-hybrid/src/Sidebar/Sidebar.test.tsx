import { render } from '@testing-library/react'
import { createContext, useState } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import type { SidebarProps } from '@gild-ui/react-core/Sidebar/Sidebar/Sidebar.types'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { configureWithMotion } from '#root/test/transition'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Sidebar, SidebarContext, SidebarItem } from '.'

/** A width in `rem` as it is painted: 16 pixels (points on a phone) each. */
const rem = (value: number) => value * 16

/** The layout transition a phone gives the element of a test id for the change of its frame: none on the web. */
const transitionOf = (testId: string) =>
  platform.hostProps(testId).layout as
    | { duration: number; easing: (t: number) => number; delay: number }
    | undefined

/** A Sidebar with a panel given in place, its root, rail and panel named. */
const framed = (props: Partial<SidebarProps> = {}) => (
  <ThemeProvider theme={darkTheme}>
    <Sidebar
      aria-label="Docs"
      data-testid="nav"
      panel="Tree"
      slotProps={{ rail: { 'data-testid': 'rail' }, panel: { 'data-testid': 'panel' } }}
      {...props}
    >
      <SidebarItem icon="home" label="Home" />
    </Sidebar>
  </ThemeProvider>
)

/** Whether the element of this test id is on the page and takes room. */
const isShown = (testId: string) => {
  const element = document.querySelector(`[data-testid="${testId}"]`)
  return element !== null && platform.painted(testId).display !== 'none'
}

describe('Sidebar', () => {
  it('is a named landmark, a row (columns on the web) around a collapsed rail that clips its labels', () => {
    renderThemed(
      <Sidebar
        aria-label="Primary"
        data-testid="nav"
        slotProps={{ rail: { 'data-testid': 'rail' } }}
      >
        <SidebarItem icon="home" label="Home" />
      </Sidebar>
    )
    expect(platform.hostName('nav')).toBe(platform.select({ web: 'nav', native: 'View' }))
    expect(platform.hostProps('nav')['aria-label']).toBe('Primary')
    expect(platform.painted('nav')).toMatchObject({
      flexDirection: 'row',
      flexShrink: 0,
      minHeight: 0,
      // The web's rail is a column of a grid, which the browser moves: never a width.
      ...platform.select<Record<string, unknown>>({
        web: {
          display: 'grid',
          gridTemplateAreas: '"rail panel"',
          gridTemplateColumns: `${rem(3.5)}px auto`,
          transitionProperty: 'grid-template-columns',
        },
        native: {},
      }),
    })
    expect(platform.painted('rail')).toMatchObject({
      flexDirection: 'column',
      ...platform.select<Record<string, unknown>>({
        web: {
          width: 'auto',
          gridColumnStart: 'rail',
          overflowX: 'hidden',
          transitionProperty: 'all',
        },
        native: { width: rem(3.5), overflow: 'hidden' },
      }),
    })
    // Closed, an item shows its icon alone.
    expect(platform.textOf('nav')).toBe('')
  })

  it('opens to its expanded width with each label, and hugs the right edge', () => {
    renderThemed(
      <Sidebar
        aria-label="Primary"
        data-testid="nav"
        isOpen
        anchor="right"
        expandedWidth="20rem"
        slotProps={{ rail: { 'data-testid': 'rail' } }}
      >
        <SidebarItem icon="home" label="Home" />
      </Sidebar>
    )
    expect(platform.painted('nav')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { gridTemplateAreas: '"panel rail"', gridTemplateColumns: `auto ${rem(20)}px` },
        native: { flexDirection: 'row-reverse' },
      })
    )
    expect(platform.painted('rail').width).toBe(
      platform.select<unknown>({ web: 'auto', native: rem(20) })
    )
    expect(platform.textOf('nav')).toBe('Home')
  })

  it('is a stacked rail of one width, its labels always shown', () => {
    renderThemed(
      <Sidebar
        aria-label="Primary"
        data-testid="nav"
        layout="stacked"
        slotProps={{ rail: { 'data-testid': 'rail' } }}
      >
        <SidebarItem icon="home" label="Home" />
      </Sidebar>
    )
    expect(platform.painted('rail')).toMatchObject({
      alignItems: 'center',
      ...platform.select<Record<string, unknown>>({
        web: { width: 'auto' },
        native: { width: rem(5.5) },
      }),
    })
    // One width, which does not move.
    expect(platform.painted('nav')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { gridTemplateColumns: `${rem(5.5)}px auto`, transitionProperty: 'all' },
        native: {},
      })
    )
    expect(platform.textOf('nav')).toBe('Home')
  })

  it('renders a panel given in place, with its props', () => {
    const sheet = StyleSheet.create({ panel: { opacity: 0.5 } })
    renderThemed(
      <Sidebar
        aria-label="Docs"
        hasPanel
        panel="Tree"
        panelWidth="20rem"
        panelProps={{ as: 'aside', style: sheet.panel }}
        slotProps={{ panel: { 'data-testid': 'panel' } }}
      >
        {null}
      </Sidebar>
    )
    expect(platform.hostName('panel')).toBe(platform.select({ web: 'aside', native: 'View' }))
    expect(platform.painted('panel')).toMatchObject({
      opacity: 0.5,
      flexDirection: 'column',
      width: rem(20),
    })
    expect(platform.textOf('panel')).toBe('Tree')
  })

  it('shows the selected item content in the panel, named after it, and hands it on', () => {
    function Rail() {
      const [selected, setSelected] = useState<string | null>('Directory')
      return (
        <Sidebar aria-label="Editor" hasPanel slotProps={{ panel: { 'data-testid': 'panel' } }}>
          {['Directory', 'Terminal'].map((label) => (
            <SidebarItem
              key={label}
              data-testid={label}
              icon="folder"
              label={label}
              isSelected={selected === label}
              onSelect={() => setSelected(selected === label ? null : label)}
            >
              {`${label} content`}
            </SidebarItem>
          ))}
        </Sidebar>
      )
    }
    renderThemed(<Rail />)
    expect(platform.hostProps('panel')['aria-label']).toBe('Directory')
    expect(platform.textOf('panel')).toBe('Directory content')
    expect(platform.hostProps('Directory')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-expanded': 'true', 'aria-controls': platform.hostProps('panel').id },
        native: { 'aria-expanded': true },
      })
    )
    expect(String(platform.hostProps('Terminal')['aria-expanded'])).toBe('false')

    platform.press('Terminal')
    expect(platform.hostProps('panel')['aria-label']).toBe('Terminal')
    expect(platform.textOf('panel')).toBe('Terminal content')

    platform.press('Terminal')
    expect(platform.textOf('panel')).toBe('')
    expect(isShown('panel')).toBe(false)
    expect(platform.hostProps('panel')).not.toHaveProperty('aria-label')
  })

  it('keeps the context of the item in the content it shows in the panel on the web, not on a phone', () => {
    const Place = createContext('the panel')
    renderThemed(
      <Sidebar aria-label="Editor" hasPanel slotProps={{ panel: { 'data-testid': 'panel' } }}>
        <Place.Provider value="the item">
          <SidebarItem icon="folder" label="Directory" isSelected>
            <Place.Consumer>{(place) => place}</Place.Consumer>
          </SidebarItem>
        </Place.Provider>
      </Sidebar>
    )
    expect(platform.textOf('panel')).toBe(platform.select({ web: 'the item', native: 'the panel' }))
  })

  it('overrides its slots, then its style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, rail: { opacity: 0.25 } })
    renderThemed(
      <Sidebar
        aria-label="Primary"
        data-testid="nav"
        style={sheet.own}
        slotProps={{ rail: { 'data-testid': 'rail', style: sheet.rail } }}
      >
        {null}
      </Sidebar>
    )
    expect(platform.painted('nav').opacity).toBe(0.5)
    expect(platform.painted('rail').opacity).toBe(0.25)
  })

  it("takes the props of its Flex, the panel's width and the looks of `theme.components.Sidebar`", () => {
    const theme = {
      ...darkTheme,
      components: { Sidebar: { styleOverrides: { panel: { opacity: 0.75 } } } },
    }
    renderThemed(
      <Sidebar
        aria-label="Docs"
        data-testid="nav"
        bg="paper"
        panel="Tree"
        slotProps={{ panel: { 'data-testid': 'panel' } }}
      >
        {null}
      </Sidebar>,
      theme
    )
    expect(platform.painted('nav').backgroundColor).toBe(darkTheme.background.paper.toLowerCase())
    expect(platform.painted('panel')).toMatchObject({ width: rem(18), opacity: 0.75 })
  })

  it('gives its state to anything in the rail', () => {
    let seen: unknown
    function Probe() {
      return (
        <SidebarContext.Consumer>
          {(value) => {
            seen = value
            return null
          }}
        </SidebarContext.Consumer>
      )
    }
    renderThemed(
      <Sidebar aria-label="Primary" isOpen variant="plain">
        <Probe />
      </Sidebar>
    )
    expect(seen).toMatchObject({ isOpen: true, anchor: 'left', variant: 'plain', hasPanel: false })
  })

  describe('with the motion driver', () => {
    beforeEach(configureWithMotion)

    it("swaps its rail's width at once on a phone, the platform animating the frames it moves together", () => {
      const { rerender } = render(framed())
      rerender(framed({ isOpen: true }))
      expect(platform.painted('rail').width).toBe(
        platform.select<unknown>({ web: 'auto', native: rem(14) })
      )
      // The root, the rail and the panel over the time of the web's track, so the rail never draws
      // outside the root; none on the web, whose track moves.
      expect(transitionOf('rail')).toEqual(
        platform.select({
          web: undefined,
          native: expect.objectContaining({
            duration: 200,
            easing: expect.any(Function),
            delay: 0,
          }),
        })
      )
      expect(transitionOf('nav')).toBe(transitionOf('rail'))
      expect(transitionOf('panel')).toBe(transitionOf('rail'))
      // Never a prop of the element by its own name.
      expect(platform.hostProps('rail')).not.toHaveProperty('layoutTransition')
    })

    it('gives the panel an item shows its content in the same transition', () => {
      renderThemed(
        <Sidebar
          aria-label="Editor"
          data-testid="nav"
          hasPanel
          slotProps={{ panel: { 'data-testid': 'panel' } }}
        >
          <SidebarItem icon="folder" label="Directory" isSelected>
            Files
          </SidebarItem>
        </Sidebar>
      )
      expect(transitionOf('panel')).toBe(transitionOf('nav'))
      expect(transitionOf('panel')?.duration).toBe(
        platform.select<unknown>({ web: undefined, native: 200 })
      )
    })

    it('moves nothing on a phone for a user who asked for less motion, nor for a stacked rail', () => {
      const { rerender } = render(framed({ layout: 'stacked' }))
      expect(transitionOf('rail')?.duration).toBe(
        platform.select<unknown>({ web: undefined, native: 0 })
      )
      platform.reduceMotion(true)
      try {
        rerender(framed({ isOpen: true }))
        expect(transitionOf('rail')?.duration).toBe(
          platform.select<unknown>({ web: undefined, native: 0 })
        )
      } finally {
        platform.reduceMotion(false)
      }
    })
  })

  // Last: the engine, reset for each test, keeps no driver of the tests above.
  it("swaps its rail's width at once with no motion driver, given no layout transition", () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(framed())
    rerender(framed({ isOpen: true }))
    expect(transitionOf('nav')).toBeUndefined()
    expect(transitionOf('rail')).toBeUndefined()
    expect(transitionOf('panel')).toBeUndefined()
    expect(warn.mock.calls.flat().join('\n')).not.toContain('useLayoutTransition')
    warn.mockRestore()
  })
})
