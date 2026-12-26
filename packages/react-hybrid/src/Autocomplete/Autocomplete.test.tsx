import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { call, hostsOf, painted } from '#react-native-stand-in'
import { overlay } from '#root/test/overlay'
import { platform } from '#root/test/platform'
import { StyleSheet } from '..'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { ThemeProvider } from '../ThemeProvider'
import { Autocomplete, type AutocompleteProps } from '.'

const CITIES = ['Berlin', 'Lisbon', 'Oslo', 'Rome']

const parts = {
  root: { 'data-testid': 'frame' },
  input: { 'data-testid': 'input' },
  popup: { 'data-testid': 'popup' },
  listbox: { 'data-testid': 'listbox' },
  option: { 'data-testid': 'option' },
  status: { 'data-testid': 'status' },
  tags: { 'data-testid': 'tags' },
  clearIndicator: { 'data-testid': 'clear' },
  popupIndicator: { 'data-testid': 'arrow' },
}

/** Renders under a theme (the dark one), which a `rerender` keeps. */
const mount = (ui: ReactNode, theme = darkTheme) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={theme}>{children}</ThemeProvider>,
  })

const field = (props: Partial<AutocompleteProps<string, boolean>> = {}) => (
  <Autocomplete
    options={CITIES}
    aria-label="City"
    noOptionsText="Nothing"
    slotProps={parts}
    {...(props as Partial<AutocompleteProps<string>>)}
  />
)

const isOpen = () => screen.queryByTestId('listbox') !== null

/** An attribute of the web, or a prop of a phone's host, as a string. */
const attribute = (testId: string, name: string) => {
  const value = platform.hostProps(testId)[name]
  return value === undefined ? undefined : String(value)
}

/** The text of the field: its value on the web, the prop of a phone's text input. */
const valueOf = () =>
  platform.select({
    web: () => (screen.getByTestId('input') as HTMLInputElement).value,
    native: () => platform.hostProps('input').value,
  })()

/** A press of the control named `label` (a chip's delete): a click on the web, a press on a phone. */
const pressNamed = (label: string) =>
  platform.select({
    web: () => {
      fireEvent.click(screen.getByLabelText(label))
    },
    native: () => {
      const host = hostsOf('Pressable').findLast((props) => props['aria-label'] === label)!
      act(() => {
        call(host, 'onPress', { nativeEvent: {}, isDefaultPrevented: () => false })
      })
    },
  })()

const hex = (color: string) => color.toLowerCase()

afterEach(() => {
  overlay.setLtr()
})

