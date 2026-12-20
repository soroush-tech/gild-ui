import { describe, it, expect, vi, afterEach } from 'vitest'
import { createRef } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderWithTheme } from '../../utils/test/renderWithTheme'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { type TabsVariants } from '@gild-ui/core/theme'
import { Tabs, type TabsActions, type TabsProps } from './Tabs'
import { Tab } from '../Tab'
import { themeWith } from '../../utils/test/themeWith'
import { getStyleRulesFor } from '../../utils/test/getStyleRulesFor'

const renderViews = (props: Partial<TabsProps> = {}) =>
  renderWithTheme(
    <Tabs aria-label="Views" {...props}>
      <Tab value="canvas" label="Canvas" />
      <Tab value="system" label="Design system" />
      <Tab value="common" label="Common components" disabled />
      <Tab value="tokens" label="Tokens" />
    </Tabs>
  )

const tab = (name: string) => screen.getByRole('tab', { name })

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Tabs', () => {
  it('renders a named tablist of tabs, none selected by default', () => {
    renderViews()
    const list = screen.getByRole('tablist', { name: 'Views' })
    expect(list).toHaveAttribute('aria-orientation', 'horizontal')
    expect(screen.getAllByRole('tab')).toHaveLength(4)
    expect(tab('Canvas')).toHaveAttribute('aria-selected', 'false')
    expect(tab('Canvas').tagName).toBe('BUTTON')
    expect(tab('Canvas')).toHaveAttribute('type', 'button')
  })

  it('puts only the selected tab, or the first enabled one, in the tab order', () => {
    const { unmount } = renderViews()
    expect(tab('Canvas')).toHaveAttribute('tabindex', '0')
    expect(tab('Design system')).toHaveAttribute('tabindex', '-1')
    unmount()
    renderViews({ defaultValue: 'tokens' })
    expect(tab('Tokens')).toHaveAttribute('tabindex', '0')
    expect(tab('Canvas')).toHaveAttribute('tabindex', '-1')
  })

  it('has no tab in the tab order when every tab is disabled', () => {
    renderWithTheme(
      <Tabs>
        <Tab label="Off" disabled />
      </Tabs>
    )
    expect(tab('Off')).toHaveAttribute('tabindex', '-1')
  })

  it('selects a tab on a click, uncontrolled', () => {
    const onChange = vi.fn()
    renderViews({ onChange })
    fireEvent.click(tab('Design system'))
    expect(tab('Design system')).toHaveAttribute('aria-selected', 'true')
    expect(onChange).toHaveBeenCalledWith('system')
  })

  it('in controlled mode, reports a click and leaves the value to its owner', () => {
    const onChange = vi.fn()
    renderViews({ value: 'canvas', onChange })
    fireEvent.click(tab('Design system'))
    expect(onChange).toHaveBeenCalledWith('system')
    expect(tab('Canvas')).toHaveAttribute('aria-selected', 'true')
  })

  it('does not select a disabled tab', () => {
    const onChange = vi.fn()
    renderViews({ onChange })
    expect(tab('Common components')).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(tab('Common components'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it("keeps a tab's own onClick", () => {
    const onClick = vi.fn()
    renderWithTheme(
      <Tabs>
        <Tab label="One" onClick={onClick} />
      </Tabs>
    )
    fireEvent.click(tab('One'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('gives a tab without a value its position', () => {
    const onChange = vi.fn()
    renderWithTheme(
      <Tabs onChange={onChange}>
        {'text'}
        <Tab label="Zero" />
        {null}
        <Tab label="One" />
      </Tabs>
    )
    fireEvent.click(tab('One'))
    expect(onChange).toHaveBeenCalledWith(2)
  })

  it('moves focus with the arrow keys, skipping disabled tabs and coming round', () => {
    renderViews()
    tab('Design system').focus()
    expect(fireEvent.keyDown(tab('Design system'), { key: 'ArrowRight' })).toBe(false)
    expect(tab('Tokens')).toHaveFocus()
    fireEvent.keyDown(tab('Tokens'), { key: 'ArrowRight' })
    expect(tab('Canvas')).toHaveFocus()
    fireEvent.keyDown(tab('Canvas'), { key: 'ArrowLeft' })
    expect(tab('Tokens')).toHaveFocus()
    fireEvent.keyDown(tab('Tokens'), { key: 'Home' })
    expect(tab('Canvas')).toHaveFocus()
    fireEvent.keyDown(tab('Canvas'), { key: 'End' })
    expect(tab('Tokens')).toHaveFocus()
  })

  it('moves focus without selecting, unless shouldSelectOnFocus', () => {
    const onChange = vi.fn()
    const { unmount } = renderViews({ onChange })
    tab('Canvas').focus()
    fireEvent.keyDown(tab('Canvas'), { key: 'ArrowRight' })
    expect(onChange).not.toHaveBeenCalled()
    unmount()

    renderViews({ onChange, shouldSelectOnFocus: true })
    act(() => {
      tab('Canvas').focus()
    })
    expect(onChange).toHaveBeenCalledWith('canvas')
    fireEvent.keyDown(tab('Canvas'), { key: 'ArrowRight' })
    expect(tab('Design system')).toHaveAttribute('aria-selected', 'true')
  })

  it('does not select on focus a tab that is already selected or disabled', () => {
    const onChange = vi.fn()
    renderViews({ onChange, shouldSelectOnFocus: true, defaultValue: 'canvas' })
    act(() => {
      tab('Canvas').focus()
      tab('Common components').focus()
    })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('ignores other keys', () => {
    renderViews()
    tab('Canvas').focus()
    expect(fireEvent.keyDown(tab('Canvas'), { key: 'ArrowDown' })).toBe(true)
    expect(tab('Canvas')).toHaveFocus()
  })

  it('swaps Left and Right right to left', () => {
    renderWithTheme(
      <div dir="rtl">
        <Tabs>
          <Tab label="One" />
          <Tab label="Two" />
          <Tab label="Three" />
        </Tabs>
      </div>
    )
    tab('One').focus()
    fireEvent.keyDown(tab('One'), { key: 'ArrowLeft' })
    expect(tab('Two')).toHaveFocus()
    fireEvent.keyDown(tab('Two'), { key: 'ArrowRight' })
    expect(tab('One')).toHaveFocus()
  })

  it('uses Up and Down when vertical', () => {
    renderViews({ orientation: 'vertical' })
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
    tab('Canvas').focus()
    fireEvent.keyDown(tab('Canvas'), { key: 'ArrowDown' })
    expect(tab('Design system')).toHaveFocus()
    fireEvent.keyDown(tab('Design system'), { key: 'ArrowUp' })
    expect(tab('Canvas')).toHaveFocus()
    expect(fireEvent.keyDown(tab('Canvas'), { key: 'ArrowRight' })).toBe(true)
  })

  it('is a navigation of buttons or links with as="nav", the current one aria-current', () => {
    renderWithTheme(
      <Tabs as="nav" aria-label="Panel" defaultValue="layers">
        <Tab value="layers" label="Layers" />
        <Tab value="assets" label="Assets" href="#assets" />
      </Tabs>
    )
    const nav = screen.getByRole('navigation', { name: 'Panel' })
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    const layers = screen.getByRole('button', { name: 'Layers' })
    expect(layers).toHaveAttribute('aria-current', 'page')
    expect(layers).not.toHaveAttribute('tabindex')
    const assets = screen.getByRole('link', { name: 'Assets' })
    expect(assets).not.toHaveAttribute('aria-current')
    expect(assets).not.toHaveAttribute('type')
    expect(nav).toContainElement(assets)
    expect(fireEvent.keyDown(layers, { key: 'ArrowRight' })).toBe(true)
  })

  it('prevents a disabled link from navigating', () => {
    renderWithTheme(
      <Tabs as="nav">
        <Tab label="Off" href="#off" disabled />
      </Tabs>
    )
    expect(fireEvent.click(screen.getByRole('link', { name: 'Off' }))).toBe(false)
  })

  it('renders a tab as another element with as', () => {
    renderWithTheme(
      <Tabs>
        <Tab label="Custom" as="span" />
      </Tabs>
    )
    expect(tab('Custom').tagName).toBe('SPAN')
    expect(tab('Custom')).not.toHaveAttribute('type')
  })

  it('puts content of its own before and after the tabs, out of the tablist', () => {
    renderViews({
      startContent: <button type="button">Tools</button>,
      endContent: <button type="button">Add</button>,
    })
    const list = screen.getByRole('tablist')
    expect(list).not.toContainElement(screen.getByRole('button', { name: 'Tools' }))
    expect(list.previousElementSibling).toContainElement(
      screen.getByRole('button', { name: 'Tools' })
    )
    expect(list.nextElementSibling).toContainElement(screen.getByRole('button', { name: 'Add' }))
  })

  it('turns its own content, the outline and the corners of the selected tab to a column when vertical', () => {
    // jsdom computes no logical sides, inset shadows or per-corner radii: the rules hold them (the
    // browser tier reads them as computed).
    renderViews({
      variant: 'enclosed',
      orientation: 'vertical',
      defaultValue: 'canvas',
      startContent: <span>Find</span>,
      endContent: <span>Add</span>,
    })
    const declared = (element: Element, property: string) =>
      getStyleRulesFor(element).map((rule) => rule.style.getPropertyValue(property))
    const list = screen.getByRole('tablist')
    // A token of the theme is its variable in a rule.
    expect(declared(list.previousElementSibling!, 'padding-block-end')).toContain(
      'var(--gild-space-2)'
    )
    expect(declared(list.nextElementSibling!, 'padding-block-start')).toContain(
      'var(--gild-space-2)'
    )
    const selected = tab('Canvas').parentElement!
    expect(declared(selected, 'border-start-start-radius').some(Boolean)).toBe(true)
    expect(declared(selected, 'border-end-start-radius').some(Boolean)).toBe(true)
  })

  it('points a tab at no panel without a TabContext - there is none to point at', () => {
    renderWithTheme(
      <Tabs aria-label="Views">
        <Tab label="Canvas" />
      </Tabs>
    )
    expect(tab('Canvas')).not.toHaveAttribute('aria-controls')
  })

  it('wraps a label onto two lines with isWrapped', () => {
    renderWithTheme(
      <Tabs>
        <Tab label="One" />
        <Tab label="Two" isWrapped />
      </Tabs>
    )
    expect(tab('One')).toHaveStyle({ whiteSpace: 'nowrap' })
    expect(tab('Two')).toHaveStyle({ whiteSpace: 'normal' })
  })

  it('shares the width with fullWidth and centers with isCentered', () => {
    const { unmount } = renderViews({ fullWidth: true })
    expect(tab('Canvas').parentElement).toHaveStyle({ flexGrow: '1' })
    unmount()
    renderViews({ isCentered: true })
    expect(screen.getByRole('tablist')).toHaveStyle({ justifyContent: 'center' })
  })

  it('colors the selected tab with the accent in the underline look', () => {
    renderViews({ defaultValue: 'canvas', color: 'error', textColor: 'secondary' })
    expect(tab('Canvas')).toHaveStyle({ color: darkTheme.palette.error.main })
    expect(tab('Design system')).toHaveStyle({ color: darkTheme.text.secondary })
    expect(tab('Common components')).toHaveStyle({ color: darkTheme.text.disabled })
  })

  it('fills the selected tab with selectedBg, and the strip with bg', () => {
    const { unmount } = renderViews({ defaultValue: 'canvas', selectedBg: 'default', bg: 'paper' })
    expect(tab('Canvas').parentElement).toHaveStyle({
      backgroundColor: darkTheme.background.default,
    })
    expect(screen.getByRole('tablist').parentElement).toHaveStyle({
      backgroundColor: darkTheme.background.paper,
    })
    unmount()
    // The enclosed look with no divider to outline its tab fills it instead - paper by default.
    renderViews({ defaultValue: 'canvas', variant: 'enclosed', hasDivider: false })
    expect(tab('Canvas').parentElement).toHaveStyle({ backgroundColor: darkTheme.background.paper })
  })

  it('takes selectedBg from the theme', () => {
    const theme = themeWith({ Tabs: { defaultProps: { selectedBg: 'default' } } })
    render(
      <ThemeProvider theme={theme}>
        <Tabs aria-label="Views" defaultValue="a">
          <Tab value="a" label="A" />
        </Tabs>
      </ThemeProvider>
    )
    expect(tab('A').parentElement).toHaveStyle({ backgroundColor: darkTheme.background.default })
  })

  it('boxes the selected tab on a raised ground in the boxed look, with no indicator', () => {
    renderViews({ defaultValue: 'canvas', variant: 'boxed' })
    expect(tab('Canvas').parentElement).toHaveStyle({ backgroundColor: darkTheme.background.paper })
    expect(tab('Design system').parentElement).not.toHaveStyle({
      backgroundColor: darkTheme.background.paper,
    })
    expect(screen.getByRole('tablist').querySelector('[aria-hidden]')).toBeNull()
  })

  it('rounds the container and tints the selected tab in the tonal look, with no indicator', () => {
    renderViews({ defaultValue: 'canvas', variant: 'tonal' })
    expect(screen.getByRole('tablist').parentElement).toHaveStyle({
      borderRadius: '999px',
      backgroundColor: darkTheme.background.secondary,
    })
    expect(tab('Canvas').parentElement).toHaveStyle({ borderRadius: '999px' })
    expect(getComputedStyle(tab('Canvas').parentElement!).backgroundColor).not.toBe(
      getComputedStyle(tab('Tokens').parentElement!).backgroundColor
    )
    expect(screen.getByRole('tablist').querySelector('[aria-hidden]')).toBeNull()
  })

  it('leaves the tonal tab to a ground of its own when one is given', () => {
    renderViews({ defaultValue: 'canvas', variant: 'tonal', selectedBg: 'paper' })
    expect(tab('Canvas').parentElement).toHaveStyle({ backgroundColor: darkTheme.background.paper })
  })

  // The enclosed look and the divider are drawn with inset shadows, which jsdom doesn't model:
  // their shapes are held in Tabs.browser.test.tsx. Here, each arrangement renders its tabs.
  it('renders the enclosed look, with or without a divider, centred or shared', () => {
    for (const props of [
      { variant: 'enclosed' as const },
      { variant: 'enclosed' as const, hasDivider: false },
      { variant: 'enclosed' as const, isCentered: true },
      { variant: 'enclosed' as const, fullWidth: true },
    ]) {
      const { unmount } = renderViews({ defaultValue: 'canvas', ...props })
      expect(screen.getAllByRole('tab')).toHaveLength(4)
      expect(screen.getByRole('tablist').querySelector('[aria-hidden]')).toBeNull()
      unmount()
    }
  })

  it('takes its variant, color and size from the theme defaults', () => {
    const theme = themeWith({
      Tabs: { defaultProps: { variant: 'boxed', color: 'error', size: 'sm' } },
    })
    render(
      <ThemeProvider theme={theme}>
        <Tabs defaultValue={0}>
          <Tab label="One" />
        </Tabs>
      </ThemeProvider>
    )
    expect(tab('One').parentElement).toHaveStyle({ backgroundColor: darkTheme.background.paper })
    expect(tab('One')).toHaveStyle({ paddingTop: darkTheme.space[darkTheme.sizes.sm.paddingTop] })
  })

  describe('indicator', () => {
    const measure = (
      offsets: Partial<Record<'offsetLeft' | 'offsetTop' | 'offsetWidth' | 'offsetHeight', number>>
    ) => {
      for (const [key, value] of Object.entries(offsets)) {
        vi.spyOn(HTMLElement.prototype, key as 'offsetLeft', 'get').mockReturnValue(value)
      }
    }
    const indicator = () => screen.getByRole('tablist').querySelector<HTMLElement>('[aria-hidden]')!

    // The stretch of the list the indicator covers, from its computed transform: its box is one pixel
    // long at the start edge, scaled about its middle and shifted (the other way, right to left).
    const stretch = (isRtl = false) => {
      const [, axis, shift, scale] = /^translate([XY])\((-?[\d.]+)px\) scale[XY]\(([\d.]+)\)$/.exec(
        getComputedStyle(indicator()).transform
      )!
      const along = Number(shift) * (isRtl && axis === 'X' ? -1 : 1)
      return { start: along - (Number(scale) - 1) / 2, length: Number(scale) }
    }

    it('sits under the selected tab, and hides with none selected', () => {
      measure({ offsetLeft: 40, offsetWidth: 90 })
      const { unmount } = renderViews({ defaultValue: 'system' })
      expect(indicator()).toHaveStyle({
        display: 'block',
        transform: 'translateX(84.5px) scaleX(90)',
      })
      // Where inset-inline-start: 40px and width: 90px put it.
      expect(stretch()).toEqual({ start: 40, length: 90 })
      unmount()
      renderViews()
      expect(indicator()).toHaveStyle({ display: 'none' })
    })

    it('counts from the right edge of the list in a right-to-left page', () => {
      measure({ offsetLeft: 40, offsetWidth: 90 })
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300)
      document.documentElement.dir = 'rtl'
      try {
        renderViews({ defaultValue: 'system' })
        // Where inset-inline-start: 170px and width: 90px put it, from the right edge.
        expect(stretch(true)).toEqual({ start: 170, length: 90 })
      } finally {
        document.documentElement.removeAttribute('dir')
      }
    })

    it('sits beside the selected tab when vertical', () => {
      measure({ offsetTop: 30, offsetHeight: 24 })
      renderViews({ defaultValue: 'system', orientation: 'vertical' })
      expect(indicator()).toHaveStyle({ transform: 'translateY(41.5px) scaleY(24)' })
      // Where top: 30px and height: 24px put it.
      expect(stretch()).toEqual({ start: 30, length: 24 })
    })

    it('moves along the axis of the orientation, its box keeping the thickness across it', () => {
      measure({ offsetLeft: 40, offsetWidth: 90, offsetTop: 30, offsetHeight: 24 })
      const views = (orientation: TabsProps['orientation']) => (
        <Tabs aria-label="Views" defaultValue="system" orientation={orientation}>
          <Tab value="canvas" label="Canvas" />
          <Tab value="system" label="Design system" />
        </Tabs>
      )
      const { rerender } = renderWithTheme(views('horizontal'))
      rerender(views('vertical'))
      expect(stretch()).toEqual({ start: 30, length: 24 })
      expect(indicator()).toHaveStyle({ height: '1px', width: darkTheme.borderWidths.base })
      rerender(views('horizontal'))
      expect(stretch()).toEqual({ start: 40, length: 90 })
      expect(indicator()).toHaveStyle({ width: '1px', height: darkTheme.borderWidths.base })
    })

    it('moves by a transform alone, through two live values and no new rule', () => {
      measure({ offsetLeft: 10, offsetWidth: 50 })
      const action = createRef<TabsActions>()
      renderViews({ defaultValue: 'canvas', action })
      const [rule] = getStyleRulesFor(indicator()).filter((each) => each.style.transition)
      expect(rule.style.transition).toMatch(/^transform 150ms/)
      const className = indicator().className
      const rules = getStyleRulesFor(indicator()).length
      for (let step = 1; step <= 20; step += 1) {
        measure({ offsetLeft: 10 + step * 7, offsetWidth: 50 + step })
        act(() => {
          action.current!.updateIndicator()
        })
      }
      expect(stretch()).toEqual({ start: 150, length: 70 })
      expect(indicator().className).toBe(className)
      expect(getStyleRulesFor(indicator())).toHaveLength(rules)
      // Only the two numbers of its move are written on the element, and its display.
      expect([...indicator().style].filter((name) => name.startsWith('--'))).toEqual([
        expect.stringMatching(/^--gild-value-/),
        expect.stringMatching(/^--gild-value-/),
      ])
      expect([...indicator().style].filter((name) => !name.startsWith('--'))).toEqual(['display'])
    })

    it('re-measures through action.updateIndicator', () => {
      const action = createRef<TabsActions>()
      measure({ offsetLeft: 10, offsetWidth: 50 })
      renderViews({ defaultValue: 'canvas', action })
      measure({ offsetLeft: 12, offsetWidth: 60 })
      act(() => {
        action.current!.updateIndicator()
      })
      expect(stretch()).toEqual({ start: 12, length: 60 })
    })
  })

  it('puts id and data-testid on the tablist, className and space props on the root', () => {
    renderViews({ id: 'views', className: 'c', 'data-testid': 'tabs', p: 1 })
    const list = screen.getByTestId('tabs')
    expect(list).toHaveAttribute('role', 'tablist')
    expect(list).toHaveAttribute('id', 'views')
    const root = list.parentElement!
    expect(root).toHaveClass('c')
    expect(root).toHaveStyle({ padding: darkTheme.space[1] })
  })

  it("forwards a tab's className, data-testid and title", () => {
    renderWithTheme(
      <Tabs aria-labelledby="heading">
        <Tab label="One" className="t" data-testid="one" title="The first" />
      </Tabs>
    )
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-labelledby', 'heading')
    expect(screen.getByTestId('one')).toHaveAttribute('title', 'The first')
    expect(screen.getByTestId('one').parentElement).toHaveClass('t')
  })

  it('throws for a Tab outside Tabs', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderWithTheme(<Tab label="Lost" />)).toThrow('A Tab must be inside Tabs.')
  })
})

describe('theme.components.Tabs', () => {
  const withComponents = (components: Parameters<typeof themeWith>[0]) => themeWith(components)
  const indicator = () => screen.getByRole('tablist').querySelector('[aria-hidden]')

  it('applies a theme-contributed variant to a look of its own', () => {
    const theme = withComponents({
      Tabs: {
        variants: [
          {
            props: { variant: 'pill' as keyof TabsVariants },
            style: ({ theme: styled }) => ({
              borderStyle: 'dashed',
              borderColor: styled.border.primary,
            }),
          },
        ],
      },
    })
    render(
      <ThemeProvider theme={theme}>
        <Tabs aria-label="Views" variant={'pill' as keyof TabsVariants} data-testid="tabs">
          <Tab label="One" />
        </Tabs>
      </ThemeProvider>
    )
    expect(screen.getByTestId('tabs').parentElement).toHaveStyle({
      borderStyle: 'dashed',
      borderColor: darkTheme.border.primary,
    })
  })

  it('an explicit prop beats defaultProps', () => {
    render(
      <ThemeProvider theme={withComponents({ Tabs: { defaultProps: { variant: 'boxed' } } })}>
        <Tabs aria-label="Views" variant="underline" defaultValue={0}>
          <Tab label="One" />
        </Tabs>
      </ThemeProvider>
    )
    expect(indicator()).not.toBeNull()
  })

  it('defaultProps beat theme.defaults', () => {
    const theme = themeWith(
      { Tabs: { defaultProps: { color: 'error' } } },
      { defaults: { color: 'success' } }
    )
    render(
      <ThemeProvider theme={theme}>
        <Tabs aria-label="Views" defaultValue={0}>
          <Tab label="One" />
        </Tabs>
      </ThemeProvider>
    )
    expect(indicator()).toHaveStyle({ backgroundColor: darkTheme.palette.error.main })
  })

  it('per-instance space props beat styleOverrides', () => {
    render(
      <ThemeProvider
        theme={withComponents({ Tabs: { styleOverrides: { root: { margin: '0px' } } } })}
      >
        <Tabs aria-label="Views" m={2} data-testid="tabs">
          <Tab label="One" />
        </Tabs>
      </ThemeProvider>
    )
    expect(screen.getByTestId('tabs').parentElement).toHaveStyle({ margin: darkTheme.space[2] })
  })
})
