import { fireEvent, screen } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { MenuItem } from '../../MenuItem'
import { StyleSheet } from '../..'
import { MenuDivider, MenuItems, MenuList, MenuListContext, useMenuListContext } from '..'

/** The test id of the element the keyboard's focus is on: none on a phone. */
const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined
const onWeb = <T,>(value: T) => platform.select<T | undefined>({ web: value, native: undefined })

const rows = (
  <>
    <MenuItem value="open" data-testid="open">
      Open
    </MenuItem>
    <MenuItem value="rename" data-testid="rename" disabled>
      Rename
    </MenuItem>
    <MenuDivider />
    <MenuItem value="remove" data-testid="remove">
      Remove
    </MenuItem>
  </>
)

describe('MenuList', () => {
  it('is a `role="menu"` list that tells `onSelect` of a chosen row, and not of a disabled one', () => {
    const onSelect = vi.fn()
    renderThemed(
      <MenuList data-testid="list" aria-label="File" onSelect={onSelect}>
        {rows}
      </MenuList>
    )
    expect(platform.hostProps('list')).toMatchObject({ role: 'menu', 'aria-label': 'File' })
    platform.press('remove')
    platform.press('rename')
    expect(onSelect.mock.calls).toEqual([['remove']])
  })

  it('tells nobody of a row with no value', () => {
    renderThemed(
      <MenuList data-testid="list">
        <MenuItem data-testid="row">Row</MenuItem>
      </MenuList>
    )
    platform.press('row')
    expect(screen.getByTestId('list')).toBeTruthy()
  })

  it('gives its rows its look, which a list inside it takes unless it sets its own', () => {
    renderThemed(
      <MenuList color="secondary" size="sm" dense textColor="secondary">
        <MenuItem data-testid="outer">Outer</MenuItem>
        <MenuList data-testid="inner" color="error">
          <MenuItem data-testid="inner-row">Inner</MenuItem>
        </MenuList>
      </MenuList>
    )
    expect(platform.painted('outer')).toMatchObject({ paddingTop: 4 })
    expect(platform.painted('inner-row')).toMatchObject({ paddingTop: 4 })
  })

  it('reads the theme default props, its own `style`, the space and layout props', () => {
    const { roomy } = StyleSheet.create({ roomy: { marginTop: 6 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { MenuList: { defaultProps: { dense: true, shouldWrap: false } } }
    )
    renderThemed(
      <MenuList data-testid="list" style={roomy} pt={1} width={200}>
        <MenuItem data-testid="row">Row</MenuItem>
      </MenuList>,
      themes.dark
    )
    expect(platform.painted('row')).toMatchObject({ paddingTop: 4 })
    expect(platform.painted('list')).toMatchObject({ marginTop: 6, paddingTop: 8, width: 200 })
  })

  it('renders rows from data', () => {
    renderThemed(
      <MenuList data-testid="list">
        <MenuItems
          items={[
            { value: 'a', label: 'A' },
            { type: 'divider' },
            { label: 'B', submenu: [{ value: 'c', label: 'C' }] },
          ]}
        />
      </MenuList>
    )
    expect(platform.textOf('list')).toBe('AB')
  })

  it('gives its context to the rows inside it', () => {
    const seen: unknown[] = []
    function Reader() {
      seen.push(useMenuListContext())
      return null
    }
    renderThemed(
      <>
        <Reader />
        <MenuListContext.Provider value={{ onActivate: () => {}, size: 'lg' }}>
          <Reader />
        </MenuListContext.Provider>
      </>
    )
    expect(seen).toEqual([null, expect.objectContaining({ size: 'lg' })])
  })
})

describe('MenuList on the web', () => {
  // A phone's views report no keys and its focus is the screen reader's: nothing of this on a phone.
  it('focuses its checked row, or its first enabled one, as it mounts with `shouldAutoFocus`', () => {
    const { unmount } = renderThemed(
      <MenuList shouldAutoFocus>
        <MenuItem data-testid="a" disabled>
          A
        </MenuItem>
        <MenuItem data-testid="b">B</MenuItem>
        <MenuItem data-testid="c" role="menuitemradio" selected>
          C
        </MenuItem>
      </MenuList>
    )
    expect(focused()).toBe(onWeb('c'))
    unmount()
    renderThemed(
      <MenuList shouldAutoFocus data-testid="empty">
        {null}
      </MenuList>
    )
    expect(focused()).toBe(onWeb('empty'))
  })

  it('moves the focus by the arrows, Home and End, skipping a disabled row, round the ends unless told not to', () => {
    const { unmount } = renderThemed(<MenuList shouldAutoFocus>{rows}</MenuList>)
    platform.keyDown('open', 'ArrowDown')
    expect(focused()).toBe(onWeb('remove'))
    platform.keyDown('remove', 'ArrowDown')
    expect(focused()).toBe(onWeb('open'))
    platform.keyDown('open', 'End')
    expect(focused()).toBe(onWeb('remove'))
    platform.keyDown('remove', 'Home')
    expect(focused()).toBe(onWeb('open'))
    unmount()
    renderThemed(
      <MenuList shouldAutoFocus shouldWrap={false}>
        {rows}
      </MenuList>
    )
    platform.keyDown('open', 'ArrowUp')
    expect(focused()).toBe(onWeb('open'))
  })

  it('jumps to a row by its label as it is typed, and leaves other keys alone', () => {
    renderThemed(<MenuList shouldAutoFocus>{rows}</MenuList>)
    platform.keyDown('open', 'r')
    expect(focused()).toBe(onWeb('remove'))
    platform.keyDown('remove', 'z')
    platform.keyDown('remove', 'Enter')
    expect(focused()).toBe(onWeb('remove'))
  })

  it('lets `onKeyDown` keep a key from it by preventing it', () => {
    const onKeyDown = vi.fn((event: { key: string; preventDefault: () => void }) => {
      if (event.key === 'ArrowDown') event.preventDefault()
    })
    renderThemed(
      <MenuList shouldAutoFocus onKeyDown={onKeyDown}>
        {rows}
      </MenuList>
    )
    platform.keyDown('open', 'ArrowDown')
    expect(focused()).toBe(onWeb('open'))
    platform.keyDown('open', 'End')
    expect(focused()).toBe(onWeb('remove'))
    expect(onKeyDown).toHaveBeenCalledTimes(platform.select({ web: 2, native: 0 }))
  })

  it('leaves the keys of a list inside it to that list', () => {
    renderThemed(
      <MenuList shouldAutoFocus data-testid="outer">
        <MenuItem data-testid="first">First</MenuItem>
        <MenuList data-testid="inner">
          <MenuItem data-testid="nested">Nested</MenuItem>
          <MenuItem data-testid="next">Next</MenuItem>
        </MenuList>
      </MenuList>
    )
    platform.focus('nested')
    platform.select({
      web: () => fireEvent.keyDown(screen.getByTestId('nested'), { key: 'ArrowDown' }),
      native: () => {},
    })()
    expect(focused()).toBe(onWeb('next'))
  })
})
