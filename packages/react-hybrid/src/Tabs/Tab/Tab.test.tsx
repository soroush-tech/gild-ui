import { fireEvent, screen } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { hostsOf } from '#react-native-stand-in'
import { overlay } from '#root/test/overlay'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { Typography } from '#src/Typography'
import { Tabs, type TabsProps } from '../Tabs'
import { Tab, type TabProps } from '.'

const { palette, text, background } = darkTheme
const hex = (color: string | undefined) => String(color).toLowerCase()
const transparent = platform.select({ web: 'rgba(0, 0, 0, 0)', native: 'transparent' })
/** The side padding of a size, in pixels. */
const sidePadding = (size: 'sm' | 'lg') =>
  Number.parseFloat(String(darkTheme.space[darkTheme.sizes[size].paddingLeft]))

const slots = {
  root: { 'data-testid': 'root' },
  icon: { 'data-testid': 'icon' },
  contextMenuButton: { 'data-testid': 'menu-button' },
  close: { 'data-testid': 'close' },
}

/** A row of two tabs: `one`, given `props`, and `two`. */
const row = (props: Partial<TabProps> = {}, rowProps: Partial<TabsProps> = {}) => (
  <Tabs aria-label="Items" {...rowProps}>
    <Tab value="one" label="One" data-testid="one" slotProps={slots} {...props} />
    <Tab value="two" label="Two" data-testid="two" />
  </Tabs>
)

