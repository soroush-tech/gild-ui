import type { ReactNode } from 'react'
import { View } from 'react-native'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { PortalHost } from '../Portal'
import { MenuItems, MenuList } from '../Menu'
import { StyleSheet } from '..'
import { call, finger, hostProps, hostsOf, painted } from '../../vitest.react-native'
import { MenuItem } from '.'

vi.mock('../platform/svg', () => import('../testing/svg'))

const renderThemed = (ui: ReactNode, theme = darkTheme) =>
  render(
    <ThemeProvider theme={theme}>
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>
  )
const inList = (ui: ReactNode, theme = darkTheme) => renderThemed(<MenuList>{ui}</MenuList>, theme)
const textOf = (label: string) => hostsOf('Text').findLast((props) => props.children === label)!
const main = darkTheme.palette.primary.main

describe('MenuItem as an option', () => {
  it('is an option, selected or not, with a check column when multiple', () => {
    const onSelect = vi.fn()
    renderThemed(
      <>
        <MenuItem value="a" selected multiple onSelect={onSelect} data-testid="a">
          A
        </MenuItem>
        <MenuItem value="b" highlighted multiple onSelect={onSelect} data-testid="b">
          B
        </MenuItem>
        <MenuItem onSelect={onSelect} data-testid="none">
          None
        </MenuItem>
      </>
    )
    expect(hostProps('a')).toMatchObject({ role: 'option', 'aria-selected': true })
    expect(painted('a')).toMatchObject({ backgroundColor: expect.any(String) })
    expect(painted('b')).toMatchObject({ backgroundColor: expect.any(String) })
    expect(document.querySelector('[data-drawing="Svg"]')).not.toBeNull()
    act(() => call('a', 'onPress', {}))
    act(() => call('none', 'onPress', {}))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect).toHaveBeenCalledWith('a')
  })
})

describe('MenuItem in a menu', () => {
  it('is a row with an icon column, its label and its shortcut', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    inList(
      <MenuItem
        shortcut="Ctrl+S"
        startIcon={<View testID="icon" />}
        style={sheet.own}
        aria-keyshortcuts="Control+S"
        data-testid="save"
      >
        Save
      </MenuItem>
    )
    expect(hostProps('save')).toMatchObject({ role: 'menuitem' })
    expect(hostProps('save')).not.toHaveProperty('aria-keyshortcuts')
    expect(painted('save')).toMatchObject({ flexDirection: 'row', opacity: 0.5 })
    expect(hostProps('icon')).toBeDefined()
    expect(painted(textOf('Save'))).toMatchObject({ color: main })
    expect(painted(textOf('Ctrl+S'))).toMatchObject({ color: darkTheme.text.secondary })
  })

  it('draws a shortcut and a label that are not text as they are', () => {
    inList(
      <MenuItem shortcut={<View testID="keys" />} data-testid="row">
        <View testID="label" />
      </MenuItem>
    )
    expect(hostProps('keys')).toBeDefined()
    expect(hostProps('label')).toBeDefined()
  })

  it('is a radio or a checkbox to the screen reader, ticked when checked', () => {
    inList(
      <>
        <MenuItem role="menuitemradio" selected data-testid="on">
          On
        </MenuItem>
        <MenuItem role="menuitemcheckbox" data-testid="off">
          Off
        </MenuItem>
      </>
    )
    expect(hostProps('on')).toMatchObject({ role: 'radio', 'aria-checked': true })
    expect(hostProps('off')).toMatchObject({ role: 'checkbox', 'aria-checked': false })
  })

  it('is chosen by a press, and highlighted while a finger holds it', () => {
    const onClick = vi.fn()
    const onSelect = vi.fn()
    renderThemed(
      <MenuList onSelect={onSelect}>
        <MenuItem value="go" onClick={onClick} data-testid="go">
          Go
        </MenuItem>
      </MenuList>
    )
    act(() => call('go', 'onPress', { type: 'press' }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(onSelect).toHaveBeenCalledWith('go')
    act(() => finger.down('go'))
    expect(painted('go')).toMatchObject({ backgroundColor: expect.any(String) })
  })

  it('is not chosen while disabled, and is greyed', () => {
    const onClick = vi.fn()
    inList(
      <MenuItem disabled onClick={onClick} data-testid="off">
        Off
      </MenuItem>
    )
    act(() => call('off', 'onPress', {}))
    expect(onClick).not.toHaveBeenCalled()
    expect(hostProps('off')['aria-disabled']).toBe(true)
    expect(painted(textOf('Off'))).toMatchObject({ color: darkTheme.text.disabled })
  })

  it('takes its look from its list, its own props, then the theme', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { MenuItem: { defaultProps: { color: 'secondary', size: 'sm', dense: true } } }
    )
    inList(
      <>
        <MenuItem data-testid="themed">Themed</MenuItem>
        <MenuItem textColor="secondary" divider disableGutters data-testid="own">
          Own
        </MenuItem>
      </>,
      themes.light
    )
    expect(painted(textOf('Themed'))).toMatchObject({ color: darkTheme.palette.secondary.main })
    expect(painted(textOf('Own'))).toMatchObject({ color: darkTheme.text.secondary })
    expect(painted('own')).toMatchObject({
      borderBottomWidth: expect.any(Number),
      paddingStart: 0,
      paddingTop: 4,
    })
  })

  it('accepts what a keyboard does, and uses none of it', () => {
    inList(
      <MenuItem as="div" autoFocus focusVisibleClassName="keyed" data-testid="row">
        Row
      </MenuItem>
    )
    expect(hostProps('row')).not.toHaveProperty('autoFocus')
  })
})

