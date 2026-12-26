import { describe, it, expect, vi, afterEach } from 'vitest'
import { createRef } from 'react'
import { act, fireEvent, screen, within } from '@testing-library/react'
import { renderWithTheme } from '#src/utils/test/renderWithTheme'
import { Tabs, type TabsActions, type TabsProps } from './Tabs'
import { Tab } from '../Tab'

// jsdom lays nothing out: every tab is given `size` along the row, and the list `room`.
const measure = (room: number, size = 100, isVertical = false) => {
  vi.spyOn(
    HTMLElement.prototype,
    isVertical ? 'clientHeight' : 'clientWidth',
    'get'
  ).mockReturnValue(room)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: size,
    height: size,
  } as DOMRect)
}

const renderRow = (props: Partial<TabsProps> = {}) => {
  const action = createRef<TabsActions>()
  const view = renderWithTheme(
    <Tabs
      aria-label="Files"
      overflowBehavior="menu"
      overflowLabel="More tabs"
      defaultValue="a"
      action={action}
      {...props}
    >
      <Tab value="a" label="Alpha" />
      <Tab value="b" label="Beta" closeLabel="Close Beta" />
      <Tab value="c" label="Gamma" disabled />
      <Tab value="d" icon={<span>delta icon</span>} />
    </Tabs>
  )
  const remeasure = () => act(() => action.current!.updateOverflow())
  return { ...view, remeasure }
}

const chevron = () => screen.queryByRole('button', { name: 'More tabs' })
const openMenu = () => fireEvent.click(chevron()!)

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Tabs with overflowBehavior="menu"', () => {
  it('draws the tabs that fit whole and lists the rest behind a button named overflowLabel', () => {
    const { remeasure } = renderRow()
    measure(250)
    remeasure()
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Alpha', 'Beta'])
    openMenu()
    const rows = screen.getAllByRole('menuitem')
    expect(rows.map((row) => row.textContent)).toEqual(['Gamma', 'delta icon'])
    expect(rows[0]).toHaveAttribute('aria-disabled', 'true')
  })

  it('carries no native title of its own: its hints are tooltips, and the list is named', () => {
    const onTabClose = vi.fn()
    const { remeasure } = renderRow({ onTabClose })
    measure(150)
    remeasure()
    expect(document.querySelector('[title]')).toBeNull()
    openMenu()
    expect(document.querySelector('[title]')).toBeNull()
    // The list reads as the label of the button that opens it.
    expect(screen.getByRole('menu')).toHaveAccessibleName('More tabs')
  })

  it('shows the label of the overflow button and of a close button as a tooltip', () => {
    vi.useFakeTimers()
    const { remeasure } = renderRow({ onTabClose: vi.fn() })
    measure(150)
    remeasure()
    fireEvent.mouseEnter(chevron()!)
    act(() => vi.advanceTimersByTime(100))
    expect(screen.getByRole('tooltip')).toHaveTextContent('More tabs')
    fireEvent.mouseLeave(chevron()!)
    act(() => vi.advanceTimersByTime(0))
    openMenu()
    const row = screen.getByRole('menuitem', { name: 'Beta' })
    fireEvent.mouseEnter(row.parentElement!.querySelector('button[tabindex="-1"]')!)
    act(() => vi.advanceTimersByTime(100))
    expect(screen.getByRole('tooltip')).toHaveTextContent('Close Beta')
    vi.useRealTimers()
  })

  it('selects a tab chosen from the menu, which brings it into the row', () => {
    const onChange = vi.fn()
    const { remeasure } = renderRow({ onChange })
    measure(150)
    remeasure()
    openMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: 'Beta' }))
    expect(onChange).toHaveBeenCalledWith('b')
    remeasure()
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('aria-selected', 'true')
  })

  it("closes a closable tab from its row's close button in the menu", () => {
    const onTabClose = vi.fn()
    const { remeasure } = renderRow({ onTabClose })
    measure(150)
    remeasure()
    openMenu()
    // Beside the row, not inside it - and the pointer's, hidden from assistive technology: a
    // menu owns rows alone.
    const row = screen.getByRole('menuitem', { name: 'Beta' })
    const close = row.parentElement!.querySelector<HTMLButtonElement>('button[tabindex="-1"]')!
    expect(close).not.toHaveAttribute('title')
    expect(row).not.toContainElement(close)
    expect(close).toHaveAttribute('aria-hidden', 'true')
    expect(close).toHaveAttribute('tabindex', '-1')
    fireEvent.click(close)
    expect(onTabClose).toHaveBeenCalledWith('b')
  })

  it("keeps a row's close button the pointer's with shouldAnnounceClose: Close is in its submenu", () => {
    const onTabClose = vi.fn()
    const onChange = vi.fn()
    const { remeasure } = renderRow({ onTabClose, onChange, shouldAnnounceClose: true })
    measure(150)
    remeasure()
    openMenu()
    const [row] = screen.getAllByRole('menuitem', { name: 'Beta' })
    const close = row!.parentElement!.querySelector<HTMLButtonElement>('button[tabindex="-1"]')!
    expect(close).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('button', { name: 'Close Beta' })).toBeNull()
    // The closable tab's row opens a submenu: the tab, then its Close row.
    expect(row).toHaveAttribute('aria-haspopup', 'menu')
    fireEvent.pointerMove(row!)
    const submenu = screen.getByRole('menu', { name: 'Beta' })
    expect(
      within(submenu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent)
    ).toEqual(['Beta', 'Close Beta'])
    fireEvent.click(within(submenu).getByRole('menuitem', { name: 'Close Beta' }))
    expect(onTabClose).toHaveBeenCalledWith('b')
    expect(onChange).not.toHaveBeenCalled()
  })

  it("closes a closable tab's row with Delete, and leaves the others", () => {
    const onTabClose = vi.fn()
    const { remeasure } = renderRow({ onTabClose })
    measure(150)
    remeasure()
    openMenu()
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Gamma' }), { key: 'Delete' })
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Beta' }), { key: 'Backspace' })
    expect(onTabClose).not.toHaveBeenCalled()
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Beta' }), { key: 'Delete' })
    expect(onTabClose).toHaveBeenCalledWith('b')
  })

  it('measures a column by its height', () => {
    const { remeasure } = renderRow({ orientation: 'vertical' })
    measure(150, 100, true)
    remeasure()
    expect(screen.getAllByRole('tab')).toHaveLength(1)
    expect(chevron()).toBeInTheDocument()
  })

  it('draws every tab, and no button, while all fit or no room is measured', () => {
    const { remeasure } = renderRow()
    expect(screen.getAllByRole('tab')).toHaveLength(4)
    expect(chevron()).toBeNull()
    measure(1000)
    remeasure()
    expect(screen.getAllByRole('tab')).toHaveLength(4)
    expect(chevron()).toBeNull()
  })

  it('leaves a row that scrolls, or does nothing, all drawn', () => {
    measure(150)
    for (const overflowBehavior of ['scroll', 'none'] as const) {
      const { unmount } = renderRow({ overflowBehavior })
      expect(screen.getAllByRole('tab')).toHaveLength(4)
      expect(chevron()).toBeNull()
      unmount()
    }
  })
})

