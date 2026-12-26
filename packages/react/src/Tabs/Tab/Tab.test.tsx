import { describe, it, expect, vi } from 'vitest'
import { act, fireEvent, screen } from '@testing-library/react'
import { renderWithTheme } from '#src/utils/test/renderWithTheme'
import { Tabs, type TabsProps } from '../Tabs'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { ThemeProvider } from '#src/theme/ThemeProvider'
import type { ReactNode } from 'react'
import { Tab } from './Tab'
import { toRgb } from '#src/utils/test/toRgb'
import { themeWith } from '#src/utils/test/themeWith'

const renderEditor = (props: Partial<TabsProps> = {}) =>
  renderWithTheme(
    <Tabs aria-label="Views" defaultValue="button" {...props}>
      <Tab value="canvas" label="Canvas" />
      <Tab value="button" label="Button" closeLabel="Close Button" />
      <Tab value="card" label="Card" closeLabel="Close Card" />
    </Tabs>
  )

const tab = (name: string) => screen.getByRole('tab', { name })
// A close button is the pointer's, hidden from assistive technology: found beside its tab, by the
// label it is closeLabel of ('Close Button' is the one of the tab 'Button').
const close = (name: string) =>
  tab(name.replace(/^Close /, '')).parentElement!.querySelector<HTMLButtonElement>(
    '[data-tab-close]'
  )!

describe('hints', () => {
  it('shows the close label as a tooltip, and a title given to the Tab on the tab alone', () => {
    vi.useFakeTimers()
    renderWithTheme(
      <Tabs aria-label="Files">
        <Tab value="a" label="Alpha" title="About Alpha" closeLabel="Close Alpha" />
      </Tabs>
    )
    expect(document.querySelectorAll('[title]')).toHaveLength(1)
    expect(tab('Alpha')).toHaveAttribute('title', 'About Alpha')
    fireEvent.mouseEnter(close('Close Alpha'))
    act(() => vi.advanceTimersByTime(100))
    expect(screen.getByRole('tooltip')).toHaveTextContent('Close Alpha')
    vi.useRealTimers()
  })
})

