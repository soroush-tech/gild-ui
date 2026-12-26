import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { overlay } from '#root/test/overlay'
import { platform } from '#root/test/platform'
import { hostsOf, painted } from '#react-native-stand-in'
import { renderThemed } from '#root/test/render'
import { written } from '#root/test/written'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { MenuItem } from '../MenuItem'
import { ThemeProvider } from '../ThemeProvider'
import { StyleSheet } from '..'
import { Select, type SelectProps } from '.'

/** Renders under the dark theme, which a `rerender` keeps. */
const mount = (ui: ReactNode) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={darkTheme}>{children}</ThemeProvider>,
  })

const parts = {
  valueArea: { 'data-testid': 'area' },
  valueGhost: { 'data-testid': 'ghost' },
  value: { 'data-testid': 'value' },
  listbox: { 'data-testid': 'listbox' },
}

const field = (props: Partial<SelectProps> = {}) => (
  <Select aria-label="Fruit" placeholder="Pick" data-testid="field" slotProps={parts} {...props}>
    {/* A row with no value is no option: it is drawn as it is. */}
    <MenuItem data-testid="header" disabled>
      Fruits
    </MenuItem>
    <MenuItem value="apple" data-testid="apple">
      Apple
    </MenuItem>
    <MenuItem value="pear" data-testid="pear" disabled>
      Pear
    </MenuItem>
    <MenuItem value={3} data-testid="three" color="secondary">
      Three
    </MenuItem>
    {/* Text among the options is no option either. */}
    {'More soon'}
  </Select>
)

const isOpen = () => screen.queryByTestId('listbox') !== null

/** What the web's engine has written; a phone writes no rule. */
const writtenOnWeb = () =>
  platform.select({ web: written, native: () => ({ rules: 0, elements: 0 }) })()

/** An attribute of the web, or a prop of a phone's host, as a string. */
const attribute = (testId: string, name: string) => {
  const value = platform.hostProps(testId)[name]
  return value === undefined ? undefined : String(value)
}

/** The value the web alone has: `undefined` on a phone. */
const onWeb = <T,>(value: T) => platform.select<T | undefined>({ web: value, native: undefined })

const hex = (color: string) => color.toLowerCase()
const window = { top: 0, left: 0, width: 400, height: 800 }
const surface = { width: 200, height: 120 }
const trigger = { top: 100, left: 50, width: 160, height: 30 }

afterEach(() => {
  overlay.setLtr()
})