describe('Autocomplete', () => {
  it('is a combobox field in a frame, its list closed', () => {
    mount(field())
    expect(platform.hostName('input')).toBe(platform.select({ web: 'input', native: 'TextInput' }))
    expect(attribute('input', 'role')).toBe('combobox')
    expect(attribute('input', 'aria-expanded')).toBe('false')
    expect(attribute('input', 'aria-label')).toBe('City')
    expect(
      attribute('input', platform.select({ web: 'autocomplete', native: 'autoComplete' }))
    ).toBe('off')
    expect(platform.painted('frame')).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'wrap',
      borderColor: hex(darkTheme.palette.primary.light),
    })
    // The web's field inherits the frame's colour; a phone's is given it.
    expect(platform.painted('input').color).toBe(hex(darkTheme.palette.primary.main))
    expect(isOpen()).toBe(false)
  })

  it('narrows the list as it is typed in, and chooses an option on a press', () => {
    const onChange = vi.fn()
    const onInputChange = vi.fn()
    mount(field({ onChange, onInputChange }))
    platform.type('input', 'o')
    expect(onInputChange.mock.calls[0].slice(1)).toEqual(['o', 'input'])
    expect(isOpen()).toBe(true)
    expect(attribute('input', 'aria-expanded')).toBe('true')
    expect(attribute('input', 'aria-controls')).toBe(attribute('listbox', 'id'))
    expect(platform.textOf('listbox')).toBe('LisbonOsloRome')
    expect(attribute('listbox', 'role')).toBe(platform.select({ web: 'listbox', native: 'list' }))
    expect(attribute('listbox', 'aria-label')).toBe('City')
    // A press on an option reaches it while a phone's keyboard is up.
    expect(attribute('listbox', 'keyboardShouldPersistTaps')).toBe(
      platform.select({ web: undefined, native: 'handled' })
    )
    platform.type('input', 'Osl')
    expect(attribute('option', 'role')).toBe('option')
    expect(attribute('option', 'aria-selected')).toBe('false')
    platform.press('option')
    expect(onChange.mock.calls[0].slice(1)).toEqual(['Oslo', 'selectOption'])
    expect(valueOf()).toBe('Oslo')
    expect(isOpen()).toBe(false)
  })

  it('says there is nothing, or that it is loading, or stays closed without words', () => {
    const { rerender } = mount(field({ loadingText: 'Loading' }))
    platform.type('input', 'zz')
    expect(platform.textOf('status')).toBe('Nothing')
    expect(attribute('status', 'role')).toBe(
      platform.select({ web: 'presentation', native: undefined })
    )
    rerender(field({ loadingText: 'Loading', isLoading: true }))
    expect(platform.textOf('status')).toBe('Loading')
    rerender(field({ noOptionsText: undefined }))
    expect(isOpen()).toBe(false)
  })

  it('opens and closes on its arrow, named for what it does next', () => {
    const { rerender } = mount(field({ openLabel: 'Open', closeLabel: 'Close' }))
    expect(attribute('arrow', 'aria-label')).toBe('Open')
    platform.press('arrow')
    expect(isOpen()).toBe(true)
    expect(attribute('arrow', 'aria-label')).toBe('Close')
    expect(platform.textOf('listbox')).toBe(CITIES.join(''))
    platform.press('arrow')
    expect(isOpen()).toBe(false)
    // With no name, the arrow is hidden from the screen reader.
    rerender(field())
    expect(attribute('arrow', 'aria-hidden')).toBe('true')
  })

  it('highlights the option under the pointer, which the return key chooses', () => {
    const onChange = vi.fn()
    mount(field({ onChange }))
    platform.type('input', 'Ber')
    expect(attribute('input', 'aria-activedescendant')).toBeUndefined()
    overlay.hover('option')
    expect(attribute('input', 'aria-activedescendant')).toBe(attribute('option', 'id'))
    expect(platform.painted('option').backgroundColor).toBe(hex(darkTheme.background.secondary!))
    platform.submitEditing('input')
    expect(onChange.mock.calls[0].slice(1)).toEqual(['Berlin', 'selectOption'])
  })

  it('walks the list with the keys on the web; a phone reports none of them', () => {
    const onChange = vi.fn()
    mount(field({ onChange }))
    platform.select({
      web: () => {
        platform.keyDown('input', 'ArrowDown')
        expect(isOpen()).toBe(true)
        platform.keyDown('input', 'ArrowDown')
        platform.keyDown('input', 'End')
        expect(attribute('input', 'aria-activedescendant')).toMatch(/-option-3$/)
        platform.keyDown('input', 'Home')
        platform.keyDown('input', 'ArrowUp')
        expect(attribute('input', 'aria-activedescendant')).toMatch(/-option-3$/)
        platform.keyDown('input', 'Enter')
        expect(onChange.mock.calls[0].slice(1)).toEqual(['Rome', 'selectOption'])
        platform.keyDown('input', 'ArrowDown')
        platform.keyDown('input', 'Escape')
        expect(isOpen()).toBe(false)
      },
      native: () => {},
    })()
  })

  it('takes free text on the return key, and keeps or puts back what was typed when it is left', () => {
    const onChange = vi.fn()
    const { rerender } = mount(field({ shouldAllowFreeText: true, onChange }))
    platform.type('input', 'Paris')
    platform.submitEditing('input')
    expect(onChange.mock.calls.at(-1)!.slice(1)).toEqual(['Paris', 'createOption'])
    expect(valueOf()).toBe('Paris')
    platform.focus('input')
    platform.type('input', 'Madrid')
    platform.blur('input')
    expect(onChange.mock.calls.at(-1)!.slice(1)).toEqual(['Madrid', 'createOption'])
    rerender(field({ shouldAllowFreeText: false, onChange }))
    platform.focus('input')
    platform.type('input', 'Nowhere')
    platform.blur('input')
    expect(valueOf()).toBe('Madrid')
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('takes the focus look of the field on its frame: the CSS of the web, the state a phone is told', () => {
    mount(field())
    platform.focus('input')
    expect(platform.painted('frame').borderColor).toBe(hex(darkTheme.palette.primary.main))
    platform.blur('input')
    expect(platform.painted('frame').borderColor).toBe(hex(darkTheme.palette.primary.light))
  })

  it('chooses several as chips, and takes one off by its control, a second press or Backspace', () => {
    const onChange = vi.fn()
    mount(
      field({
        multiple: true,
        defaultValue: ['Rome'],
        getRemoveLabel: (label) => `Remove ${label}`,
        onChange,
      })
    )
    expect(platform.textOf('tags')).toBe('Rome')
    platform.type('input', 'Ber')
    platform.press('option')
    expect(onChange.mock.calls.at(-1)!.slice(1)).toEqual([['Rome', 'Berlin'], 'selectOption'])
    expect(platform.textOf('tags')).toBe('RomeBerlin')
    expect(valueOf()).toBe('')
    // A multiple list stays open, every option in it, and says so.
    expect(attribute('listbox', 'aria-multiselectable')).toBe('true')
    platform.type('input', 'Ber')
    expect(attribute('option', 'aria-selected')).toBe('true')
    platform.press('option')
    expect(onChange.mock.calls.at(-1)!.slice(1)).toEqual([['Rome'], 'removeOption'])
    platform.type('input', 'Lis')
    platform.press('option')
    pressNamed('Remove Rome')
    expect(onChange.mock.calls.at(-1)!.slice(1)).toEqual([['Lisbon'], 'removeOption'])
    // Backspace in the empty field takes the last chip off: a phone's keyboard reports it too.
    platform.keyDown('input', 'Backspace')
    expect(onChange.mock.calls.at(-1)!.slice(1)).toEqual([[], 'removeOption'])
    expect(screen.queryByTestId('tags')).toBeNull()
  })

  it('shows chips with no control of their own without `getRemoveLabel`', () => {
    mount(field({ multiple: true, value: ['Oslo'] }))
    expect(platform.textOf('tags')).toBe('Oslo')
    expect(screen.queryByLabelText(/Remove/)).toBeNull()
  })

  it('clears the field by its control, named by `clearLabel`, while there is something to clear', () => {
    const onChange = vi.fn()
    const { rerender } = mount(field({ clearLabel: 'Clear', defaultValue: 'Oslo', onChange }))
    expect(attribute('clear', 'aria-label')).toBe('Clear')
    // On a phone the clear and the arrow are each a box a fingertip wide round the glyph, and a
    // fingertip tall.
    for (const id of ['clear', 'arrow']) {
      platform.select({
        web: () => {},
        native: () => expect(platform.painted(id)).toMatchObject({ width: 44, height: 24 }),
      })()
      expect(platform.pressArea(id, platform.select({ web: 24, native: 44 }), 24)).toEqual(
        platform.select({ web: { width: 24, height: 24 }, native: { width: 44, height: 44 } })
      )
    }
    platform.press('clear')
    expect(onChange.mock.calls[0].slice(1)).toEqual([null, 'clear'])
    expect(valueOf()).toBe('')
    expect(screen.queryByTestId('clear')).toBeNull()
    rerender(field({ clearLabel: 'Clear', value: 'Oslo', disabled: true }))
    expect(screen.queryByTestId('clear')).toBeNull()
  })

  it('is disabled: faded, its arrow off, and no list opens', () => {
    mount(field({ disabled: true, openLabel: 'Open' }))
    expect(platform.painted('frame').opacity).toBe(0.5)
    expect(attribute('arrow', 'disabled') ?? attribute('arrow', 'aria-disabled')).toBeDefined()
    platform.type('input', 'o')
    expect(isOpen()).toBe(false)
  })

  it('groups neighbouring options under a heading, each group named by it', () => {
    const { rerender } = mount(field({ groupBy: (city) => (city < 'M' ? 'A-L' : 'M-Z') }))
    platform.press('arrow')
    expect(platform.textOf('listbox')).toBe('A-LBerlinLisbonM-ZOsloRome')
    rerender(
      field({
        groupBy: () => 'All',
        slotProps: {
          ...parts,
          group: { 'data-testid': 'group' },
          groupLabel: { 'data-testid': 'heading' },
          groupItems: { 'data-testid': 'items' },
        },
      })
    )
    expect(attribute('group', 'role')).toBe('presentation')
    expect(attribute('items', 'role')).toBe('group')
    expect(attribute('items', 'aria-labelledby')).toBe(attribute('heading', 'id'))
    expect(platform.painted('heading').color).toBe(hex(darkTheme.text.secondary))
  })

  it('draws an option by `renderOption`, and narrows by `filterOptions`', () => {
    const renderOption = vi.fn((city: string) => `* ${city}`)
    mount(
      field({
        value: 'Rome',
        renderOption,
        filterOptions: (list, { inputValue }) => list.filter((city) => city.startsWith(inputValue)),
      })
    )
    platform.type('input', 'R')
    expect(platform.textOf('listbox')).toBe('* Rome')
    expect(renderOption).toHaveBeenLastCalledWith('Rome', {
      isSelected: true,
      isHighlighted: false,
    })
  })

  it('follows `inputValue`', () => {
    const onInputChange = vi.fn()
    mount(field({ inputValue: 'Li', onInputChange }))
    expect(valueOf()).toBe('Li')
    platform.type('input', 'Lis')
    expect(onInputChange).toHaveBeenLastCalledWith(expect.anything(), 'Lis', 'input')
    expect(valueOf()).toBe('Li')
  })

  it('places its list under the field, as wide at the least, flipped to the start edge right to left', () => {
    mount(field())
    overlay.placeHost('frame', { top: 100, left: 40, width: 200, height: 32 })
    platform.type('input', 'o')
    const sizes = {
      surface: { width: 150, height: 120 },
      layer: { top: 0, left: 0, width: 800, height: 600 },
    }
    overlay.layOut('popup', sizes)
    expect(overlay.placedAt('popup')).toMatchObject({ top: 132, left: 40 })
    expect(platform.painted('popup')).toMatchObject({
      minWidth: 200,
      zIndex: darkTheme.zOrder.modal,
      backgroundColor: hex(darkTheme.background.modal),
    })
    // iOS draws no shadow outside a view that cuts off its content: a phone's popup draws the shadow and
    // does not clip, and the list cuts itself off to its corners. The web's popup clips, as before.
    platform.select({
      web: () => expect(platform.painted('popup').overflow).toBe('hidden'),
      native: () => {
        const popup = hostsOf('View').findLast((props) => painted(props).elevation === 8)!
        expect(painted(popup).overflow).toBeUndefined()
        expect(platform.painted('listbox')).toMatchObject({
          overflow: 'hidden',
          borderRadius: painted(popup).borderRadius,
        })
      },
    })()
    overlay.setRtl()
    overlay.layOut('popup', sizes)
    expect(overlay.placedAt('popup')).toMatchObject({ top: 132, left: 90 })
  })

  it('is named by its FormLabel, described by its FormHelperText, and takes the state of its field', () => {
    mount(
      <FormControl id="city" required error>
        <FormLabel>Town</FormLabel>
        <Autocomplete options={CITIES} slotProps={parts} />
        <FormHelperText>Pick one</FormHelperText>
      </FormControl>
    )
    expect(attribute('input', 'aria-invalid')).toBe('true')
    expect(attribute('input', 'aria-required')).toBe('true')
    expect(platform.painted('frame').borderColor).toBe(hex(darkTheme.palette.error.main))
    expect(platform.hostProps('input')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { id: 'city', required: '', 'aria-describedby': 'city-helper' },
        native: { accessibilityLabel: 'Town', accessibilityHint: 'Pick one' },
      })
    )
    platform.press('arrow')
    expect(attribute('listbox', 'aria-labelledby')).toBe('city-label')
  })

  it('names its field and its list by the `aria-*` given, and gives `data-*` to the field', () => {
    mount(
      field({
        'aria-label': undefined,
        'aria-labelledby': 'heading',
        'aria-describedby': 'hint',
        'data-testid': 'own',
        slotProps: { ...parts, input: undefined },
      })
    )
    expect(attribute('own', 'aria-labelledby')).toBe('heading')
    expect(attribute('own', 'aria-describedby')).toBe(
      platform.select({ web: 'hint', native: 'hint' })
    )
    platform.press('arrow')
    expect(attribute('listbox', 'aria-labelledby')).toBe('heading')
  })

  it('takes its look from its props: variant, colours, corners, width and its list', () => {
    const { wide } = StyleSheet.create({ wide: { minWidth: 320 } })
    mount(
      field({
        variant: 'outlined',
        borderRadius: 'md',
        color: 'secondary',
        textColor: 'secondary',
        bg: 'paper',
        layer: 'tooltip',
        fullWidth: true,
        style: wide,
        m: 2,
      })
    )
    expect(platform.painted('frame')).toMatchObject({
      borderWidth: darkTheme.borderWidths.thin === '1px' ? 1 : expect.anything(),
      borderRadius: Number.parseFloat(darkTheme.radii.md),
      minWidth: 320,
      width: '100%',
    })
    expect(platform.painted(platform.select({ web: 'frame', native: 'input' })).color).toBe(
      hex(darkTheme.text.secondary)
    )
    platform.press('arrow')
    expect(platform.painted('popup')).toMatchObject({
      zIndex: darkTheme.zOrder.tooltip,
      backgroundColor: hex(darkTheme.background.paper),
      borderRadius: Number.parseFloat(darkTheme.radii.md),
    })
  })

  it('draws the underline and text variants with no corners', () => {
    const { rerender } = mount(field({ variant: 'underline', borderRadius: 'md' }))
    expect(platform.painted('frame')).toMatchObject({ borderBottomWidth: 1 })
    expect(platform.painted('frame').borderRadius).toBe(
      platform.select({ web: 0, native: undefined })
    )
    rerender(field({ variant: 'text', borderRadius: 'md' }))
    expect(platform.painted('frame')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { borderBottomWidth: 0, borderRadius: 0 },
        native: { borderWidth: 0 },
      })
    )
  })

  it('takes its defaults and the looks of its slots from the theme', () => {
    const themes = defineThemes(
      { dark: darkTheme },
      {
        Autocomplete: {
          defaultProps: { size: 'sm', color: 'info', clearLabel: 'Clear all' },
          styleOverrides: { root: { margin: 4 } },
        },
      }
    )
    mount(field({ defaultValue: 'Oslo' }), themes.dark)
    expect(attribute('clear', 'aria-label')).toBe('Clear all')
    expect(platform.painted('frame')).toMatchObject({
      ...platform.select<Record<string, unknown>>({ web: { marginTop: 4 }, native: { margin: 4 } }),
      borderColor: hex(darkTheme.palette.info.light),
    })
  })
})