describe('MenuItem with a note or a control', () => {
  it('shows its note on a long press, and gives it to the screen reader', () => {
    vi.useFakeTimers()
    inList(
      <MenuItem disabled note="Not yet" data-testid="share">
        Share
      </MenuItem>
    )
    expect(hostProps('share').accessibilityHint).toBe('Not yet')
    act(() => call('share', 'onLongPress', {}))
    act(() => vi.advanceTimersByTime(0))
    expect(hostsOf('Text').some((props) => props.children === 'Not yet')).toBe(true)
    vi.useRealTimers()
  })

  it('sets a control of its own beside it, hidden from the screen reader unless announced', () => {
    inList(
      <>
        <MenuItem
          secondaryAction={<View testID="close" />}
          slotProps={{
            secondaryAction: { 'data-testid': 'action' },
            entry: { 'data-testid': 'entry' },
          }}
        >
          Tab
        </MenuItem>
        <MenuItem
          secondaryAction={<View testID="other" />}
          shouldAnnounceSecondaryAction
          slotProps={{ secondaryAction: { 'data-testid': 'announced' } }}
        >
          Other
        </MenuItem>
      </>
    )
    expect(hostProps('action')['aria-hidden']).toBe(true)
    expect(hostProps('announced')['aria-hidden']).toBeUndefined()
    expect(hostProps('entry').role).toBe('none')
  })
})

describe('MenuItem with a submenu', () => {
  it('opens its submenu under itself on a press, and closes it on another', () => {
    const onSelect = vi.fn()
    renderThemed(
      <MenuList onSelect={onSelect}>
        <MenuItem
          data-testid="more"
          submenu={
            <MenuItem value="a" data-testid="alpha">
              Alpha
            </MenuItem>
          }
        >
          More
        </MenuItem>
      </MenuList>
    )
    expect(hostProps('more')['aria-expanded']).toBe(false)
    expect(document.querySelector('[data-testid="alpha"]')).toBeNull()
    act(() => call('more', 'onPress', {}))
    expect(hostProps('more')['aria-expanded']).toBe(true)
    act(() => call('alpha', 'onPress', {}))
    expect(onSelect).toHaveBeenCalledWith('a')
    act(() => call('more', 'onPress', {}))
    expect(document.querySelector('[data-testid="alpha"]')).toBeNull()
  })

  it('says an empty submenu is empty with its label, and stays empty without one', () => {
    inList(
      <>
        <MenuItem submenu={null} emptyLabel="Soon" data-testid="text">
          Text
        </MenuItem>
        <MenuItem submenu={[]} data-testid="bare">
          Bare
        </MenuItem>
      </>
    )
    act(() => call('text', 'onPress', {}))
    expect(hostsOf('Text').some((props) => props.children === 'Soon')).toBe(true)
    act(() => call('bare', 'onPress', {}))
    expect(hostProps('bare')['aria-expanded']).toBe(true)
  })

  it('opens from data rows, empty or not', () => {
    inList(
      <MenuItems
        items={[
          { label: 'Recent', submenu: [{ label: 'A.txt' }] },
          { label: 'Shared', submenu: null, emptyLabel: 'None' },
        ]}
      />
    )
    const rows = hostsOf('Pressable').filter((props) => props['aria-expanded'] === false)
    act(() => {
      for (const row of rows) call(row, 'onPress', {})
    })
    expect(hostsOf('Text').some((props) => props.children === 'A.txt')).toBe(true)
    expect(hostsOf('Text').some((props) => props.children === 'None')).toBe(true)
  })
})