describe('An overflowed Tab with a menu of its own', () => {
  const renderMenuRow = (props: Partial<TabsProps> = {}) => {
    const action = createRef<TabsActions>()
    const onRename = vi.fn()
    renderWithTheme(
      <Tabs
        aria-label="Files"
        overflowBehavior="menu"
        overflowLabel="More tabs"
        defaultValue="a"
        action={action}
        {...props}
      >
        <Tab value="a" label="Alpha" />
        <Tab
          value="b"
          label="Beta"
          contextMenuItems={[
            { label: 'Rename', onClick: onRename },
            { type: 'divider' },
            // A row's value is the menu's, never a tab's.
            { value: 'a', label: 'Pin' },
          ]}
          contextMenuLabel="Beta actions"
        />
      </Tabs>
    )
    measure(150)
    act(() => action.current!.updateOverflow())
    openMenu()
    return { onRename }
  }
  // The row of the overflow menu: the first of the two named Beta once its submenu is open.
  const beta = () => screen.getAllByRole('menuitem', { name: 'Beta' })[0]!
  const submenu = () => screen.queryByRole('menu', { name: 'Beta' })

  it('keeps its menu as the submenu of its row, whose first row chooses the tab', () => {
    const onChange = vi.fn()
    const { onRename } = renderMenuRow({ onChange })
    expect(beta()).toHaveAttribute('aria-haspopup', 'menu')
    // The pointer opens it as it moves onto the row.
    fireEvent.pointerMove(beta())
    const rows = within(submenu()!).getAllByRole('menuitem')
    expect(rows.map((row) => row.textContent)).toEqual(['Beta', 'Rename', 'Pin'])
    fireEvent.click(within(submenu()!).getByRole('menuitem', { name: 'Rename' }))
    expect(onRename).toHaveBeenCalledTimes(1)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('chooses the tab from the first row of its submenu, not from a row of its actions', () => {
    const onChange = vi.fn()
    renderMenuRow({ onChange })
    fireEvent.pointerMove(beta())
    fireEvent.click(within(submenu()!).getByRole('menuitem', { name: 'Pin' }))
    expect(onChange).not.toHaveBeenCalled()
    openMenu()
    fireEvent.pointerMove(beta())
    fireEvent.click(within(submenu()!).getByRole('menuitem', { name: 'Beta' }))
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('opens it with Right or Enter and comes back with Left or Escape', () => {
    const { onRename } = renderMenuRow()
    // The submenu's first row: the tab's own.
    const first = () => within(submenu()!).getByRole('menuitem', { name: 'Beta' })
    act(() => beta().focus())
    fireEvent.keyDown(beta(), { key: 'ArrowRight' })
    expect(first()).toHaveFocus()
    fireEvent.keyDown(first(), { key: 'ArrowLeft' })
    expect(beta()).toHaveFocus()
    expect(submenu()).toBeNull()
    fireEvent.keyDown(beta(), { key: 'Enter' })
    expect(first()).toHaveFocus()
    fireEvent.keyDown(first(), { key: 'Escape' })
    expect(beta()).toHaveFocus()
    expect(submenu()).toBeNull()
    fireEvent.keyDown(beta(), { key: 'Enter' })
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' })
    const rename = within(submenu()!).getByRole('menuitem', { name: 'Rename' })
    expect(rename).toHaveFocus()
    fireEvent.keyDown(rename, { key: 'Enter' })
    expect(onRename).toHaveBeenCalledTimes(1)
  })
})