describe('icons', () => {
  /** The order of a tab's icon, by its test id, and its label's text, inside the tab. */
  const order = (name: string) =>
    [...tab(name).childNodes].map((node) =>
      node.nodeType === Node.TEXT_NODE
        ? node.textContent
        : (node as HTMLElement).querySelector('svg')?.getAttribute('data-testid')
    )
  const icon = (id: string) => <svg data-testid={id} />

  it('places `icon` where `iconPosition` says, above the label by default', () => {
    renderWithTheme(
      <Tabs aria-label="Icons" defaultValue="top">
        <Tab value="top" label="Top" icon={icon('a')} />
        <Tab value="start" label="Start" icon={icon('b')} iconPosition="start" />
        <Tab value="end" label="End" icon={icon('c')} iconPosition="end" />
        <Tab value="bottom" label="Bottom" icon={icon('d')} iconPosition="bottom" />
      </Tabs>
    )
    expect(order('Top')).toEqual(['a', 'Top'])
    expect(order('Start')).toEqual(['b', 'Start'])
    expect(order('End')).toEqual(['End', 'c'])
    expect(order('Bottom')).toEqual(['Bottom', 'd'])
    // Beside the label, the icon shares its line; above or below, it takes a line of its own.
    expect(tab('Start')).toHaveStyle({ gridAutoFlow: 'column' })
    expect(tab('Top')).toHaveStyle({ gridAutoFlow: 'row' })
    expect(screen.getByTestId('a').parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('sizes nothing - the icon keeps the size it was given', () => {
    renderWithTheme(
      <Tabs aria-label="Icons" size="sm">
        <Tab label="Files" icon={<svg data-testid="i" width="40" height="40" />} />
      </Tabs>
    )
    expect(screen.getByTestId('i')).toHaveAttribute('width', '40')
  })

  it('puts every label on the row line - the foot of the tab, or its head with the icon below', () => {
    renderWithTheme(
      <Tabs aria-label="Icons">
        <Tab label="Plain" />
        <Tab label="Top" icon={icon('a')} />
        <Tab label="Bottom" icon={icon('b')} iconPosition="bottom" />
      </Tabs>
    )
    expect(tab('Plain')).toHaveStyle({ display: 'grid', alignContent: 'end' })
    expect(tab('Top')).toHaveStyle({ alignContent: 'end' })
    expect(tab('Bottom')).toHaveStyle({ alignContent: 'start' })
  })
})

describe('closable tabs', () => {
  it('gives a closable tab a close button of its own, outside the tab, out of the tab order', () => {
    renderEditor()
    const button = close('Close Button')
    expect(tab('Button')).not.toContainElement(button)
    expect(button).toHaveAttribute('tabindex', '-1')
    // Its label is a tooltip's, never a native title.
    expect(button).not.toHaveAttribute('title')
    expect(screen.queryByRole('button', { name: /Close Canvas/, hidden: true })).toBeNull()
  })

  it("keeps the close button the pointer's, the tab announcing Delete - a tablist owns tabs alone", () => {
    renderEditor()
    expect(close('Close Button')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('button', { name: 'Close Button' })).toBeNull()
    expect(tab('Button')).toHaveAttribute('aria-keyshortcuts', 'Delete')
    expect(tab('Canvas')).not.toHaveAttribute('aria-keyshortcuts')
  })

  it("keeps the close button the pointer's with shouldAnnounceClose: Close joins the tab's menu", () => {
    const onTabClose = vi.fn()
    renderEditor({ shouldAnnounceClose: true, onTabClose })
    expect(close('Close Button')).toHaveAttribute('aria-hidden', 'true')
    expect(close('Close Button')).toHaveAttribute('tabindex', '-1')
    expect(screen.queryByRole('button')).toBeNull()
    // A closable tab opens a menu of its own, holding its Close row; no button of the pointer's opens it.
    expect(tab('Button')).toHaveAttribute('aria-haspopup', 'menu')
    expect(tab('Button')).toHaveAttribute('aria-keyshortcuts', 'Delete Shift+F10')
    expect(tab('Button').parentElement!.querySelector('[data-tab-menu]')).toBeNull()
    expect(tab('Canvas')).not.toHaveAttribute('aria-haspopup')
    tab('Button').focus()
    fireEvent.keyDown(tab('Button'), { key: 'F10', shiftKey: true })
    const rows = screen.getAllByRole('menuitem')
    expect(rows.map((row) => row.textContent)).toEqual(['Close Button'])
    fireEvent.click(rows[0]!)
    expect(onTabClose).toHaveBeenCalledWith('button')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('shows the close button on the selected tab, keeping its room on the others', () => {
    renderEditor()
    expect(close('Close Button')).toHaveStyle({ visibility: 'visible' })
    expect(close('Close Card')).toHaveStyle({ visibility: 'hidden' })
  })

  it('closes from the close button, without selecting', () => {
    const onTabClose = vi.fn()
    const onChange = vi.fn()
    renderEditor({ onTabClose, onChange })
    fireEvent.click(close('Close Card'))
    expect(onTabClose).toHaveBeenCalledWith('card')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('closes on a middle click, which starts no autoscroll', () => {
    const onTabClose = vi.fn()
    renderEditor({ onTabClose })
    expect(fireEvent.mouseDown(tab('Card'), { button: 1 })).toBe(false)
    fireEvent(tab('Card'), new MouseEvent('auxclick', { bubbles: true, button: 1 }))
    expect(onTabClose).toHaveBeenCalledWith('card')
  })

  it('closes the focused tab with Delete', () => {
    const onTabClose = vi.fn()
    renderEditor({ onTabClose })
    expect(fireEvent.keyDown(tab('Button'), { key: 'Delete' })).toBe(false)
    expect(onTabClose).toHaveBeenCalledWith('button')
  })

  it('never closes a tab without a closeLabel', () => {
    const onTabClose = vi.fn()
    renderEditor({ onTabClose })
    fireEvent.mouseDown(tab('Canvas'), { button: 1 })
    fireEvent(tab('Canvas'), new MouseEvent('auxclick', { bubbles: true, button: 1 }))
    expect(fireEvent.keyDown(tab('Canvas'), { key: 'Delete' })).toBe(true)
    expect(onTabClose).not.toHaveBeenCalled()
  })

  it('ignores other buttons and keys on a closable tab', () => {
    const onTabClose = vi.fn()
    renderEditor({ onTabClose })
    expect(fireEvent.mouseDown(tab('Card'), { button: 0 })).toBe(true)
    fireEvent(tab('Card'), new MouseEvent('auxclick', { bubbles: true, button: 2 }))
    fireEvent.keyDown(tab('Card'), { key: 'Backspace' })
    expect(onTabClose).not.toHaveBeenCalled()
  })

  it('closes nothing, quietly, without onTabClose', () => {
    renderEditor()
    expect(() => fireEvent.click(close('Close Card'))).not.toThrow()
  })
})

describe("a tab's menu", () => {
  const rename = vi.fn()
  const renderMenu = (props: Partial<TabsProps> = {}) =>
    renderWithTheme(
      <Tabs aria-label="Themes" defaultValue="light" {...props}>
        <Tab
          value="light"
          label="Light"
          closeLabel="Close Light"
          contextMenuItems={[
            { value: 'rename', label: 'Rename', onClick: rename },
            { type: 'divider' },
            { value: 'delete', label: 'Delete' },
          ]}
          contextMenuLabel="Light actions"
        />
        <Tab value="dark" label="Dark" />
      </Tabs>
    )
  // The menu's button is the pointer's, hidden from assistive technology: found beside its tab.
  const menuButton = (name: string) =>
    tab(name).parentElement!.querySelector<HTMLButtonElement>('[data-tab-menu]')!
  const menu = () => screen.getByRole('menu', { name: 'Light actions' })
  const list = () => screen.getByRole('tablist')

  it("gives the tab a button of its own beside it, the pointer's - hidden from assistive technology and out of the tab order", () => {
    renderMenu()
    const button = menuButton('Light')
    expect(tab('Light')).not.toContainElement(button)
    expect(button).toHaveAttribute('aria-hidden', 'true')
    expect(button).toHaveAttribute('tabindex', '-1')
    expect(button).not.toHaveAttribute('title')
    // After the tab, before its close button.
    expect(button.previousElementSibling).toBe(tab('Light'))
    expect(button.nextElementSibling).toBe(close('Close Light'))
    expect(menuButton('Dark')).toBeNull()
    expect(button).toHaveStyle({ visibility: 'visible' })
  })

  it('tells assistive technology the focused tab opens a menu, by Shift+F10 beside Delete', () => {
    renderMenu()
    expect(tab('Light')).toHaveAttribute('aria-haspopup', 'menu')
    expect(tab('Light')).toHaveAttribute('aria-keyshortcuts', 'Delete Shift+F10')
    expect(tab('Dark')).not.toHaveAttribute('aria-haspopup')
    expect(tab('Dark')).not.toHaveAttribute('aria-keyshortcuts')
  })

  it('keeps the tablist to its tabs: nothing else in it is interactive to assistive technology', () => {
    renderMenu()
    fireEvent.click(menuButton('Light'))
    const controls = list().querySelectorAll('button, a, input, [tabindex], [role="menu"]')
    const announced = [...controls].filter(
      (element) =>
        element.getAttribute('role') !== 'tab' && !element.closest('[aria-hidden="true"]')
    )
    expect(announced).toEqual([])
    // The menu is the row's, after the list.
    expect(list()).not.toContainElement(menu())
  })

  it('opens from its button, the focus going into the menu and back to the tab as it closes', () => {
    renderMenu()
    fireEvent.click(menuButton('Light'))
    expect(menu()).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus()
    fireEvent.keyDown(menu(), { key: 'Escape' })
    expect(screen.queryByRole('menu')).toBeNull()
    expect(tab('Light')).toHaveFocus()
  })

  it.each([
    ['Shift+F10', { key: 'F10', shiftKey: true }],
    ['the context-menu key', { key: 'ContextMenu' }],
  ])('opens from the focused tab with %s, at its bottom start corner', (_, key) => {
    renderMenu()
    tab('Light').focus()
    expect(fireEvent.keyDown(tab('Light'), key)).toBe(false)
    expect(menu()).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus()
  })

  it("opens on a right click at the pointer, the browser's own menu held back", () => {
    renderMenu()
    expect(fireEvent.contextMenu(tab('Light'), { clientX: 40, clientY: 30 })).toBe(false)
    expect(menu()).toBeInTheDocument()
    expect(fireEvent.contextMenu(tab('Dark'))).toBe(true)
  })

  it('calls a chosen row, closes and gives the focus back to the tab', () => {
    rename.mockClear()
    renderMenu()
    fireEvent.click(menuButton('Light'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Rename' }))
    expect(rename).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).toBeNull()
    expect(tab('Light')).toHaveFocus()
  })

  it('ends the menu with a Close row, after a divider, with shouldAnnounceClose', () => {
    const onTabClose = vi.fn()
    renderMenu({ shouldAnnounceClose: true, onTabClose })
    fireEvent.click(menuButton('Light'))
    expect(screen.getAllByRole('menuitem').map((row) => row.textContent)).toEqual([
      'Rename',
      'Delete',
      'Close Light',
    ])
    expect(menu().querySelectorAll('[role="separator"]')).toHaveLength(2)
    fireEvent.click(screen.getByRole('menuitem', { name: 'Close Light' }))
    expect(onTabClose).toHaveBeenCalledWith('light')
  })

  it('leaves a tab with no rows without a menu, and other keys to the tab', () => {
    renderWithTheme(
      <Tabs aria-label="Themes" defaultValue="light">
        <Tab value="light" label="Light" contextMenuItems={[]} />
      </Tabs>
    )
    expect(tab('Light').parentElement!.querySelector('[data-tab-menu]')).toBeNull()
    expect(fireEvent.keyDown(tab('Light'), { key: 'F10', shiftKey: true })).toBe(true)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('opens in a navigation too', () => {
    renderWithTheme(
      <Tabs aria-label="Pages" as="nav" defaultValue="home">
        <Tab
          value="home"
          label="Home"
          contextMenuItems={[{ label: 'Pin' }]}
          contextMenuLabel="Home actions"
        />
      </Tabs>
    )
    const home = screen.getByRole('button', { name: 'Home' })
    expect(home).toHaveAttribute('aria-haspopup', 'menu')
    fireEvent.keyDown(home, { key: 'ContextMenu' })
    expect(screen.getByRole('menu', { name: 'Home actions' })).toBeInTheDocument()
  })

  it('shows its label as a tooltip on its button', () => {
    vi.useFakeTimers()
    renderMenu()
    fireEvent.mouseEnter(menuButton('Light'))
    act(() => vi.advanceTimersByTime(100))
    expect(screen.getByRole('tooltip')).toHaveTextContent('Light actions')
    vi.useRealTimers()
  })
})

const withTheme = (theme: Theme) =>
  function ThemedWrapper({ children }: { children: ReactNode }) {
    return <ThemeProvider theme={theme}>{children}</ThemeProvider>
  }

describe('Tab theme defaults', () => {
  it('wraps its label when theme.components.Tab.defaultProps says so', () => {
    const theme = themeWith({ Tab: { defaultProps: { isWrapped: true } } })
    renderWithTheme(
      <Tabs aria-label="Views" defaultValue="canvas">
        <Tab value="canvas" label="Canvas" />
      </Tabs>,
      { wrapper: withTheme(theme) }
    )
    expect(tab('Canvas')).toHaveStyle({ whiteSpace: 'normal' })
  })
})

describe('Tab ground', () => {
  it('takes its own bg while unselected, and the Tabs selectedBg once selected', () => {
    renderWithTheme(
      <Tabs aria-label="Views" defaultValue="a" selectedBg="paper">
        <Tab value="a" label="A" bg="default" />
        <Tab value="b" label="B" bg="default" />
      </Tabs>
    )
    expect(tab('A').parentElement).toHaveStyle({ backgroundColor: darkTheme.background.paper })
    expect(tab('B').parentElement).toHaveStyle({ backgroundColor: darkTheme.background.default })
  })

  it('takes bg and borderRadius from the theme', () => {
    const theme = themeWith({ Tab: { defaultProps: { bg: 'default', borderRadius: 'md' } } })
    renderWithTheme(
      <Tabs aria-label="Views" defaultValue="a">
        <Tab value="a" label="A" />
        <Tab value="b" label="B" />
      </Tabs>,
      { wrapper: withTheme(theme) }
    )
    expect(tab('B').parentElement).toHaveStyle({
      backgroundColor: darkTheme.background.default,
      borderRadius: darkTheme.radii.md,
    })
  })
})

// As a table cell's: a tab takes its row's look, and its own value wins.
describe("a tab's own look", () => {
  const sizes = darkTheme.sizes
  const space = darkTheme.space as Record<string | number, string>

  it("takes color, textColor, size and selectedBg of its own over its row's", () => {
    renderWithTheme(
      <Tabs aria-label="Views" defaultValue="a" color="primary" textColor="primary" size="md">
        <Tab value="a" label="A" color="error" size="sm" selectedBg="default" />
        <Tab value="b" label="B" textColor="secondary" />
        <Tab value="c" label="C" />
      </Tabs>
    )
    expect(tab('A')).toHaveStyle({
      color: darkTheme.palette.error.main,
      paddingLeft: space[sizes.sm.paddingLeft],
    })
    expect(tab('A').parentElement).toHaveStyle({ backgroundColor: darkTheme.background.default })
    expect(tab('B')).toHaveStyle({ color: darkTheme.text.secondary })
    expect(tab('C')).toHaveStyle({
      color: darkTheme.text.primary,
      paddingTop: space[sizes.md.paddingTop],
    })
  })

  it("lets a value set on the row beat the theme's for every tab, and that beat the row's own default", () => {
    const theme = themeWith({ Tab: { defaultProps: { color: 'success', size: 'sm' } } })
    renderWithTheme(
      <>
        <Tabs aria-label="Set" defaultValue="a" color="error">
          <Tab value="a" label="Set on the row" />
        </Tabs>
        <Tabs aria-label="Unset" defaultValue="a">
          <Tab value="a" label="From the theme" />
        </Tabs>
      </>,
      { wrapper: withTheme(theme) }
    )
    expect(tab('Set on the row')).toHaveStyle({ color: darkTheme.palette.error.main })
    expect(tab('From the theme')).toHaveStyle({
      color: darkTheme.palette.success.main,
      paddingTop: space[sizes.sm.paddingTop],
    })
  })

  it("draws the row's indicator in the selected tab's color", () => {
    renderWithTheme(
      <Tabs aria-label="Views" defaultValue="a">
        <Tab value="a" label="A" color="warning" />
        <Tab value="b" label="B" />
      </Tabs>
    )
    const indicator = screen.getByRole('tablist').querySelector('[aria-hidden]')
    expect(indicator).toHaveStyle({ backgroundColor: darkTheme.palette.warning.main })
    fireEvent.click(tab('B'))
    expect(indicator).toHaveStyle({ backgroundColor: darkTheme.palette.primary.main })
  })

  it("keeps a smaller tab's label on its row's line - the row's tallest top and bottom padding, its own sides", () => {
    renderWithTheme(
      <Tabs aria-label="Views" defaultValue="a">
        <Tab value="a" label="A" />
        <Tab value="b" label="B" size="sm" />
      </Tabs>
    )
    expect(tab('B')).toHaveStyle({
      paddingTop: space[sizes.md.paddingTop],
      paddingBottom: space[sizes.md.paddingBottom],
      paddingLeft: space[sizes.sm.paddingLeft],
      fontSize: `${darkTheme.fontSizes[sizes.sm.fontSize]}px`,
    })
  })

  it('stays compact when every tab is small, and down a column each tab keeps its own', () => {
    const theme = themeWith({ Tab: { defaultProps: { size: 'sm' } } })
    renderWithTheme(
      <>
        <Tabs aria-label="Row" defaultValue="a">
          <Tab value="a" label="Small row" />
        </Tabs>
        <Tabs aria-label="Column" orientation="vertical" defaultValue="a">
          <Tab value="a" label="Tall" size="lg" />
          <Tab value="b" label="Short" />
        </Tabs>
        <Tabs aria-label="Empty" />
      </>,
      { wrapper: withTheme(theme) }
    )
    expect(tab('Small row')).toHaveStyle({ paddingTop: space[sizes.sm.paddingTop] })
    expect(tab('Short')).toHaveStyle({ paddingTop: space[sizes.sm.paddingTop] })
  })

  it("runs an enclosed row's line under every other tab in the selected tab's color", () => {
    renderWithTheme(
      <Tabs aria-label="Views" variant="enclosed" defaultValue="a">
        <Tab value="a" label="A" color="warning" />
        <Tab value="b" label="B" />
      </Tabs>
    )
    const shadow = (name: string) => getComputedStyle(tab(name).parentElement!).boxShadow
    expect(shadow('B')).toContain(toRgb(darkTheme.palette.warning.main))
    fireEvent.click(tab('B'))
    expect(shadow('A')).toContain(toRgb(darkTheme.palette.primary.main))
  })
})