describe('Tab', () => {
  it('is a pressable tab with its label, in a box of its own', () => {
    renderThemed(row({}, { defaultValue: 'one' }))
    expect(platform.hostName('one')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.textOf('one')).toBe('One')
    expect(platform.hostProps('root').role).toBe(
      platform.select({ web: 'presentation', native: undefined })
    )
    expect(platform.painted('root')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'stretch',
      flexGrow: 0,
      flexShrink: 0,
      borderTopWidth: 1,
    })
    expect(platform.painted('one')).toMatchObject({
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingTop: 8,
      paddingLeft: 16,
      ...platform.select<Record<string, unknown>>({
        web: { whiteSpace: 'nowrap', color: hex(palette.primary.main) },
        native: {},
      }),
    })
  })

  it('takes two lines with isWrapped: a phone counts them, the web wraps', () => {
    const { unmount } = renderThemed(row())
    const linesOf = () =>
      platform.select({
        web: () => platform.painted('one').whiteSpace,
        native: () => hostsOf('Text').findLast((props) => props.children === 'One')?.numberOfLines,
      })()
    expect(linesOf()).toBe(platform.select<unknown>({ web: 'nowrap', native: 1 }))
    unmount()
    renderThemed(row({ isWrapped: true }))
    expect(linesOf()).toBe(platform.select<unknown>({ web: 'normal', native: 2 }))
  })

  it('places its icon on each side of its label', () => {
    const icon = <Typography>*</Typography>
    for (const [iconPosition, direction, justify] of [
      ['top', 'column', 'flex-end'],
      ['bottom', 'column', 'flex-start'],
      ['start', 'row', 'flex-end'],
      ['end', 'row', 'flex-end'],
    ] as const) {
      const { unmount } = renderThemed(row({ icon, iconPosition }))
      expect(platform.painted('one')).toMatchObject({
        flexDirection: direction,
        justifyContent: justify,
      })
      const order = platform.textOf('one')
      expect(order).toBe(iconPosition === 'top' || iconPosition === 'start' ? '*One' : 'One*')
      expect(platform.hostProps('icon')['aria-hidden']).toBe(
        platform.select<unknown>({ web: 'true', native: true })
      )
      unmount()
    }
  })

  it('takes a label that is not text as it is', () => {
    renderThemed(row({ label: <Typography data-testid="label">Rich</Typography> }))
    expect(platform.textOf('label')).toBe('Rich')
  })

  it('draws the selected label in its colour, the boxed one in the text colour, a disabled one muted', () => {
    const { unmount } = renderThemed(row({ color: 'secondary' }, { defaultValue: 'one' }))
    expect(platform.painted('root')).toMatchObject({ backgroundColor: transparent })
    platform.select({
      web: () => expect(platform.painted('one').color).toBe(hex(palette.secondary.main)),
      native: () => {},
    })()
    unmount()
    const boxed = renderThemed(
      row({}, { defaultValue: 'one', variant: 'boxed', textColor: 'secondary' })
    )
    expect(platform.painted('root')).toMatchObject({
      backgroundColor: hex(background.paper),
      ...platform.select<Record<string, unknown>>({
        web: { borderTopLeftRadius: 4 },
        native: { borderRadius: 4 },
      }),
    })
    platform.select({
      web: () => expect(platform.painted('one').color).toBe(hex(text.secondary)),
      native: () => {},
    })()
    boxed.unmount()
    renderThemed(row({ disabled: true }))
    platform.select({
      web: () => expect(platform.painted('one').color).toBe(hex(text.disabled)),
      native: () => {},
    })()
  })

  it('tints the selected tonal tab, rounds it as a pill, and takes the grounds given', () => {
    const { unmount } = renderThemed(row({}, { defaultValue: 'one', variant: 'tonal' }))
    expect(platform.painted('root').backgroundColor).not.toBe('transparent')
    expect(platform.painted('root')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { borderTopLeftRadius: 999 },
        native: { borderRadius: 999 },
      })
    )
    unmount()
    const grounds = renderThemed(
      row({ bg: 'secondary', selectedBg: 'paper', borderRadius: 'md' }, { defaultValue: 'two' })
    )
    expect(platform.painted('root')).toMatchObject({
      backgroundColor: hex(background.secondary),
      ...platform.select<Record<string, unknown>>({
        web: { borderTopLeftRadius: 8 },
        native: { borderRadius: 8 },
      }),
    })
    grounds.unmount()
    renderThemed(row({ selectedBg: 'paper' }, { defaultValue: 'one' }))
    expect(platform.painted('root')).toMatchObject({ backgroundColor: hex(background.paper) })
  })

  it('outlines the selected enclosed tab in the accent, open on the side of the divider', () => {
    const { unmount } = renderThemed(row({}, { defaultValue: 'one', variant: 'enclosed' }))
    expect(platform.painted('root')).toMatchObject({
      borderTopColor: hex(palette.primary.main),
      borderLeftColor: hex(palette.primary.main),
      borderBottomColor: transparent,
      borderTopLeftRadius: 4,
      borderBottomLeftRadius: 0,
    })
    unmount()
    const column = renderThemed(
      row({}, { defaultValue: 'one', variant: 'enclosed', orientation: 'vertical' })
    )
    expect(platform.painted('root')).toMatchObject({
      borderTopColor: hex(palette.primary.main),
      ...platform.select<Record<string, unknown>>({
        web: { borderStartStartRadius: 4, borderEndStartRadius: 4 },
        native: {
          borderTopStartRadius: 4,
          borderBottomStartRadius: 4,
          borderEndColor: 'transparent',
        },
      }),
    })
    column.unmount()
    // Without a divider, the selected tab stands out by its ground alone.
    renderThemed(row({}, { defaultValue: 'one', variant: 'enclosed', hasDivider: false }))
    expect(platform.painted('root')).toMatchObject({
      backgroundColor: hex(background.paper),
      borderTopColor: transparent,
    })
  })

  it('shares the width of a full-width row, and a column keeps its own padding', () => {
    const { unmount } = renderThemed(row({ size: 'lg' }, { fullWidth: true }))
    expect(platform.painted('root')).toMatchObject({ flexGrow: 1, flexShrink: 1 })
    unmount()
    renderThemed(row({ size: 'sm' }, { orientation: 'vertical' }))
    expect(platform.painted('one')).toMatchObject({ paddingTop: 4 })
  })

  it('presses: onClick, then it is selected; a disabled tab neither', () => {
    const onClick = vi.fn()
    const onChange = vi.fn()
    const { unmount } = renderThemed(row({ onClick }, { onChange }))
    platform.press('one')
    expect(onClick).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith('one')
    unmount()
    onClick.mockClear()
    onChange.mockClear()
    renderThemed(row({ onClick, disabled: true }, { onChange }))
    expect(platform.hostProps('one')['aria-disabled']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    expect(platform.hostProps('one').disabled).toBe(
      platform.select({ web: undefined, native: true })
    )
    platform.press('one')
    expect(onClick).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
    // A disabled tab is not selected by its focus either.
    platform.focus('one')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('selects by its focus with shouldSelectOnFocus, once', () => {
    const onChange = vi.fn()
    renderThemed(row({}, { onChange, shouldSelectOnFocus: true, defaultValue: 'one' }))
    platform.focus('one')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('is a link with href: an anchor on the web, opened by the system on a phone', () => {
    renderThemed(row({ href: '/one' }, { as: 'nav' }))
    expect(platform.hostName('one')).toBe(platform.select({ web: 'a', native: 'Pressable' }))
    expect(platform.hostProps('one').role).toBe(platform.select({ web: undefined, native: 'link' }))
    platform.press('one')
    expect(platform.opened()).toEqual(['/one'])
  })

  it('takes a title, an id from its row, and its own attributes', () => {
    renderThemed(row({ title: 'The first', 'aria-describedby': 'hint' } as Partial<TabProps>))
    expect(platform.hostProps('one').title).toBe(
      platform.select({ web: 'The first', native: undefined })
    )
    expect(platform.hostProps('one')['aria-describedby']).toBe('hint')
    expect(String(platform.hostProps('one').id)).toMatch(/-tab-one$/)
  })

  describe('its menu', () => {
    const rename = vi.fn()
    const actions = {
      contextMenuItems: [
        { value: 'rename', label: 'Rename', onClick: rename },
        { value: 'delete', label: 'Delete' },
      ],
      contextMenuLabel: 'One actions',
    }
    const isOpen = () => screen.queryByText('Rename') !== null

    it("gives it a button beside the tab: the pointer's on the web, a named button on the selected tab on a phone", () => {
      renderThemed(row({ ...actions, closeLabel: 'Close One' }, { defaultValue: 'one' }))
      expect(platform.hostProps('menu-button')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { 'aria-hidden': 'true', tabindex: '-1' },
          native: { 'aria-label': 'One actions', disabled: false },
        })
      )
      expect(platform.hostProps('menu-button')['aria-label']).toBe(
        platform.select({ web: undefined, native: 'One actions' })
      )
      expect(platform.hostProps('one')['aria-haspopup']).toBe(
        platform.select({ web: 'menu', native: undefined })
      )
      expect(platform.hostProps('one')['aria-keyshortcuts']).toBe(
        platform.select({ web: 'Delete Shift+F10', native: undefined })
      )
      expect(platform.hostProps('two')['aria-haspopup']).toBeUndefined()
    })

    it('leaves the button unseen on a tab that is not selected, and unpressed on a phone', () => {
      renderThemed(row(actions, { defaultValue: 'two' }))
      expect(platform.painted('menu-button')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { visibility: 'hidden' },
          native: { opacity: 0 },
        })
      )
      expect(platform.hostProps('menu-button')['aria-hidden']).toBe(
        platform.select<unknown>({ web: 'true', native: true })
      )
    })

    it('opens from its button, and closes by Escape (the back button) with the focus back on the tab', () => {
      renderThemed(row(actions, { defaultValue: 'one' }))
      expect(isOpen()).toBe(false)
      platform.press('menu-button')
      expect(isOpen()).toBe(true)
      platform.select({
        web: () => expect(document.activeElement?.textContent).toBe('Rename'),
        native: () => {},
      })()
      overlay.escape()
      expect(isOpen()).toBe(false)
      platform.select({
        web: () => expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'One' })),
        native: () => {},
      })()
    })

    it('opens by a right click on the web, a long press on a phone, where it was asked for', () => {
      renderThemed(row(actions, { defaultValue: 'one' }))
      overlay.contextPress('one', { top: 120, left: 40 })
      expect(isOpen()).toBe(true)
    })

    it('opens from the focused tab with Shift+F10 or the context-menu key, on the web', () => {
      platform.select({
        web: () => {
          renderThemed(row(actions, { defaultValue: 'one' }))
          const tab = screen.getByRole('tab', { name: 'One' })
          tab.focus()
          expect(fireEvent.keyDown(tab, { key: 'F10', shiftKey: true })).toBe(false)
          expect(isOpen()).toBe(true)
          expect(document.activeElement?.textContent).toBe('Rename')
          fireEvent.click(screen.getByText('Rename'))
          expect(rename).toHaveBeenCalledOnce()
          expect(isOpen()).toBe(false)
          expect(document.activeElement).toBe(tab)
          fireEvent.keyDown(tab, { key: 'ContextMenu' })
          expect(isOpen()).toBe(true)
        },
        native: () => {},
      })()
    })

    it('keeps the tablist to its tabs, the menu drawn after it, on the web', () => {
      renderThemed(row(actions, { defaultValue: 'one' }))
      platform.press('menu-button')
      platform.select({
        web: () => {
          const list = screen.getByRole('tablist')
          const announced = [
            ...list.querySelectorAll('button, a, input, [tabindex], [role="menu"]'),
          ].filter(
            (element) =>
              element.getAttribute('role') !== 'tab' && !element.closest('[aria-hidden="true"]')
          )
          expect(announced).toEqual([])
          expect(list.contains(screen.getByRole('menu', { name: 'One actions' }))).toBe(false)
        },
        native: () => {},
      })()
    })

    it('has no menu with no rows', () => {
      renderThemed(row({ contextMenuItems: [] }, { defaultValue: 'one' }))
      expect(screen.queryByTestId('menu-button')).toBeNull()
      overlay.contextPress('one', { top: 120, left: 40 })
      expect(screen.queryByRole('menu')).toBeNull()
    })
  })

  it("closes by its button: the pointer's alone on the web, a named button on a phone", () => {
    const onTabClose = vi.fn()
    renderThemed(row({ closeLabel: 'Close One' }, { onTabClose, defaultValue: 'two' }))
    expect(platform.hostProps('close')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-hidden': 'true', tabindex: '-1' },
        // On a tab that is not selected it is unseen, neither pressed nor read.
        native: { 'aria-label': 'Close One', 'aria-hidden': true, disabled: true },
      })
    )
    expect(platform.hostProps('close')['aria-label']).toBe(
      platform.select({ web: undefined, native: 'Close One' })
    )
    expect(platform.hostProps('one')['aria-keyshortcuts']).toBe(
      platform.select({ web: 'Delete', native: undefined })
    )
    expect(platform.painted('close')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { visibility: 'hidden' },
        native: { opacity: 0 },
      })
    )
    platform.press('close')
    expect(onTabClose).toHaveBeenCalledWith('one')
  })

  // On a phone a 16 point button beside a tab is pressed over a fingertip: a box 44 points wide round its
  // icon, which draws nothing until pressed, so the two never take each other's presses; and 44 tall.
  it('gives the close button and the menu button a fingertip to press on a phone, their icons as drawn', () => {
    renderThemed(
      row(
        {
          closeLabel: 'Close One',
          contextMenuItems: [{ label: 'Rename' }],
          contextMenuLabel: 'Do',
        },
        { defaultValue: 'one' }
      )
    )
    const icon = 16
    for (const id of ['close', 'menu-button']) {
      platform.select({
        web: () => {},
        native: () => expect(platform.painted(id)).toMatchObject({ width: 44, height: icon }),
      })()
      expect(platform.pressArea(id, platform.select({ web: icon, native: 44 }), icon)).toEqual(
        platform.select({ web: { width: icon, height: icon }, native: { width: 44, height: 44 } })
      )
    }
  })

  it("keeps the close button as it is with shouldAnnounceClose, and puts a Close row in the tab's menu", () => {
    const onTabClose = vi.fn()
    renderThemed(
      row(
        { closeLabel: 'Close One' },
        { defaultValue: 'one', shouldAnnounceClose: true, onTabClose }
      )
    )
    expect(platform.hostProps('close')['aria-label']).toBe(
      platform.select({ web: undefined, native: 'Close One' })
    )
    expect(platform.hostProps('close')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'true', native: undefined })
    )
    // A closable tab has a menu of its Close row alone, and no button that opens it.
    expect(screen.queryByTestId('menu-button')).toBeNull()
    expect(platform.hostProps('one')['aria-haspopup']).toBe(
      platform.select({ web: 'menu', native: undefined })
    )
    expect(platform.hostProps('one')['aria-keyshortcuts']).toBe(
      platform.select({ web: 'Delete Shift+F10', native: undefined })
    )
    overlay.contextPress('one', { top: 120, left: 40 })
    expect(screen.queryByText('Rename')).toBeNull()
    expect(screen.getByText('Close One')).toBeTruthy()
    // A row is chosen by a click on the web; a phone's rows are its menu's own.
    platform.select({
      web: () => fireEvent.click(screen.getByText('Close One')),
      native: () => {},
    })()
    expect(onTabClose).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
  })

  it('shows the close button of the selected tab, and leaves the others unseen', () => {
    const { unmount } = renderThemed(row({ closeLabel: 'Close One' }, { defaultValue: 'one' }))
    expect(platform.painted('close')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { visibility: 'visible' },
        native: { opacity: 1 },
      })
    )
    unmount()
    renderThemed(row({ closeLabel: 'Close One' }, { shouldAnnounceClose: true }))
    expect(platform.painted('close')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { visibility: 'hidden' },
        native: { opacity: 0 },
      })
    )
  })

  it('closes the focused tab by Delete and by a middle click, on the web', () => {
    const onTabClose = vi.fn()
    renderThemed(row({ closeLabel: 'Close One' }, { onTabClose }))
    platform.key('one', 'Delete')
    platform.select({
      web: () => {
        const tab = screen.getByTestId('one')
        fireEvent.mouseDown(tab, { button: 1 })
        fireEvent(tab, new MouseEvent('auxclick', { bubbles: true, button: 1 }))
      },
      native: () => {},
    })()
    expect(onTabClose).toHaveBeenCalledTimes(platform.select({ web: 2, native: 0 }))
  })

  it('must be inside Tabs', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderThemed(<Tab label="Alone" />)).toThrow('A Tab must be inside Tabs.')
  })

  it("takes its own look over its row's, its row's over the theme's", () => {
    const themes = defineThemes(
      { dark: darkTheme },
      {
        Tab: {
          defaultProps: {
            color: 'error',
            textColor: 'secondary',
            size: 'sm',
            selectedBg: 'paper',
            isWrapped: true,
            bg: 'secondary',
            borderRadius: 'md',
          } as const,
        },
      }
    )
    const { unmount } = renderThemed(row({}, { defaultValue: 'two' }), themes.dark)
    expect(platform.painted('root')).toMatchObject({
      backgroundColor: hex(background.secondary),
      ...platform.select<Record<string, unknown>>({
        web: { borderTopLeftRadius: 8 },
        native: { borderRadius: 8 },
      }),
    })
    expect(platform.painted('one')).toMatchObject({ paddingLeft: sidePadding('sm') })
    unmount()
    renderThemed(
      row(
        {},
        {
          defaultValue: 'one',
          color: 'info',
          textColor: 'primary',
          size: 'lg',
          selectedBg: 'default',
        }
      ),
      themes.dark
    )
    expect(platform.painted('root')).toMatchObject({ backgroundColor: hex(background.default) })
    expect(platform.painted('one')).toMatchObject({ paddingLeft: sidePadding('lg') })
  })
})
