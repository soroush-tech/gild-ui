import { act, fireEvent, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { overlay } from '../../../test/overlay'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { written } from '../../../test/written'
import { Direction, StyleSheet } from '../..'
import { ThemeProvider } from '../../ThemeProvider'
import { View } from '../../View'
import { FabMenuItem } from '../FabMenuItem'
import { FabMenu, type FabMenuProps } from '.'

const px = (length: string | number) => Number.parseFloat(String(length))

/** What the web's engine has written; a phone writes no rule. */
const writtenOnWeb = () =>
  platform.select({ web: written, native: () => ({ rules: 0, elements: 0 }) })()

/** The classes of the element of a test id on the web; a phone has none. */
const classesOf = (testId: string) =>
  platform.select({ web: () => screen.getByTestId(testId).className, native: () => '' })()
const lower = (color: string) => color.toLowerCase()
const step = px(darkTheme.space[1])
const { tight } = StyleSheet.create({ tight: { marginTop: 4 } })

/** The test id of the element the keyboard's focus is on: none on a phone, whose focus is the screen reader's. */
const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined
const onWeb = <T,>(value: T) => platform.select<T | undefined>({ web: value, native: undefined })

const actions = (
  <>
    <FabMenuItem data-testid="document" icon={<span data-testid="document-icon" />}>
      Document
    </FabMenuItem>
    <FabMenuItem data-testid="folder">Folder</FabMenuItem>
    <FabMenuItem data-testid="upload" disabled>
      Upload
    </FabMenuItem>
    <FabMenuItem data-testid="import">Import</FabMenuItem>
  </>
)

const ui = (props: Partial<FabMenuProps> = {}, children: ReactNode = actions) => (
  <FabMenu
    aria-label="Create"
    data-testid="trigger"
    slotProps={{ root: { 'data-testid': 'root' }, list: { 'data-testid': 'list' } }}
    {...props}
  >
    {children}
  </FabMenu>
)

/** A tree rendered again, in the theme `renderThemed` gave it. */
const themed = (node: ReactNode) => <ThemeProvider theme={darkTheme}>{node}</ThemeProvider>

const middle = { top: 430, left: 780, width: 40, height: 40 }

/**
 * The trigger at `trigger` in a window of `window`, and the list `list` big, its content `content` tall:
 * the web reads its box and its scroll height, a phone measures its view (as big as its content).
 */
const lay = ({
  trigger = middle,
  list = { width: 300, height: 160 },
  content = list.height,
  window = { width: 1600, height: 900 },
}: {
  trigger?: typeof middle
  list?: { width: number; height: number }
  content?: number
  window?: { width: number; height: number }
} = {}) => {
  overlay.placeHost('trigger', trigger)
  overlay.placeHost('list', { top: 0, left: 0, width: list.width, height: content })
  platform.select({
    web: () =>
      Object.defineProperty(screen.getByTestId('list'), 'scrollHeight', {
        configurable: true,
        value: content,
      }),
    native: () => {},
  })()
  // A window of another size is measured against: one a pixel taller first, so it changes each time.
  platform.resizeWindow({ ...window, height: window.height + 1 })
  platform.resizeWindow(window)
}

/** The list's place against the trigger, as drawn. */
const placeOf = () => {
  const painted = platform.painted('list')
  const keys = [
    'flexDirection',
    'top',
    'bottom',
    'insetInlineStart',
    'insetInlineEnd',
    'marginTop',
    'marginBottom',
    'marginInlineStart',
    'marginInlineEnd',
    'alignItems',
  ]
  // The web computes every property: an edge left alone is `auto`, a margin `0`.
  const isSet = (key: string, value: unknown) =>
    value !== undefined && value !== 'auto' && !(key.startsWith('margin') && value === 0)
  return Object.fromEntries(
    keys.map((key) => [key, painted[key]] as const).filter(([key, value]) => isSet(key, value))
  )
}

afterEach(() => {
  overlay.setLtr()
  platform.resizeWindow()
})

describe('FabMenu', () => {
  describe('the trigger', () => {
    it('is a circular fab named by its aria-label, a disclosure with its actions closed', () => {
      renderThemed(ui())
      expect(platform.hostName('trigger')).toBe(
        platform.select({ web: 'button', native: 'Pressable' })
      )
      expect(platform.hostProps('trigger')).toMatchObject({ 'aria-label': 'Create' })
      expect(String(platform.hostProps('trigger')['aria-expanded'])).toBe('false')
      expect(platform.hostProps('trigger')['aria-controls']).toBeUndefined()
    })

    it('is extended and named by its label, when it has one', () => {
      renderThemed(ui({ label: 'New', icon: <span data-testid="add" /> }))
      expect(platform.textOf('trigger')).toBe('New')
      expect(platform.hostProps('trigger')['aria-label']).toBeUndefined()
      expect(screen.getByTestId('add')).toBeTruthy()
    })

    it('opens its actions on a press, says what they are, and closes them on a second', () => {
      const onOpen = vi.fn()
      const onClose = vi.fn()
      renderThemed(ui({ onOpen, onClose }))
      platform.press('trigger')
      expect(String(platform.hostProps('trigger')['aria-expanded'])).toBe('true')
      // A phone's views have no use for it, and the platform lets it be.
      expect(platform.hostProps('trigger')['aria-controls']).toBe(platform.hostProps('list').id)
      expect(onOpen).toHaveBeenCalledOnce()
      platform.press('trigger')
      expect(String(platform.hostProps('trigger')['aria-expanded'])).toBe('false')
      expect(onClose).toHaveBeenCalledOnce()
    })

    it('turns its own icon to its close one while open, before its label', () => {
      const icons = {
        label: 'New',
        icon: <span data-testid="add" />,
        closeIcon: <span data-testid="close" />,
      }
      renderThemed(ui({ ...icons, defaultOpen: false }))
      expect(screen.getByTestId('add')).toBeTruthy()
      platform.press('trigger')
      expect(screen.getByTestId('close')).toBeTruthy()
      expect(screen.queryByTestId('add')).toBeNull()
      expect(platform.textOf('trigger')).toBe('New')
    })
  })

  describe('open state', () => {
    it('is its owner when it is given isOpen', () => {
      const onOpen = vi.fn()
      renderThemed(ui({ isOpen: false, onOpen }))
      platform.press('trigger')
      expect(onOpen).toHaveBeenCalledOnce()
      expect(String(platform.hostProps('trigger')['aria-expanded'])).toBe('false')
    })

    it('can start open', () => {
      renderThemed(ui({ defaultOpen: true }))
      expect(String(platform.hostProps('trigger')['aria-expanded'])).toBe('true')
    })
  })

  describe('its actions', () => {
    it('are the children of a fragment, however it is nested, and nothing that is not an element', () => {
      renderThemed(
        ui(
          { defaultOpen: true },
          <>
            {false}
            <>
              <FabMenuItem data-testid="first">First</FabMenuItem>
              {null}
            </>
            Stray text
            <FabMenuItem data-testid="second">Second</FabMenuItem>
          </>
        )
      )
      expect(platform.textOf('list')).toBe('FirstSecond')
    })

    it('are extended fabs of the trigger size, secondary unless given a color', () => {
      renderThemed(
        ui(
          { defaultOpen: true, size: 'lg' },
          <>
            <FabMenuItem data-testid="plain">Plain</FabMenuItem>
            <FabMenuItem data-testid="red" color="error">
              Red
            </FabMenuItem>
          </>
        )
      )
      expect(platform.painted('plain')).toMatchObject({
        backgroundColor: lower(darkTheme.palette.secondary.main),
        height: px(darkTheme.avatar.lg),
      })
      expect(platform.painted('red')).toMatchObject({
        backgroundColor: lower(darkTheme.palette.error.main),
      })
    })

    it('runs one chosen, closes the menu and gives the focus back to the trigger on the web', () => {
      const onClick = vi.fn()
      const onClose = vi.fn()
      renderThemed(
        ui(
          { onClose },
          <FabMenuItem data-testid="document" onClick={onClick}>
            Document
          </FabMenuItem>
        )
      )
      platform.press('trigger')
      // A phone's test gives the action its view, which the menu keeps.
      overlay.placeHost('document', { top: 0, left: 0, width: 0, height: 0 })
      platform.focus('document')
      platform.press('document')
      expect(onClick).toHaveBeenCalledOnce()
      expect(onClose).toHaveBeenCalledOnce()
      expect(String(platform.hostProps('trigger')['aria-expanded'])).toBe('false')
      expect(focused()).toBe(onWeb('trigger'))
    })
  })

  describe('closing from outside', () => {
    it('closes on a press anywhere but in it, on the web, and listens only while open', () => {
      const onClose = vi.fn()
      renderThemed(ui({ onClose }))
      overlay.pressOutside()
      expect(onClose).not.toHaveBeenCalled()
      platform.press('trigger')
      overlay.pressOutside()
      expect(onClose).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    })
  })

  describe('keys, on the web', () => {
    it('closes on Escape and gives the focus back to the trigger, and lets Escape be while closed', () => {
      const onClose = vi.fn()
      renderThemed(ui({ onClose }))
      platform.key('trigger', 'Escape')
      expect(onClose).not.toHaveBeenCalled()
      platform.press('trigger')
      platform.focus('folder')
      platform.key('folder', 'Escape')
      expect(onClose).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
      expect(focused()).toBe(onWeb('trigger'))
    })

    it('opens on an arrow of its axis from the trigger, and not on other keys', () => {
      renderThemed(ui())
      platform.key('trigger', 'Home')
      platform.key('trigger', 'ArrowLeft')
      expect(String(platform.hostProps('trigger')['aria-expanded'])).toBe('false')
      platform.key('trigger', 'ArrowUp')
      expect(String(platform.hostProps('trigger')['aria-expanded'])).toBe(
        platform.select({ web: 'true', native: 'false' })
      )
    })

    it('walks the actions and the trigger as they are drawn, passing over one that is off', () => {
      renderThemed(ui())
      platform.press('trigger')
      platform.focus('trigger')
      platform.key('trigger', 'ArrowUp')
      expect(focused()).toBe(onWeb('import'))
      platform.key('import', 'ArrowUp')
      expect(focused()).toBe(onWeb('folder'))
      platform.key('folder', 'Home')
      expect(focused()).toBe(onWeb('document'))
      platform.key('document', 'End')
      expect(focused()).toBe(onWeb('trigger'))
      expect(platform.hostProps('root').onKeyDown).toBeUndefined()
    })

    it('leaves the keys pressed on an element of the app inside it to that element', () => {
      renderThemed(
        ui(
          {},
          <>
            {actions}
            <View data-testid="field" />
          </>
        )
      )
      platform.press('trigger')
      // A key that is not held back is the browser's: `fireEvent` tells it by returning `true`.
      const kept = (testId: string, key: string) =>
        fireEvent.keyDown(screen.getByTestId(testId), { key })
      expect(['ArrowUp', 'ArrowDown', 'Home', 'End'].map((key) => kept('field', key))).toEqual([
        true,
        true,
        true,
        true,
      ])
      expect(focused()).toBeUndefined()
      expect(kept('folder', 'ArrowUp')).toBe(platform.select({ web: false, native: true }))
      expect(kept('folder', 'Enter')).toBe(true)
    })
  })

  describe('where the actions go', () => {
    it('is up from the trigger, along its end, a space step clear of it, until measured', () => {
      renderThemed(ui())
      expect(placeOf()).toEqual({
        flexDirection: 'column',
        bottom: '100%',
        marginBottom: step,
        insetInlineEnd: 0,
        alignItems: 'flex-end',
      })
      expect(platform.painted('list')).toMatchObject({ position: 'absolute', gap: step })
    })

    it('goes down along its start when it is told', () => {
      renderThemed(ui({ direction: 'down', align: 'start' }))
      expect(placeOf()).toEqual({
        flexDirection: 'column',
        top: '100%',
        marginTop: step,
        insetInlineStart: 0,
        alignItems: 'flex-start',
      })
    })

    it('is a row beside the trigger, level with it, to its start for left and its end for right', () => {
      const { rerender } = renderThemed(ui({ direction: 'left' }))
      expect(placeOf()).toEqual({
        flexDirection: 'row',
        top: 0,
        bottom: 0,
        insetInlineEnd: '100%',
        marginInlineEnd: step,
        alignItems: 'center',
      })
      rerender(themed(ui({ direction: 'right' })))
      expect(placeOf()).toMatchObject({ insetInlineStart: '100%', marginInlineStart: step })
    })
  })

  describe('against the window', () => {
    it('keeps a row where it fits beside the trigger', () => {
      renderThemed(ui({ direction: 'left' }))
      lay()
      platform.press('trigger')
      expect(placeOf()).toMatchObject({ flexDirection: 'row' })
    })

    it('makes a row that is wider than the room beside it a column, above where there is more room', () => {
      renderThemed(ui({ direction: 'left' }))
      lay({ trigger: { ...middle, left: 200 } })
      platform.press('trigger')
      // The room toward the end is the larger: the column lines up with the start edge.
      expect(placeOf()).toEqual({
        flexDirection: 'column',
        bottom: '100%',
        marginBottom: step,
        insetInlineStart: 0,
        alignItems: 'flex-start',
      })
      // From the trigger's start edge to the window's end, less the room kept: 1600 - 200 - 16.
      expect(platform.painted('list').maxWidth).toBe(1384)
    })

    it('makes it a column below where there is more room below', () => {
      renderThemed(ui({ direction: 'right' }))
      lay({ trigger: { top: 40, left: 1300, width: 40, height: 40 } })
      platform.press('trigger')
      expect(placeOf()).toMatchObject({ flexDirection: 'column', top: '100%' })
    })

    it('goes back to the row when the window has room for it again, and keeps the column meanwhile', () => {
      renderThemed(ui({ direction: 'left' }))
      lay({ trigger: { ...middle, left: 200 } })
      platform.press('trigger')
      expect(placeOf()).toMatchObject({ flexDirection: 'column' })
      // Drawn as a column, the list is no row: what it measures now is not the row's width.
      lay({ trigger: { ...middle, left: 250 }, list: { width: 100, height: 400 } })
      expect(placeOf()).toMatchObject({ flexDirection: 'column' })
      lay({ trigger: { ...middle, left: 700 } })
      expect(placeOf()).toMatchObject({ flexDirection: 'row' })
    })

    it('measures a row again when its actions change in number', () => {
      const { rerender } = renderThemed(ui({ direction: 'left', defaultOpen: true }))
      lay({ trigger: { ...middle, left: 200 } })
      expect(placeOf()).toMatchObject({ flexDirection: 'column' })
      // One action left: the list is narrower, and the row it makes is measured as a row first.
      overlay.placeHost('list', { top: 0, left: 0, width: 100, height: 40 })
      rerender(
        themed(ui({ direction: 'left', defaultOpen: true }, <FabMenuItem>Only</FabMenuItem>))
      )
      expect(placeOf()).toMatchObject({ flexDirection: 'row' })
    })

    it('goes toward the side of the window with more room, or the align asked for', () => {
      renderThemed(ui({ defaultOpen: true }))
      lay({ trigger: { ...middle, left: 300 } })
      expect(placeOf()).toMatchObject({ insetInlineStart: 0, alignItems: 'flex-start' })
      lay({ trigger: { ...middle, left: 1300 } })
      expect(placeOf()).toMatchObject({ insetInlineEnd: 0, alignItems: 'flex-end' })
      // Along the end edge, toward the page's start: from the trigger's right edge to the window's left.
      expect(platform.painted('list').maxWidth).toBe(1324)
    })

    it('keeps the align of the theme wherever the trigger is', () => {
      const theme = {
        ...darkTheme,
        components: { FabMenu: { defaultProps: { align: 'end' as const } } },
      }
      renderThemed(ui({ defaultOpen: true }), theme)
      lay({ trigger: { ...middle, left: 300 } })
      expect(placeOf()).toMatchObject({ insetInlineEnd: 0, alignItems: 'flex-end' })
    })

    it('limits a column taller than the room it has on the web, where it scrolls; a phone lets it be', () => {
      renderThemed(ui({ defaultOpen: true }))
      lay({ trigger: { ...middle, top: 100 }, content: 400 })
      // 100 above the trigger, less the room kept and the step: 76.
      expect(platform.painted('list')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { maxHeight: 76, overflowY: 'auto', paddingTop: px(darkTheme.space[0.5]) },
          native: {},
        })
      )
      expect(platform.painted('list').maxHeight).toBe(
        platform.select({ web: 76, native: undefined })
      )
      lay({ trigger: { ...middle, top: 600 }, content: 400 })
      expect(platform.painted('list').maxHeight).toBe(
        platform.select({ web: 'none', native: undefined })
      )
    })

    it('follows the room it has through CSS variables on the web, writing no rule as it changes', () => {
      renderThemed(ui({ defaultOpen: true, align: 'end' }))
      lay({ trigger: { ...middle, top: 300 }, content: 1000 })
      const before = writtenOnWeb()
      const listClasses = classesOf('list')
      for (let step = 1; step <= 20; step += 1) {
        lay({
          trigger: { ...middle, top: 300 + step * 10 },
          content: 1000,
          window: { width: 1600 + step, height: 900 },
        })
      }
      expect(writtenOnWeb()).toEqual(before)
      expect(classesOf('list')).toBe(listClasses)
      // 500 above the trigger, less the room kept and the step; from its right edge to the window's left.
      expect(platform.painted('list')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { maxHeight: 476, maxWidth: 804, overflowY: 'auto' },
          native: { maxWidth: 804 },
        })
      )
    })

    it('takes no negative room', () => {
      renderThemed(ui({ defaultOpen: true, align: 'end' }))
      lay({ trigger: { top: -30, left: -30, width: 40, height: 40 }, content: 100 })
      expect(platform.painted('list').maxWidth).toBe(0)
    })

    it('keeps the side last measured as it closes, until another is asked for', () => {
      const { rerender } = renderThemed(ui({ direction: 'left' }))
      lay({ trigger: { ...middle, left: 200 } })
      platform.press('trigger')
      platform.press('trigger')
      expect(placeOf()).toMatchObject({ flexDirection: 'column' })
      rerender(themed(ui({ direction: 'right' })))
      expect(placeOf()).toMatchObject({ flexDirection: 'row', insetInlineStart: '100%' })
    })

    it('measures again on a scroll of the page, on the web', () => {
      renderThemed(ui({ direction: 'left', defaultOpen: true }))
      lay()
      expect(placeOf()).toMatchObject({ flexDirection: 'row' })
      overlay.placeHost('trigger', { ...middle, left: 200 })
      platform.select({
        web: () => act(() => void window.dispatchEvent(new Event('scroll'))),
        native: () => {},
      })()
      expect(placeOf().flexDirection).toBe(platform.select({ web: 'column', native: 'row' }))
    })
  })

  describe('right to left', () => {
    const rtl = (props: Partial<FabMenuProps> = {}) => <Direction dir="rtl">{ui(props)}</Direction>

    it('draws the layout of its direction: the start edge is the right', () => {
      overlay.setRtl()
      renderThemed(rtl({ defaultOpen: true }))
      lay({ trigger: { ...middle, left: 300 } })
      // Toward the end, the window's left, there is less room: the column lines up with the end edge.
      expect(placeOf()).toMatchObject({ insetInlineEnd: 0, alignItems: 'flex-end' })
      // From the trigger's left edge to the window's right: 1600 - 300 - 16.
      expect(platform.painted('list').maxWidth).toBe(1284)
    })

    it('measures the side a row goes to by its direction: left is the start, the window right', () => {
      overlay.setRtl()
      renderThemed(rtl({ direction: 'left', defaultOpen: true }))
      lay({ trigger: { ...middle, left: 60 } })
      expect(placeOf()).toMatchObject({ flexDirection: 'row' })
      lay({ trigger: { ...middle, left: 1300 } })
      expect(placeOf()).toMatchObject({ flexDirection: 'column' })
    })

    it('walks a row with its arrows the other way, on the web', () => {
      overlay.setRtl()
      renderThemed(rtl({ direction: 'left' }))
      lay()
      platform.press('trigger')
      platform.focus('trigger')
      // The row is drawn from the trigger toward the start, which is on the right.
      platform.key('trigger', 'ArrowRight')
      expect(focused()).toBe(onWeb('import'))
      platform.key('import', 'ArrowLeft')
      expect(focused()).toBe(onWeb('trigger'))
    })
  })

  describe('look and theme', () => {
    it('takes the color and the size of the trigger, and its defaults from the theme', () => {
      const theme = {
        ...darkTheme,
        components: {
          FabMenu: {
            defaultProps: {
              color: 'error' as const,
              size: 'lg' as const,
              direction: 'down' as const,
            },
          },
        },
      }
      const { unmount } = renderThemed(ui(), theme)
      expect(platform.painted('trigger')).toMatchObject({
        backgroundColor: lower(darkTheme.palette.error.main),
        height: px(darkTheme.avatar.lg),
      })
      expect(placeOf()).toMatchObject({ top: '100%' })
      unmount()
      renderThemed(ui({ color: 'secondary', size: 'sm', direction: 'up' }), theme)
      expect(platform.painted('trigger')).toMatchObject({
        backgroundColor: lower(darkTheme.palette.secondary.main),
        height: px(darkTheme.avatar.sm),
      })
      expect(placeOf()).toMatchObject({ bottom: '100%' })
    })

    it('takes its root and list looks from styleOverrides, and space props on its root', () => {
      const theme = {
        ...darkTheme,
        components: {
          FabMenu: { styleOverrides: { root: { paddingTop: 3 }, list: { paddingTop: 5 } } },
        },
      }
      renderThemed(ui({ m: 1 }), theme)
      expect(platform.painted('root')).toMatchObject({ paddingTop: 3 })
      expect(platform.painted('list')).toMatchObject({ paddingTop: 5 })
      expect(platform.painted('root')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { marginLeft: step },
          native: { margin: step },
        })
      )
    })

    it('puts style, class name and attributes on their slots, style winning over slotProps.root', () => {
      const { loose } = StyleSheet.create({ loose: { marginTop: 9 } })
      renderThemed(
        <FabMenu
          aria-label="Create"
          aria-describedby="hint"
          data-testid="trigger"
          style={tight}
          className="own"
          slotProps={{
            root: { 'data-testid': 'root', style: loose, className: 'slot' },
            list: { 'data-testid': 'list', 'aria-label': 'Actions' },
          }}
        >
          {actions}
        </FabMenu>
      )
      expect(platform.painted('root')).toMatchObject({ marginTop: 4 })
      expect(platform.hostProps('list')['aria-label']).toBe('Actions')
      // `data-*` and `aria-*` go to the trigger.
      expect(platform.hostProps('trigger')['aria-describedby']).toBe('hint')
      expect(screen.getByTestId('root').className).toEqual(
        platform.select<unknown>({ web: expect.stringContaining('slot own'), native: '' })
      )
    })
  })
})