describe('Select', () => {
  it('is a combobox field showing its placeholder, its list closed', () => {
    mount(field())
    expect(platform.hostName('field')).toBe(platform.select({ web: 'div', native: 'Pressable' }))
    expect(attribute('field', 'role')).toBe('combobox')
    expect(attribute('field', 'aria-haspopup')).toBe('listbox')
    expect(attribute('field', 'aria-expanded')).toBe('false')
    expect(attribute('field', 'aria-label')).toBe('Fruit')
    expect(attribute('field', 'tabindex')).toBe(onWeb('0'))
    expect(platform.textOf('value')).toBe('Pick')
    // The ghost holds every label and the placeholder, so the field is as wide as the widest.
    expect(platform.textOf('ghost')).toBe('ApplePearThreePick')
    expect(attribute('ghost', 'aria-hidden')).toBe('true')
    expect(platform.painted('field')).toMatchObject({
      flexDirection: 'row',
      alignSelf: 'flex-start',
      borderColor: hex(darkTheme.palette.primary.light),
    })
    expect(platform.painted('ghost')).toMatchObject({ height: 0, opacity: 0 })
    expect(isOpen()).toBe(false)
  })

  it('opens on a press, highlights the first option, and chooses one on a press, which closes it', () => {
    const onChange = vi.fn()
    const onOpen = vi.fn()
    const onClose = vi.fn()
    mount(field({ onChange, onOpen, onClose }))
    platform.press('field')
    expect(onOpen).toHaveBeenCalledOnce()
    expect(isOpen()).toBe(true)
    expect(attribute('field', 'aria-expanded')).toBe('true')
    expect(attribute('field', 'aria-controls')).toBe(attribute('listbox', 'id'))
    expect(attribute('listbox', 'role')).toBe(platform.select({ web: 'listbox', native: 'list' }))
    expect(attribute('listbox', 'aria-label')).toBe('Fruit')
    expect(attribute('listbox', 'aria-multiselectable')).toBeUndefined()
    expect(attribute('apple', 'role')).toBe('option')
    expect(attribute('apple', 'aria-selected')).toBe('false')
    expect(attribute('field', 'aria-activedescendant')).toBe(attribute('apple', 'id'))
    // The field takes its accent while its list is open.
    expect(platform.painted('field').borderColor).toBe(hex(darkTheme.palette.primary.main))
    platform.press('three')
    expect(onChange).toHaveBeenCalledWith(3)
    expect(onClose).toHaveBeenCalledOnce()
    expect(isOpen()).toBe(false)
    expect(platform.textOf('value')).toBe('Three')
    // Open again, the chosen option is the highlighted one.
    platform.press('field')
    expect(attribute('three', 'aria-selected')).toBe('true')
    expect(attribute('field', 'aria-activedescendant')).toBe(attribute('three', 'id'))
    platform.press('field')
    expect(isOpen()).toBe(false)
  })

  it('keeps the list open with `multiple`, a press toggling an option, the labels joined', () => {
    const onChange = vi.fn()
    mount(field({ multiple: true, defaultValue: ['apple'], onChange }))
    expect(platform.textOf('value')).toBe('Apple')
    platform.press('field')
    expect(attribute('listbox', 'aria-multiselectable')).toBe('true')
    platform.press('three')
    expect(onChange).toHaveBeenLastCalledWith(['apple', 3])
    expect(isOpen()).toBe(true)
    expect(platform.textOf('value')).toBe('Apple, Three')
    platform.press('apple')
    expect(onChange).toHaveBeenLastCalledWith([3])
    expect(platform.textOf('value')).toBe('Three')
  })

  it('is controlled by `value` and `open`, asking through `onChange`, `onOpen` and `onClose`', () => {
    const onChange = vi.fn()
    const onOpen = vi.fn()
    const onClose = vi.fn()
    const { rerender } = mount(field({ value: 'apple', open: false, onChange, onOpen, onClose }))
    platform.press('field')
    expect(onOpen).toHaveBeenCalledOnce()
    expect(isOpen()).toBe(false)
    rerender(field({ value: 'apple', open: true, onChange, onOpen, onClose }))
    platform.press('three')
    expect(onChange).toHaveBeenCalledWith(3)
    expect(onClose).toHaveBeenCalledOnce()
    expect(isOpen()).toBe(true)
    expect(platform.textOf('value')).toBe('Apple')
  })

  it('shows `renderValue`, a line of no text without a placeholder, and no ghost with `autoWidth`', () => {
    const { unmount } = mount(field({ defaultValue: 'apple', renderValue: (v) => `<${v}>` }))
    expect(platform.textOf('value')).toBe('<apple>')
    unmount()
    mount(field({ placeholder: undefined, autoWidth: true }))
    expect(platform.textOf('value')).toBe('\u200b')
    expect(screen.queryByTestId('ghost')).toBeNull()
  })

  it('draws its variant, corners, ground, width and text colour', () => {
    const { unmount } = mount(
      field({ variant: 'outlined', borderRadius: 'md', fullWidth: true, textColor: 'secondary' })
    )
    expect(platform.painted('field')).toMatchObject({
      borderWidth: Number.parseFloat(String(darkTheme.borderWidths.thin)),
      borderRadius: Number.parseFloat(String(darkTheme.radii.md)),
      width: platform.select<unknown>({ web: '100%', native: '100%' }),
      backgroundColor: hex(darkTheme.background.terminal),
    })
    unmount()
    const { unmount: next } = mount(field({ variant: 'underline', borderRadius: 'md' }))
    expect(platform.painted('field')).toMatchObject({
      borderBottomWidth: Number.parseFloat(String(darkTheme.borderWidths.thin)),
      borderRadius: 0,
    })
    next()
    mount(field({ variant: 'text', bg: 'paper' }))
    expect(platform.painted('field')).toMatchObject({
      borderWidth: 0,
      backgroundColor: platform.select({ web: 'rgba(0, 0, 0, 0)', native: 'transparent' }),
    })
  })

  it('opens by default with `defaultOpen`, its value in the shape `multiple` asks for', () => {
    mount(field({ defaultOpen: true, multiple: true, defaultValue: 'apple' }))
    expect(isOpen()).toBe(true)
    expect(platform.textOf('value')).toBe('Pick')
  })

  it('sends its value with a form under `name` on the web, a list joined with commas', () => {
    const { container } = mount(
      field({ name: 'fruit', multiple: true, defaultValue: ['apple', 3] })
    )
    const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement | null
    expect(hidden?.name).toBe(onWeb('fruit'))
    expect(hidden?.value).toBe(onWeb('apple,3'))
  })

  it('takes the state of its FormControl: named by its label, described by its helper text', () => {
    mount(
      <FormControl error required size="sm">
        <FormLabel data-testid="label">Fruit</FormLabel>
        <Select data-testid="field">
          <MenuItem value="apple">Apple</MenuItem>
        </Select>
        <FormHelperText data-testid="help">Ripe ones</FormHelperText>
      </FormControl>
    )
    expect(attribute('field', 'aria-labelledby')).toBe(attribute('label', 'id'))
    expect(attribute('field', 'aria-describedby')).toBe(attribute('help', 'id'))
    expect(attribute('field', 'aria-invalid')).toBe('true')
    expect(attribute('field', 'aria-required')).toBe('true')
    expect(platform.painted('field').borderColor).toBe(hex(darkTheme.palette.error.main))
    // A phone's screen reader reads the label's text and the helper text with the field.
    expect(attribute('field', 'accessibilityLabel')).toBe(
      platform.select({ web: undefined, native: 'Fruit' })
    )
    expect(attribute('field', 'accessibilityHint')).toBe(
      platform.select({ web: undefined, native: 'Ripe ones' })
    )
  })

  it('opens nothing while disabled, faded and marked so', () => {
    const onOpen = vi.fn()
    mount(field({ disabled: true, onOpen }))
    expect(attribute('field', 'aria-disabled')).toBe('true')
    expect(platform.painted('field').opacity).toBe(0.5)
    platform.select({
      web: () => {
        platform.press('field')
        expect(attribute('field', 'tabindex')).toBe('-1')
        expect(onOpen).not.toHaveBeenCalled()
      },
      // The platform's pressable takes `disabled` itself, and calls nothing while it holds.
      native: () => expect(platform.hostProps('field').disabled).toBe(true),
    })()
  })

  it('is walked by the keys on the web: the arrows, Home, End, Enter, Space and Escape', () => {
    const onChange = vi.fn()
    const onOpen = vi.fn()
    mount(field({ onChange, onOpen }))
    platform.focus('field')
    platform.key('field', 'ArrowDown')
    // Enter on the field is the select's, not a press of it.
    expect(onOpen).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    if (platform.platform === 'native') {
      // A phone reports no keys: nothing opens.
      expect(isOpen()).toBe(false)
      return
    }
    expect(attribute('field', 'aria-activedescendant')).toBe(attribute('apple', 'id'))
    // The disabled option is passed over.
    platform.key('field', 'ArrowDown')
    expect(attribute('field', 'aria-activedescendant')).toBe(attribute('three', 'id'))
    platform.key('field', 'Home')
    expect(attribute('field', 'aria-activedescendant')).toBe(attribute('apple', 'id'))
    platform.key('field', 'End')
    platform.key('field', 'Enter')
    expect(onChange).toHaveBeenCalledWith(3)
    expect(isOpen()).toBe(false)
    platform.key('field', ' ')
    expect(isOpen()).toBe(true)
    expect(onOpen).toHaveBeenCalledTimes(2)
    overlay.escape()
    expect(isOpen()).toBe(false)
    // A key the select leaves is the browser's.
    platform.key('field', 'Tab')
    expect(isOpen()).toBe(false)
  })

  it('closes when the focus leaves the field on the web, on a press beside the list or the back button on a phone', () => {
    const onClose = vi.fn()
    mount(field({ onClose }))
    platform.press('field')
    platform.select({
      web: () => fireEvent.blur(screen.getByTestId('field'), { relatedTarget: document.body }),
      native: () => overlay.pressBackdrop(),
    })()
    expect(isOpen()).toBe(false)
    platform.press('field')
    platform.focus('field')
    overlay.escape()
    expect(isOpen()).toBe(false)
    expect(onClose).toHaveBeenCalledTimes(2)
    // A blur while closed closes nothing.
    platform.select({
      web: () => fireEvent.blur(screen.getByTestId('field'), { relatedTarget: document.body }),
      native: () => {},
    })()
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  // iOS draws no shadow outside a view that cuts off its content: a phone's surface draws the shadow and
  // does not clip, and the list cuts itself off to its corners. The web's surface clips, as before.
  it('draws the shadow on a surface that does not clip on a phone, the list cut off to its corners', () => {
    mount(field())
    platform.press('field')
    overlay.placeHost('field', trigger)
    overlay.layOutAround('listbox', { surface, layer: window })
    platform.select({
      web: () => {},
      native: () => {
        const paper = hostsOf('View').findLast((props) => painted(props).elevation === 8)!
        expect(painted(paper).overflow).toBeUndefined()
        expect(platform.painted('listbox')).toMatchObject({
          overflow: 'hidden',
          borderRadius: painted(paper).borderRadius,
        })
      },
    })()
  })

  it('places the list under the field, along its start edge', () => {
    mount(field())
    platform.press('field')
    overlay.placeHost('field', trigger)
    overlay.layOutAround('listbox', { surface, layer: window })
    expect(overlay.placedAround('listbox')).toMatchObject({ top: 130, left: 50 })
  })

  it('makes its list as wide as the field through a CSS variable on the web, writing no rule', () => {
    const { rerender } = mount(field({ open: false }))
    // The surface of the list, around it; its classes on the web (a phone has none).
    const paperClasses = () =>
      platform.select({
        web: () => (screen.getByTestId('listbox').parentElement as HTMLElement).className,
        native: () => '',
      })()
    // The list opens under a field `width` wide, and closes.
    const openAt = (width: number) => {
      rerender(field({ open: true }))
      overlay.placeHost('field', { ...trigger, width })
      overlay.layOutAround('listbox', { surface, layer: window })
      const classes = paperClasses()
      rerender(field({ open: false }))
      return classes
    }
    const firstClasses = openAt(100)
    const before = writtenOnWeb()
    for (let step = 1; step <= 20; step += 1) expect(openAt(100 + step * 5)).toBe(firstClasses)
    expect(writtenOnWeb()).toEqual(before)
    rerender(field({ open: true }))
    overlay.placeHost('field', { ...trigger, width: 240 })
    overlay.layOutAround('listbox', { surface, layer: window })
    const minWidth = () =>
      getComputedStyle(screen.getByTestId('listbox').parentElement as HTMLElement).minWidth
    expect(platform.select({ web: minWidth, native: () => '240px' })()).toBe('240px')
  })

  it('places the list along the right edge of the field, right to left', () => {
    mount(field())
    platform.press('field')
    overlay.setRtl()
    overlay.placeHost('field', { ...trigger, left: 150 })
    overlay.layOutAround('listbox', { surface, layer: window })
    expect(overlay.placedAround('listbox')).toMatchObject({ top: 130, left: 110 })
  })

  it("scrolls its list past the height the list's slot is given, by the theme or `slotProps`", () => {
    const { short } = StyleSheet.create({ short: { maxHeight: 90 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Select: { styleOverrides: { listbox: { maxHeight: 120 } } } }
    )
    const { unmount } = renderThemed(field({ defaultOpen: true }), themes.dark)
    // The list itself scrolls: the `ul` of the web, a phone's scroll view.
    expect(platform.hostName('listbox')).toBe(platform.select({ web: 'ul', native: 'ScrollView' }))
    expect(platform.painted('listbox')).toMatchObject({
      maxHeight: 120,
      ...platform.select<Record<string, unknown>>({ web: { overflowY: 'auto' }, native: {} }),
    })
    unmount()
    mount(field({ defaultOpen: true, slotProps: { listbox: { ...parts.listbox, style: short } } }))
    expect(platform.painted('listbox')).toMatchObject({ maxHeight: 90 })
  })

  it('renders NativeSelect with `native`: the browser select on the web, this list on a phone', () => {
    const onChange = vi.fn()
    mount(field({ native: true, defaultValue: 'apple', onChange }))
    expect(platform.hostName('field')).toBe(platform.select({ web: 'select', native: 'Pressable' }))
    platform.select({
      web: () => {
        fireEvent.change(screen.getByTestId('field'), { target: { value: '3' } })
        expect(onChange).toHaveBeenCalledWith(3)
      },
      native: () => {
        expect(platform.textOf('field')).toContain('Apple')
        platform.press('field')
        expect(attribute('field', 'aria-expanded')).toBe('true')
      },
    })()
  })
})
