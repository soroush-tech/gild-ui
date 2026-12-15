import { describe, it, expect, vi, afterEach } from 'vitest'
import { createRef, type ReactNode } from 'react'
import { act, fireEvent, screen } from '@testing-library/react'
import { renderWithTheme } from '../../utils/test/renderWithTheme'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { createTheme } from '@gild-ui/core/theme'
import { Button } from '../../Button'
import { MenuItem } from '../../MenuItem'
import { Tooltip } from '../../Tooltip'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { Menu, type MenuProps } from './Menu'
import { themeWith } from '../../utils/test/themeWith'
import { lastColor, overrides } from '../../utils/test/overrides'
import { describeMain } from '../../utils/test/describeMain'

const renderMenu = (props: Partial<MenuProps> = {}) =>
  renderWithTheme(
    <Menu trigger={<Button>main</Button>} {...props}>
      <MenuItem value="new">New branch...</MenuItem>
      <MenuItem value="checkout" disabled note="Coming later">
        Checkout...
      </MenuItem>
      <MenuItem value="rename">Rename...</MenuItem>
    </Menu>
  )

const trigger = () => screen.getByRole('button', { name: 'main' })
const row = (name: string) => screen.getByRole('menuitem', { name })

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Menu', () => {
  it('opens from a button inside a Tooltip, which hands the Menu its clone on to the button', () => {
    renderMenu({
      trigger: (
        <Tooltip title="More">
          <button type="button">main</button>
        </Tooltip>
      ),
    })
    // The tooltip names its child, as it does anywhere.
    const button = () => screen.getByRole('button', { name: 'More' })
    expect(button()).toHaveAttribute('aria-haspopup', 'menu')
    expect(button()).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(button())
    expect(button()).toHaveAttribute('aria-expanded', 'true')
    expect(button()).toHaveAttribute('aria-controls', screen.getByRole('menu').id)
    // Placed against the button, and named by it.
    expect(screen.getByRole('menu')).toHaveAccessibleName('More')
  })

  it('renders its trigger as a closed menu button', () => {
    renderMenu()
    expect(trigger()).toHaveAttribute('aria-haspopup', 'menu')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(trigger()).not.toHaveAttribute('aria-controls')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('opens on a click, named by its trigger, with the first enabled row focused', () => {
    const onOpen = vi.fn()
    renderMenu({ onOpen })
    fireEvent.click(trigger())
    const list = screen.getByRole('menu', { name: 'main' })
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(trigger()).toHaveAttribute('aria-controls', list.id)
    expect(row('New branch...')).toHaveFocus()
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it('closes when its trigger is pressed again', () => {
    const onClose = vi.fn()
    renderMenu({ onClose })
    fireEvent.click(trigger())
    fireEvent.click(trigger())
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'triggerClick')
    expect(trigger()).toHaveFocus()
  })

  it('opens with ArrowDown or ArrowUp on the trigger, and ignores other keys', () => {
    renderMenu()
    fireEvent.keyDown(trigger(), { key: 'Enter' })
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(fireEvent.keyDown(trigger(), { key: 'ArrowDown' })).toBe(false)
    expect(row('New branch...')).toHaveFocus()
    fireEvent.keyDown(row('New branch...'), { key: 'Escape' })
    fireEvent.keyDown(trigger(), { key: 'ArrowUp' })
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it("keeps the trigger's own ref", () => {
    const ref = createRef<HTMLButtonElement>()
    renderWithTheme(
      <Menu
        trigger={
          <button type="button" ref={ref}>
            main
          </button>
        }
      >
        <MenuItem>Row</MenuItem>
      </Menu>
    )
    expect(ref.current).toBe(trigger())
  })

  it("keeps the trigger's own click and key handlers", () => {
    const onClick = vi.fn()
    const onKeyDown = vi.fn()
    renderWithTheme(
      <Menu
        trigger={
          <Button onClick={onClick} onKeyDown={onKeyDown} id="branch">
            main
          </Button>
        }
      >
        <MenuItem>Row</MenuItem>
      </Menu>
    )
    expect(trigger()).toHaveAttribute('id', 'branch')
    fireEvent.keyDown(trigger(), { key: 'a' })
    fireEvent.click(trigger())
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('menu')).toHaveAttribute('aria-labelledby', 'branch')
  })

  it('closes on Escape and gives focus back to the trigger', () => {
    const onClose = vi.fn()
    renderMenu({ onClose })
    fireEvent.click(trigger())
    expect(fireEvent.keyDown(row('New branch...'), { key: 'Escape' })).toBe(false)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'escapeKey')
    expect(trigger()).toHaveFocus()
  })

  it('closes when a row is chosen, reporting its value, and gives focus back', () => {
    const onClose = vi.fn()
    const onSelect = vi.fn()
    renderMenu({ onClose, onSelect })
    fireEvent.click(trigger())
    fireEvent.click(row('Rename...'))
    expect(onSelect).toHaveBeenCalledWith('rename')
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'select')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger()).toHaveFocus()
  })

  it('closes when focus leaves it, without moving focus, and not when focus moves inside', () => {
    const onClose = vi.fn()
    renderWithTheme(
      <>
        <Menu trigger={<Button>main</Button>} onClose={onClose}>
          <MenuItem>Row</MenuItem>
        </Menu>
        <button type="button">Elsewhere</button>
      </>
    )
    fireEvent.click(trigger())
    fireEvent.blur(row('Row'), { relatedTarget: trigger() })
    expect(screen.getByRole('menu')).toBeInTheDocument()

    const elsewhere = screen.getByRole('button', { name: 'Elsewhere' })
    act(() => {
      elsewhere.focus()
    })
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'blur')
    expect(elsewhere).toHaveFocus()
  })

  it('does not close on blur while closed', () => {
    const onClose = vi.fn()
    renderMenu({ onClose })
    trigger().focus()
    trigger().blur()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('starts open with defaultOpen', () => {
    renderMenu({ defaultOpen: true })
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('in controlled mode, asks to open and close but leaves the state to its owner', () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    const { rerender } = renderWithTheme(
      <Menu trigger={<Button>main</Button>} isOpen={false} onOpen={onOpen} onClose={onClose}>
        <MenuItem>Row</MenuItem>
      </Menu>
    )
    fireEvent.click(trigger())
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    rerender(
      <Menu trigger={<Button>main</Button>} isOpen onOpen={onOpen} onClose={onClose}>
        <MenuItem>Row</MenuItem>
      </Menu>
    )
    fireEvent.keyDown(row('Row'), { key: 'Escape' })
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'escapeKey')
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('steps with Left and Right through onStep, swapped right to left', () => {
    const onStep = vi.fn()
    const { unmount } = renderMenu({ isOpen: true, onStep })
    expect(fireEvent.keyDown(row('New branch...'), { key: 'ArrowRight' })).toBe(false)
    fireEvent.keyDown(row('New branch...'), { key: 'ArrowLeft' })
    expect(onStep.mock.calls).toEqual([[1], [-1]])
    unmount()

    onStep.mockClear()
    renderWithTheme(
      <div dir="rtl">
        <Menu trigger={<Button>main</Button>} isOpen onStep={onStep}>
          <MenuItem>Row</MenuItem>
        </Menu>
      </div>
    )
    fireEvent.keyDown(row('Row'), { key: 'ArrowRight' })
    expect(onStep).toHaveBeenCalledWith(-1)
  })

  it('steps from inside a submenu: Right at a row with no submenu of its own, Left only after the submenu has closed', () => {
    const onStep = vi.fn()
    renderWithTheme(
      <Menu trigger={<Button>main</Button>} isOpen onStep={onStep}>
        <MenuItem submenu={[<MenuItem key="leaf">Leaf</MenuItem>]}>Parent</MenuItem>
      </Menu>
    )
    fireEvent.keyDown(row('Parent'), { key: 'ArrowRight' })
    // Right on a row that opens a submenu goes into it: the menu bar does not step.
    expect(onStep).not.toHaveBeenCalled()
    fireEvent.keyDown(row('Leaf'), { key: 'ArrowRight' })
    expect(onStep).toHaveBeenCalledWith(1)
    onStep.mockClear()
    fireEvent.keyDown(row('Leaf'), { key: 'ArrowLeft' })
    // Left closes the submenu and returns to its parent row - it is not a step.
    expect(onStep).not.toHaveBeenCalled()
    fireEvent.keyDown(row('Parent'), { key: 'ArrowLeft' })
    expect(onStep).toHaveBeenCalledWith(-1)
  })

  it('puts the style, class name and attributes of the root and paper slots on them', () => {
    renderMenu({
      isOpen: true,
      className: 'own',
      style: [false, overrides.second],
      slotProps: {
        root: { className: 'slot', style: overrides.first, 'data-mark': 'root' },
        paper: { className: 'sheet', style: overrides.first, 'aria-description': 'Branch actions' },
      },
    })
    const root = trigger().parentElement as HTMLElement
    const paper = screen.getByRole('menu').parentElement as HTMLElement
    expect(root).toHaveClass('slot', 'own')
    expect(root).toHaveAttribute('data-mark', 'root')
    // The style prop is the root's own channel and wins over slotProps.root.style.
    expect(lastColor(root)).toBe('rgb(4, 5, 6)')
    expect(paper).toHaveClass('sheet')
    expect(paper).toHaveAttribute('aria-description', 'Branch actions')
    expect(lastColor(paper)).toBe('rgb(1, 2, 3)')
  })

  it('puts slotProps.list on the list and on every submenu, and keeps the role, id and name of the menu', () => {
    // What a hand-written object may carry beyond its type: the menu's own wins.
    const list = {
      className: 'rows',
      style: overrides.first,
      'data-mark': 'list',
      'aria-description': 'Branch rows',
      'aria-label': 'Other',
      'aria-labelledby': 'other',
      id: 'other',
      role: 'group',
    }
    renderWithTheme(
      <Menu trigger={<Button>main</Button>} isOpen slotProps={{ list }}>
        <MenuItem submenu={[<MenuItem key="leaf">Leaf</MenuItem>]}>Parent</MenuItem>
      </Menu>
    )
    fireEvent.keyDown(row('Parent'), { key: 'ArrowRight' })
    const menus = screen.getAllByRole('menu')
    expect(menus).toHaveLength(2)
    for (const menu of menus) {
      expect(menu).toHaveClass('rows')
      expect(menu).toHaveAttribute('data-mark', 'list')
      expect(menu).toHaveAttribute('aria-description', 'Branch rows')
      expect(lastColor(menu)).toBe('rgb(1, 2, 3)')
      expect(menu).not.toHaveAttribute('id', 'other')
      expect(menu).not.toHaveAttribute('aria-labelledby', 'other')
    }
    expect(menus[0]).toHaveAccessibleName('main')
    expect(menus[1]).toHaveAccessibleName('Parent')
  })

  it('lets the aria-label of the menu win over slotProps.list, and the list name it when it has none', () => {
    const { unmount } = renderMenu({
      isOpen: true,
      'aria-label': 'Branch',
      slotProps: { list: { 'aria-label': 'Other' } },
    })
    expect(screen.getByRole('menu')).toHaveAccessibleName('Branch')
    unmount()
    renderMenu({ isOpen: true, slotProps: { list: { 'aria-label': 'Other' } } })
    // The trigger names it, whatever slotProps.list says.
    expect(screen.getByRole('menu')).toHaveAccessibleName('main')
  })

  it('hands the key events of its lists to onKeyDown after its own handling, and what it did stays done', () => {
    const calls: string[] = []
    const onClose = vi.fn(() => calls.push('close'))
    const onKeyDown = vi.fn((event: { key: string; defaultPrevented: boolean }) =>
      calls.push(`${event.key}:${event.defaultPrevented}`)
    )
    renderWithTheme(
      <Menu
        trigger={<Button>main</Button>}
        isOpen
        onClose={onClose}
        onKeyDown={(event) => {
          onKeyDown(event)
          event.preventDefault()
        }}
      >
        <MenuItem>One</MenuItem>
        <MenuItem>Two</MenuItem>
        <MenuItem submenu={[<MenuItem key="leaf">Leaf</MenuItem>]}>Parent</MenuItem>
      </Menu>
    )
    row('One').focus()
    // The menu moved focus first; the handler's preventDefault does not take it back.
    fireEvent.keyDown(row('One'), { key: 'ArrowDown' })
    expect(row('Two')).toHaveFocus()
    expect(calls).toEqual(['ArrowDown:true'])
    // Escape closes first (the menu asked), then the handler sees the key.
    calls.length = 0
    fireEvent.keyDown(row('Two'), { key: 'Escape' })
    expect(calls).toEqual(['close', 'Escape:true'])
    // A key in a submenu's list reaches it too.
    calls.length = 0
    fireEvent.keyDown(row('Parent'), { key: 'ArrowRight' })
    fireEvent.keyDown(row('Leaf'), { key: 'x' })
    expect(calls).toContain('x:false')
  })

  it('keeps one style as it is, and takes a null or undefined entry in a list', () => {
    renderMenu({ style: [null, undefined, overrides.first] })
    expect(lastColor(trigger().parentElement as HTMLElement)).toBe('rgb(1, 2, 3)')
  })

  it('leaves Left and Right alone without onStep', () => {
    renderMenu({ isOpen: true })
    expect(fireEvent.keyDown(row('New branch...'), { key: 'ArrowRight' })).toBe(true)
  })

  it('shows emptyLabel as one disabled row when it has no rows', () => {
    renderWithTheme(<Menu trigger={<Button>main</Button>} defaultOpen emptyLabel="Coming soon" />)
    expect(screen.getByRole('menuitem', { name: 'Coming soon' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
  })

  it('renders its rows from items, and shows emptyLabel for none', () => {
    const { unmount } = renderWithTheme(
      <Menu trigger={<Button>main</Button>} defaultOpen items={[{ value: 'cut', label: 'Cut' }]} />
    )
    expect(row('Cut')).toBeInTheDocument()
    unmount()
    renderWithTheme(
      <Menu trigger={<Button>main</Button>} defaultOpen items={[]} emptyLabel="None" />
    )
    expect(row('None')).toHaveAttribute('aria-disabled', 'true')
  })

  it('takes its own name with aria-label', () => {
    renderMenu({ defaultOpen: true, 'aria-label': 'Branch actions' })
    const list = screen.getByRole('menu', { name: 'Branch actions' })
    expect(list).not.toHaveAttribute('aria-labelledby')
  })

  it('hands color, textColor, size and dense to its rows', () => {
    renderMenu({ defaultOpen: true, textColor: 'secondary', size: 'sm', dense: true })
    expect(row('New branch...')).toHaveStyle({
      color: darkTheme.text.secondary,
      paddingTop: darkTheme.space[0.5],
    })
  })

  it('draws its surface on its layer with its elevation, and forwards className and data-testid', () => {
    renderMenu({
      defaultOpen: true,
      layer: 'drawer',
      elevation: 2,
      className: 'c',
      'data-testid': 'm',
    })
    const surface = screen.getByRole('menu').parentElement!
    expect(surface).toHaveStyle({
      position: 'fixed',
      zIndex: String(darkTheme.zOrder.drawer),
      boxShadow: darkTheme.shadows[2],
    })
    expect(screen.getByTestId('m')).toBe(screen.getByRole('menu'))
    expect(trigger().parentElement).toHaveClass('c')
    expect(trigger().parentElement).not.toHaveAttribute('data-testid')
  })

  it('takes an id for its list, which the trigger controls, and lets its own aria-* name it', () => {
    renderMenu({ defaultOpen: true, id: 'branch-menu', 'aria-labelledby': 'heading' } as object)
    const list = screen.getByRole('menu', { hidden: true })
    expect(list).toHaveAttribute('id', 'branch-menu')
    expect(list).toHaveAttribute('aria-labelledby', 'heading')
    expect(trigger()).toHaveAttribute('aria-controls', 'branch-menu')
  })

  describe('corners', () => {
    const surface = () => screen.getByRole('menu').parentElement

    it('is square by default, and takes a radius of its own', () => {
      const { unmount } = renderMenu({ defaultOpen: true })
      expect(surface()).toHaveStyle({ borderRadius: darkTheme.radii.sq })
      unmount()
      renderMenu({ defaultOpen: true, borderRadius: 'lg' })
      expect(surface()).toHaveStyle({ borderRadius: darkTheme.radii.lg })
    })

    it('is rounded as the theme rounds its surfaces, or by the radius the theme gives menus', () => {
      const rounded = createTheme(darkTheme, { defaults: { surfaceRadius: 'md' } })
      const { unmount } = renderWithTheme(
        <Menu trigger={<Button>main</Button>} defaultOpen>
          <MenuItem value="a">One</MenuItem>
        </Menu>,
        { wrapper: withTheme(rounded) }
      )
      expect(surface()).toHaveStyle({ borderRadius: darkTheme.radii.md })
      unmount()
      const own = themeWith({ Menu: { defaultProps: { borderRadius: 'sm' } } })
      renderWithTheme(
        <Menu trigger={<Button>main</Button>} defaultOpen>
          <MenuItem value="a">One</MenuItem>
        </Menu>,
        { wrapper: withTheme(own) }
      )
      expect(surface()).toHaveStyle({ borderRadius: darkTheme.radii.sm })
    })
  })

  describe('placement', () => {
    const rect = (top: number, left: number, width: number, height: number) =>
      ({ top, left, width, height, bottom: top + height, right: left + width }) as DOMRect

    const sizeSurface = (width: number, height: number) => {
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width)
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(height)
    }

    it('is hidden until placed, then sits under the trigger at its start edge', () => {
      sizeSurface(200, 100)
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
        rect(40, 100, 80, 24)
      )
      renderMenu({ defaultOpen: true })
      const surface = screen.getByRole('menu').parentElement!
      expect(surface).toHaveStyle({ top: '64px', left: '100px', visibility: 'visible' })
    })

    it("lines up with the trigger's end edge with align end", () => {
      sizeSurface(200, 100)
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
        rect(40, 300, 80, 24)
      )
      renderMenu({ defaultOpen: true, align: 'end' })
      expect(screen.getByRole('menu').parentElement).toHaveStyle({ left: '180px' })
    })

    it('flips above the trigger when there is no room below', () => {
      sizeSurface(200, 300)
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
        rect(window.innerHeight - 40, 100, 80, 24)
      )
      renderMenu({ defaultOpen: true })
      expect(screen.getByRole('menu').parentElement).toHaveStyle({
        top: `${window.innerHeight - 40 - 300}px`,
      })
    })

    it('follows the trigger on scroll and resize', () => {
      sizeSurface(200, 100)
      const getRect = vi
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockReturnValue(rect(40, 100, 80, 24))
      renderMenu({ defaultOpen: true })
      const surface = screen.getByRole('menu').parentElement!

      getRect.mockReturnValue(rect(20, 100, 80, 24))
      act(() => {
        window.dispatchEvent(new Event('scroll'))
      })
      expect(surface).toHaveStyle({ top: '44px' })

      getRect.mockReturnValue(rect(10, 120, 80, 24))
      act(() => {
        window.dispatchEvent(new Event('resize'))
      })
      expect(surface).toHaveStyle({ top: '34px', left: '120px' })
    })

    it('ignores a resize that lands after the list is gone', () => {
      const addListener = vi.spyOn(window, 'addEventListener')
      const { unmount } = renderMenu({ defaultOpen: true })
      const onResize = addListener.mock.calls.find(([type]) => type === 'resize')![1] as () => void
      unmount()
      expect(() => onResize()).not.toThrow()
    })

    it('stops following once closed', () => {
      renderMenu({ defaultOpen: true })
      fireEvent.keyDown(row('New branch...'), { key: 'Escape' })
      const getRect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      act(() => {
        window.dispatchEvent(new Event('resize'))
      })
      expect(getRect).not.toHaveBeenCalled()
    })
  })
})

const withTheme = (theme: Theme) =>
  function ThemedWrapper({ children }: { children: ReactNode }) {
    return <ThemeProvider theme={theme}>{children}</ThemeProvider>
  }

describe('Menu theme defaults', () => {
  it('takes its placement, surface and row look from theme.components.Menu.defaultProps', () => {
    const theme = themeWith({
      Menu: {
        defaultProps: {
          align: 'end',
          marginThreshold: 1,
          elevation: 2,
          layer: 'drawer',
          color: 'error',
          textColor: 'secondary',
          size: 'sm',
          dense: true,
        },
      },
    })
    renderWithTheme(
      <Menu trigger={<Button>main</Button>} defaultOpen>
        <MenuItem value="new">New branch...</MenuItem>
      </Menu>,
      { wrapper: withTheme(theme) }
    )
    expect(screen.getByRole('menu').parentElement).toHaveStyle({
      zIndex: String(darkTheme.zOrder.drawer),
      boxShadow: darkTheme.shadows[2],
    })
    expect(row('New branch...')).toHaveStyle({
      color: darkTheme.text.secondary,
      paddingTop: darkTheme.space[0.5],
    })
  })
})

describeMain(
  'Menu',
  (props) => (
    <Menu trigger={<Button>main</Button>} defaultOpen {...props}>
      <MenuItem>New</MenuItem>
    </Menu>
  ),
  {
    root: () => screen.getByRole('button', { name: 'main' }).parentElement!,
    main: () => screen.getByRole('menu'),
    hasId: true,
  }
)
