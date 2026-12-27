import { useState } from 'react'
import { act, render } from '@testing-library/react'
import { AccessibilityInfo } from 'react-native'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { configureWithMotion } from '../transition/describeTransition'
import { call, hostProps, painted } from '#root/vitest.react-native'
import { Sidebar, SidebarContext, SidebarItem } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

/** The layout transition the view of a test id is given for the change of its frame. */
const transitionOf = (testId: string) =>
  hostProps(testId).layout as
    | { duration: number; easing: (t: number) => number; delay: number }
    | undefined

/** A Sidebar with a panel given in place, its root, rail and panel named. */
const framed = (props: { isOpen?: boolean; layout?: 'inline' | 'stacked' } = {}) => (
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

describe('Sidebar', () => {
  it('is a named row around a collapsed rail that clips its labels', () => {
    renderThemed(
      <Sidebar
        aria-label="Primary"
        data-testid="nav"
        slotProps={{ rail: { 'data-testid': 'rail' } }}
      >
        <SidebarItem icon="home" label="Home" data-testid="home" />
      </Sidebar>
    )
    expect(hostProps('nav')['aria-label']).toBe('Primary')
    expect(painted('nav')).toMatchObject({ flexDirection: 'row', flexShrink: 0, minHeight: 0 })
    expect(painted('rail')).toMatchObject({
      flexDirection: 'column',
      width: 56,
      overflow: 'hidden',
    })
    // Closed, an item shows its icon alone.
    expect(document.body.textContent).not.toContain('Home')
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
    expect(painted('rail').width).toBe(320)
    expect(painted('nav').flexDirection).toBe('row-reverse')
    expect(document.body.textContent).toContain('Home')
  })

  it('is a stacked rail of one width, its labels always shown', () => {
    renderThemed(
      <Sidebar
        aria-label="Primary"
        layout="stacked"
        slotProps={{ rail: { 'data-testid': 'rail' } }}
      >
        <SidebarItem icon="home" label="Home" />
      </Sidebar>
    )
    expect(painted('rail')).toMatchObject({ width: 88, alignItems: 'center' })
    expect(document.body.textContent).toContain('Home')
  })

  it('draws a panel given in place, with its props', () => {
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
    expect(painted('panel')).toMatchObject({ opacity: 0.5, flexDirection: 'column' })
    expect(hostProps('panel').children).toBe('Tree')
  })

  it('draws the selected item content in the panel, named after it, and hands it on', () => {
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
    expect(hostProps('panel')['aria-label']).toBe('Directory')
    expect(hostProps('panel').children).toBe('Directory content')
    expect(hostProps('Directory')['aria-expanded']).toBe(true)
    expect(hostProps('Terminal')['aria-expanded']).toBe(false)

    act(() => call('Terminal', 'onPress', { isDefaultPrevented: () => false }))
    expect(hostProps('panel')['aria-label']).toBe('Terminal')
    expect(hostProps('panel').children).toBe('Terminal content')

    act(() => call('Terminal', 'onPress', { isDefaultPrevented: () => false }))
    expect(document.querySelector('[data-testid="panel"]')).toBeNull()
  })

  it('keeps the panel of the last item to show when an earlier one stops', () => {
    function Rail({ isFirstSelected }: { isFirstSelected: boolean }) {
      return (
        <Sidebar aria-label="Editor" hasPanel slotProps={{ panel: { 'data-testid': 'panel' } }}>
          <SidebarItem icon="folder" label="Directory" isSelected={isFirstSelected}>
            Files
          </SidebarItem>
          <SidebarItem icon="terminal" label="Terminal" isSelected>
            Console
          </SidebarItem>
        </Sidebar>
      )
    }
    const { rerender } = renderThemed(<Rail isFirstSelected />)
    expect(hostProps('panel')['aria-label']).toBe('Terminal')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <Rail isFirstSelected={false} />
      </ThemeProvider>
    )
    expect(hostProps('panel')['aria-label']).toBe('Terminal')
    expect(hostProps('panel').children).toBe('Console')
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
    expect(painted('nav').opacity).toBe(0.5)
    expect(painted('rail').opacity).toBe(0.25)
  })

  it("takes the props of its Flex, and the panel's width", () => {
    renderThemed(
      <Sidebar
        aria-label="Docs"
        data-testid="nav"
        bg="paper"
        panel="Tree"
        slotProps={{ panel: { 'data-testid': 'panel' } }}
      >
        {null}
      </Sidebar>
    )
    expect(painted('nav').backgroundColor).toBe(darkTheme.background.paper)
    expect(painted('panel').width).toBe(288)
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
    afterEach(() => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(false)
    })

    it('changes the width of its rail at once, the platform animating the frames it moves together', () => {
      const { rerender } = render(framed())
      rerender(framed({ isOpen: true }))
      expect(painted('rail').width).toBe(224)
      expect(painted('rail').transition).toBeUndefined()
      // The root, the rail and the panel over one time, so the rail never draws outside the root.
      expect(transitionOf('rail')).toMatchObject({
        duration: 200,
        easing: expect.any(Function),
        delay: 0,
      })
      expect(transitionOf('nav')).toBe(transitionOf('rail'))
      expect(transitionOf('panel')).toBe(transitionOf('rail'))
      // Never a prop of the view by its own name.
      expect(hostProps('rail').layoutTransition).toBeUndefined()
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
      expect(transitionOf('panel')?.duration).toBe(200)
    })

    it('moves nothing for a user who asked for less motion, nor for a stacked rail', async () => {
      const { unmount } = render(framed({ layout: 'stacked' }))
      expect(transitionOf('rail')?.duration).toBe(0)
      unmount()
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true)
      const { rerender } = render(framed())
      await act(async () => {})
      rerender(framed({ isOpen: true }))
      expect(transitionOf('rail')?.duration).toBe(0)
    })
  })

  // Last: the engine, reset for each test, keeps no driver of the tests above.
  it('changes the width of its rail at once with no motion driver, given no layout transition', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(framed())
    rerender(framed({ isOpen: true }))
    expect(painted('rail').width).toBe(224)
    expect(transitionOf('nav')).toBeUndefined()
    expect(transitionOf('rail')).toBeUndefined()
    expect(transitionOf('panel')).toBeUndefined()
    expect(warn.mock.calls.flat().join('\n')).not.toContain('useLayoutTransition')
    warn.mockRestore()
  })
})
