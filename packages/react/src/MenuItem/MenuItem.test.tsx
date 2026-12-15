import { describe, it, expect, vi } from 'vitest'
import { act, fireEvent, screen } from '@testing-library/react'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { MenuList } from '../Menu/MenuList'
import { ThemeProvider } from '../theme/ThemeProvider'
import type { ReactNode } from 'react'
import { MenuItem } from './MenuItem'
import { themeWith } from '../utils/test/themeWith'

describe('MenuItem', () => {
  it('renders a semantic option with its label and value', () => {
    renderWithTheme(<MenuItem value="a">Alpha</MenuItem>)
    const option = screen.getByRole('option', { name: 'Alpha' })
    expect(option.tagName).toBe('LI')
    expect(option).toHaveAttribute('data-value', 'a')
    expect(option).toHaveAttribute('aria-selected', 'false')
  })

  it('fires onSelect with its value when clicked', () => {
    const onSelect = vi.fn()
    renderWithTheme(
      <MenuItem value={7} onSelect={onSelect}>
        Seven
      </MenuItem>
    )
    fireEvent.click(screen.getByRole('option'))
    expect(onSelect).toHaveBeenCalledWith(7)
  })

  it('does not fire onSelect for an option without a value', () => {
    const onSelect = vi.fn()
    renderWithTheme(<MenuItem onSelect={onSelect}>Unset</MenuItem>)
    fireEvent.click(screen.getByRole('option'))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('does not fire onSelect when disabled', () => {
    const onSelect = vi.fn()
    renderWithTheme(
      <MenuItem value={7} disabled onSelect={onSelect}>
        Seven
      </MenuItem>
    )
    const option = screen.getByRole('option')
    expect(option).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(option)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('prevents default on mousedown so the trigger keeps focus', () => {
    renderWithTheme(<MenuItem value="a">Alpha</MenuItem>)
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    fireEvent(screen.getByRole('option'), event)
    expect(event.defaultPrevented).toBe(true)
  })

  it('shows a checkmark only when selected in multiple mode', () => {
    const { rerender } = renderWithTheme(
      <MenuItem value="a" multiple selected>
        Alpha
      </MenuItem>
    )
    expect(document.querySelector('svg')).toBeInTheDocument()

    rerender(
      <MenuItem value="a" multiple>
        Alpha
      </MenuItem>
    )
    expect(document.querySelector('svg')).not.toBeInTheDocument()
  })

  it('defaults the row text to the accent color main when textColor is unset', () => {
    renderWithTheme(
      <MenuItem value="a" color="error">
        Alpha
      </MenuItem>
    )
    expect(screen.getByRole('option')).toHaveStyle({ color: darkTheme.palette.error.main })
  })

  it('applies its own textColor to the row, overriding the accent default', () => {
    renderWithTheme(
      <MenuItem value="a" textColor="secondary">
        Alpha
      </MenuItem>
    )
    expect(screen.getByRole('option')).toHaveStyle({ color: darkTheme.text.secondary })
  })

  it('applies the accent color when selected', () => {
    renderWithTheme(
      <MenuItem value="a" selected>
        Alpha
      </MenuItem>
    )
    expect(screen.getByRole('option')).toHaveStyle({ color: darkTheme.palette.primary.main })
  })

  it('renders as a custom element via `as`', () => {
    renderWithTheme(
      <MenuItem value="a" as="div">
        Alpha
      </MenuItem>
    )
    const option = screen.getByRole('option', { name: 'Alpha' })
    expect(option.tagName).toBe('DIV')
    expect(option).toHaveAttribute('tabindex', '-1')
  })

  it('applies compact vertical padding when dense', () => {
    const { rerender } = renderWithTheme(
      <MenuItem value="a" size="md">
        Alpha
      </MenuItem>
    )
    expect(screen.getByRole('option')).toHaveStyle({ paddingTop: darkTheme.space[1] })
    rerender(
      <MenuItem value="a" size="md" dense>
        Alpha
      </MenuItem>
    )
    expect(screen.getByRole('option')).toHaveStyle({ paddingTop: darkTheme.space[0.5] })
  })

  it('removes horizontal padding when disableGutters', () => {
    renderWithTheme(
      <MenuItem value="a" disableGutters>
        Alpha
      </MenuItem>
    )
    // Logical, so read by name: jsdom resolves no side for them.
    const style = getComputedStyle(screen.getByRole('option'))
    expect([style.paddingInlineStart, style.paddingInlineEnd]).toEqual(['0px', '0px'])
  })

  it('adds a bottom border when divider', () => {
    renderWithTheme(
      <MenuItem value="a" divider>
        Alpha
      </MenuItem>
    )
    expect(screen.getByRole('option')).toHaveStyle({
      borderBottomStyle: 'solid',
      borderBottomColor: darkTheme.border.light,
    })
  })

  it('focuses the row on mount when autoFocus is set', () => {
    renderWithTheme(
      <MenuItem value="a" autoFocus>
        Alpha
      </MenuItem>
    )
    expect(screen.getByRole('option')).toHaveFocus()
  })

  it('applies focusVisibleClassName on keyboard focus and clears it on blur', () => {
    renderWithTheme(
      <MenuItem value="a" focusVisibleClassName="fv">
        Alpha
      </MenuItem>
    )
    const option = screen.getByRole('option')
    vi.spyOn(option, 'matches').mockReturnValue(true)
    fireEvent.focus(option)
    expect(option).toHaveClass('fv')
    fireEvent.blur(option)
    expect(option).not.toHaveClass('fv')
  })

  it('does not apply focusVisibleClassName for pointer focus', () => {
    renderWithTheme(
      <MenuItem value="a" focusVisibleClassName="fv">
        Alpha
      </MenuItem>
    )
    const option = screen.getByRole('option')
    vi.spyOn(option, 'matches').mockReturnValue(false)
    fireEvent.focus(option)
    expect(option).not.toHaveClass('fv')
  })

  it('treats an unsupported :focus-visible match as non-keyboard focus', () => {
    renderWithTheme(
      <MenuItem value="a" focusVisibleClassName="fv">
        Alpha
      </MenuItem>
    )
    const option = screen.getByRole('option')
    vi.spyOn(option, 'matches').mockImplementation(() => {
      throw new Error('unsupported selector')
    })
    fireEvent.focus(option)
    expect(option).not.toHaveClass('fv')
  })
})

describe('MenuItem in a MenuList', () => {
  const inMenu = (ui: React.ReactNode, onSelect?: (value: string | number) => void) =>
    renderWithTheme(
      <MenuList aria-label="Menu" onSelect={onSelect}>
        {ui}
      </MenuList>
    )

  it('announces the keys it is given, not the ones it shows', () => {
    inMenu(
      <>
        <MenuItem shortcut="Ctrl+=" aria-keyshortcuts="Control+=">
          Zoom in
        </MenuItem>
        <MenuItem shortcut={<kbd>Ctrl+-</kbd>} aria-keyshortcuts="Control+-">
          Zoom out
        </MenuItem>
      </>
    )
    expect(screen.getByRole('menuitem', { name: 'Zoom in' })).toHaveAttribute(
      'aria-keyshortcuts',
      'Control+='
    )
    // The keys shown stay out of the name, whatever they are.
    expect(screen.getByText('Ctrl+=')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('menuitem', { name: 'Zoom out' })).toHaveAttribute(
      'aria-keyshortcuts',
      'Control+-'
    )
  })

  it('leaves a secondaryAction in the accessibility tree when it is asked to', () => {
    inMenu(
      <>
        <MenuItem value="a" secondaryAction={<button type="button">Close Alpha</button>}>
          Alpha
        </MenuItem>
        <MenuItem
          value="b"
          shouldAnnounceSecondaryAction
          secondaryAction={<button type="button">Close Beta</button>}
        >
          Beta
        </MenuItem>
        <MenuItem
          value="c"
          submenu={null}
          shouldAnnounceSecondaryAction
          secondaryAction={<button type="button">Close Gamma</button>}
        >
          Gamma
        </MenuItem>
      </>
    )
    expect(screen.queryByRole('button', { name: 'Close Alpha' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Close Beta' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close Gamma' })).toBeInTheDocument()
  })

  it('puts a secondaryAction beside the row in its entry, out of the arrow keys', () => {
    inMenu(
      <>
        <MenuItem value="a" secondaryAction={<button type="button">Close Alpha</button>}>
          Alpha
        </MenuItem>
        <MenuItem
          value="b"
          submenu={null}
          secondaryAction={<button type="button">Pin Beta</button>}
        >
          Beta
        </MenuItem>
      </>
    )
    for (const [name, action] of [
      ['Alpha', 'Close Alpha'],
      ['Beta', 'Pin Beta'],
    ]) {
      const row = screen.getByRole('menuitem', { name })
      // The pointer's, hidden from assistive technology - a menu owns rows alone.
      const control = screen.getByRole('button', { name: action, hidden: true })
      expect(control.closest('[aria-hidden="true"]')).not.toBeNull()
      // Siblings in a role="none" entry - a row can't hold a button.
      expect(row.parentElement).toHaveAttribute('role', 'none')
      // The entry is the list item; the row in it a div - an li can't hold an li.
      expect(row.parentElement!.tagName).toBe('LI')
      expect(row.tagName).toBe('DIV')
      expect(control.closest('[role="none"]')).toBe(row.parentElement)
      expect(row).not.toContainElement(control)
    }
    const alpha = screen.getByRole('menuitem', { name: 'Alpha' })
    alpha.focus()
    fireEvent.keyDown(alpha, { key: 'ArrowDown' })
    expect(screen.getByRole('menuitem', { name: 'Beta' })).toHaveFocus()
  })

  it('renders a menuitem by default, with no aria-checked', () => {
    inMenu(<MenuItem value="a">Alpha</MenuItem>)
    const row = screen.getByRole('menuitem', { name: 'Alpha' })
    expect(row).toHaveAttribute('tabindex', '-1')
    expect(row).not.toHaveAttribute('aria-checked')
    expect(row).not.toHaveAttribute('aria-selected')
  })

  it('sets aria-checked from selected on radio and checkbox rows, and ticks the checked one', () => {
    inMenu(
      <>
        <MenuItem role="menuitemradio" selected>
          main
        </MenuItem>
        <MenuItem role="menuitemcheckbox">Wrap</MenuItem>
      </>
    )
    const checked = screen.getByRole('menuitemradio', { name: 'main' })
    expect(checked).toHaveAttribute('aria-checked', 'true')
    expect(checked.querySelector('svg')).toBeInTheDocument()
    const unchecked = screen.getByRole('menuitemcheckbox', { name: 'Wrap' })
    expect(unchecked).toHaveAttribute('aria-checked', 'false')
    expect(unchecked.querySelector('svg')).not.toBeInTheDocument()
  })

  it('keeps a leading column on every row, holding the start icon when given', () => {
    inMenu(
      <>
        <MenuItem startIcon={<span data-testid="folder" />}>Open</MenuItem>
        <MenuItem>Save</MenuItem>
      </>
    )
    expect(screen.getByTestId('folder')).toBeInTheDocument()
    const save = screen.getByRole('menuitem', { name: 'Save' })
    expect(save.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(save.firstElementChild).toBeEmptyDOMElement()
  })

  it('shows a shortcut out of the accessible name, as aria-keyshortcuts when a string', () => {
    inMenu(
      <>
        <MenuItem shortcut="Control+S">Save</MenuItem>
        <MenuItem shortcut={<kbd>⌘O</kbd>}>Open</MenuItem>
      </>
    )
    expect(screen.getByRole('menuitem', { name: 'Save' })).toHaveAttribute(
      'aria-keyshortcuts',
      'Control+S'
    )
    expect(screen.getByText('Control+S')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('menuitem', { name: 'Open' })).not.toHaveAttribute('aria-keyshortcuts')
  })

  it('describes the row by its note, open or closed, and has no native title', () => {
    inMenu(
      <MenuItem disabled note="Coming later">
        Checkout
      </MenuItem>
    )
    const row = screen.getByRole('menuitem', { name: 'Checkout' })
    expect(row).not.toHaveAttribute('title')
    expect(row).toHaveAccessibleDescription('Coming later')
    expect(row).toHaveAttribute('aria-disabled', 'true')
    // The row sits in an entry of its own, with its description: a menu holds entries alone.
    expect(row.parentElement).toHaveAttribute('role', 'none')
  })

  it('shows the note as a tooltip beside the row, over a disabled row too, that takes no click', () => {
    vi.useFakeTimers()
    inMenu(
      <MenuItem disabled note="Coming later">
        Checkout
      </MenuItem>
    )
    const row = screen.getByRole('menuitem', { name: 'Checkout' })
    // The row itself takes the pointer: nothing is wrapped around it.
    expect(row.parentElement?.tagName).toBe('LI')
    fireEvent.mouseEnter(row)
    act(() => vi.advanceTimersByTime(100))
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveTextContent('Coming later')
    expect(tooltip).toHaveStyle({ pointerEvents: 'none' })
    // The description is the same copy as before it opened: not read twice.
    expect(row).toHaveAccessibleDescription('Coming later')
    vi.useRealTimers()
  })

  it('keeps a row with a note and a submenu in its one entry', () => {
    inMenu(
      <MenuItem note="Has more" submenu={<MenuItem>Child</MenuItem>}>
        Parent
      </MenuItem>
    )
    const row = screen.getByRole('menuitem', { name: 'Parent' })
    expect(row).toHaveAccessibleDescription('Has more')
    expect(row.parentElement).toHaveAttribute('role', 'none')
  })

  it('is chosen by a click, Enter, or Space on release', () => {
    const onClick = vi.fn()
    const onSelect = vi.fn()
    inMenu(
      <MenuItem value="save" onClick={onClick}>
        Save
      </MenuItem>,
      onSelect
    )
    const row = screen.getByRole('menuitem', { name: 'Save' })
    fireEvent.click(row)
    expect(fireEvent.keyDown(row, { key: 'Enter' })).toBe(false)
    expect(fireEvent.keyDown(row, { key: ' ' })).toBe(false)
    expect(onClick).toHaveBeenCalledTimes(2)
    fireEvent.keyUp(row, { key: ' ' })
    expect(onClick).toHaveBeenCalledTimes(3)
    expect(onSelect).toHaveBeenCalledTimes(3)
    expect(onSelect).toHaveBeenCalledWith('save')
  })

  it('ignores other keys', () => {
    const onClick = vi.fn()
    inMenu(<MenuItem onClick={onClick}>Save</MenuItem>)
    const row = screen.getByRole('menuitem', { name: 'Save' })
    fireEvent.keyDown(row, { key: 'a' })
    fireEvent.keyUp(row, { key: 'Enter' })
    expect(onClick).not.toHaveBeenCalled()
  })

  it('is not chosen while disabled', () => {
    const onClick = vi.fn()
    inMenu(
      <MenuItem disabled onClick={onClick}>
        Save
      </MenuItem>
    )
    const row = screen.getByRole('menuitem', { name: 'Save' })
    fireEvent.click(row)
    fireEvent.keyDown(row, { key: 'Enter' })
    expect(onClick).not.toHaveBeenCalled()
  })

  it('takes focus as the pointer moves over it, unless disabled', () => {
    inMenu(
      <>
        <MenuItem>Open</MenuItem>
        <MenuItem disabled>Close</MenuItem>
      </>
    )
    const open = screen.getByRole('menuitem', { name: 'Open' })
    fireEvent.pointerMove(open)
    expect(open).toHaveFocus()
    fireEvent.pointerMove(open)
    expect(open).toHaveFocus()
    fireEvent.pointerMove(screen.getByRole('menuitem', { name: 'Close' }))
    expect(open).toHaveFocus()
  })

  it('lets a press through so the row can take focus', () => {
    inMenu(<MenuItem>Open</MenuItem>)
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    fireEvent(screen.getByRole('menuitem'), event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('colors the row with its text color, or the accent, and greys it out when disabled', () => {
    inMenu(
      <>
        <MenuItem color="error">Accent</MenuItem>
        <MenuItem textColor="secondary">Text</MenuItem>
        <MenuItem disabled>Off</MenuItem>
      </>
    )
    expect(screen.getByRole('menuitem', { name: 'Accent' })).toHaveStyle({
      color: darkTheme.palette.error.main,
    })
    expect(screen.getByRole('menuitem', { name: 'Text' })).toHaveStyle({
      color: darkTheme.text.secondary,
    })
    expect(screen.getByRole('menuitem', { name: 'Off' })).toHaveStyle({
      color: darkTheme.text.disabled,
    })
  })
})

const withTheme = (theme: Theme) =>
  function ThemedWrapper({ children }: { children: ReactNode }) {
    return <ThemeProvider theme={theme}>{children}</ThemeProvider>
  }

describe('MenuItem theme defaults', () => {
  it("takes its look from theme.components.MenuItem.defaultProps, under its list's", () => {
    const theme = themeWith({
      MenuItem: {
        defaultProps: { color: 'error', textColor: 'secondary', size: 'sm', dense: true },
      },
    })
    renderWithTheme(
      <MenuList aria-label="Edit">
        <MenuItem>Cut</MenuItem>
      </MenuList>,
      { wrapper: withTheme(theme) }
    )
    expect(screen.getByRole('menuitem', { name: 'Cut' })).toHaveStyle({
      color: darkTheme.text.secondary,
      paddingTop: darkTheme.space[0.5],
    })
  })
})
