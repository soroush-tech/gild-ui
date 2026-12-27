import { useState } from 'react'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { PortalHost } from '../Portal'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { call, hostProps, hostsOf, painted, pressArea } from '#root/vitest.react-native'
import { Autocomplete } from '.'
import type { AutocompleteProps } from '.'

type Measure = (x: number, y: number, width: number, height: number) => void

/** A native view where the platform measured it in the window. */
const measured = (x: number, y: number, width: number, height: number) => ({
  measureInWindow: vi.fn((callback: Measure) => callback(x, y, width, height)),
})

const CITIES = ['Berlin', 'Lisbon', 'Oslo', 'Rome']

const parts = {
  root: { 'data-testid': 'frame' },
  input: { 'data-testid': 'input' },
  popup: { 'data-testid': 'popup' },
  listbox: { 'data-testid': 'listbox' },
  status: { 'data-testid': 'status' },
  tags: { 'data-testid': 'tags' },
  clearIndicator: { 'data-testid': 'clear' },
  popupIndicator: { 'data-testid': 'arrow' },
}

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(
    <ThemeProvider theme={theme}>
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>
  )

const field = (props: Partial<AutocompleteProps<string, boolean>> = {}) => (
  <Autocomplete
    options={CITIES}
    aria-label="City"
    noOptionsText="Nothing"
    slotProps={parts}
    {...(props as Partial<AutocompleteProps<string>>)}
  />
)

const type = (text: string) => act(() => call('input', 'onChange', { nativeEvent: { text } }))
const focus = () => act(() => call('input', 'onFocus', {}))
const blur = () => act(() => call('input', 'onBlur', {}))
const press = (host: Record<string, unknown> | string) => act(() => call(host, 'onPress', {}))
const isOpen = () => document.querySelector('[data-testid="listbox"]') !== null
const options = () => hostsOf('Pressable').filter((props) => props.role === 'option')
const lastOptions = () => {
  const all = options()
  return all.slice(all.findLastIndex((props) => props.id === all[0].id))
}
const optionTexts = () =>
  Array.from(
    document.querySelectorAll('[data-testid="listbox"] [data-host="Pressable"]'),
    (o) => o.textContent
  )
const pressOption = (label: string) => {
  const index = optionTexts().indexOf(label)
  press(lastOptions()[index])
}

describe('Autocomplete', () => {
  it('is a combobox field in a frame, its list closed', () => {
    renderThemed(field())
    const input = hostProps('input')
    expect(input.role).toBe('combobox')
    expect(input['aria-expanded']).toBe(false)
    expect(input['aria-label']).toBe('City')
    expect(input.autoComplete).toBe('off')
    expect(input.editable).toBe(true)
    expect(painted('input').color).toBe(darkTheme.palette.primary.main)
    expect(painted('frame')).toMatchObject({ flexDirection: 'row', alignSelf: 'flex-start' })
    expect(isOpen()).toBe(false)
  })

  it('opens on focus, narrows on typing, and chooses an option on a press', () => {
    const onChange = vi.fn()
    const onInputChange = vi.fn()
    renderThemed(field({ onChange, onInputChange }))
    focus()
    expect(hostProps('input')['aria-expanded']).toBe(true)
    expect(optionTexts()).toEqual(CITIES)
    expect(hostProps('listbox')).toMatchObject({
      role: 'list',
      'aria-label': 'City',
      keyboardShouldPersistTaps: 'handled',
    })
    type('o')
    expect(onInputChange.mock.calls[0].slice(1)).toEqual(['o', 'input'])
    expect(optionTexts()).toEqual(['Lisbon', 'Oslo', 'Rome'])
    expect(lastOptions()[0]['aria-selected']).toBe(false)
    pressOption('Oslo')
    expect(onChange.mock.calls[0].slice(1)).toEqual(['Oslo', 'selectOption'])
    expect(hostProps('input').value).toBe('Oslo')
    expect(isOpen()).toBe(false)
  })

  it('says there is nothing, or that it is loading, or stays closed without words', () => {
    const { rerender } = renderThemed(field({ loadingText: 'Loading' }))
    type('zz')
    expect(document.querySelector('[data-testid="status"]')?.textContent).toBe('Nothing')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <PortalHost>{field({ loadingText: 'Loading', isLoading: true })}</PortalHost>
      </ThemeProvider>
    )
    expect(document.querySelector('[data-testid="status"]')?.textContent).toBe('Loading')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <PortalHost>{field({ noOptionsText: undefined })}</PortalHost>
      </ThemeProvider>
    )
    expect(isOpen()).toBe(false)
  })

  it('places the list under the field, in the coordinates of the host layer, as wide as the field', () => {
    renderThemed(field())
    const frame = measured(40, 100, 200, 30)
    const layer = measured(0, 20, 400, 780)
    act(() => call('frame', 'ref', frame))
    focus()
    expect(painted('popup')).toMatchObject({ opacity: 0 })
    const layerView = hostsOf('View').findLast((props) => typeof props.ref === 'function')!
    act(() => call(layerView, 'ref', layer))
    expect(painted('popup')).toMatchObject({ top: 110, left: 40, minWidth: 200, maxHeight: 256 })
    expect(painted('popup')).not.toHaveProperty('opacity')
    expect(painted(layerView)).toMatchObject({ zIndex: darkTheme.zOrder.modal })
    // The popup draws the list's shadow, so it does not clip (iOS would draw none); the list cuts itself
    // off to the popup's corners.
    expect(painted('popup')).toMatchObject({ shadowColor: darkTheme.shadow.color, elevation: 8 })
    expect(painted('popup').overflow).toBeUndefined()
    expect(painted('listbox')).toMatchObject({
      overflow: 'hidden',
      borderRadius: painted('popup').borderRadius,
    })
    frame.measureInWindow.mockClear()
    act(() => call('frame', 'onLayout'))
    act(() =>
      call(
        hostsOf('View').findLast((props) => props.ref === layerView.ref)!,
        'onLayout'
      )
    )
    expect(frame.measureInWindow).toHaveBeenCalledTimes(2)
  })

  it('opens and closes with its arrow, named by the words it is given, and hides it nameless', () => {
    const { unmount } = renderThemed(field({ openLabel: 'Open', closeLabel: 'Close' }))
    expect(hostProps('arrow')['aria-label']).toBe('Open')
    press('arrow')
    expect(isOpen()).toBe(true)
    expect(hostProps('arrow')['aria-label']).toBe('Close')
    press('arrow')
    expect(isOpen()).toBe(false)
    unmount()
    renderThemed(field())
    expect(hostProps('arrow')['aria-hidden']).toBe(true)
  })

  it('clears the choice and the text, when it is given a name for the control', () => {
    const onChange = vi.fn()
    renderThemed(field({ defaultValue: 'Oslo', clearLabel: 'Clear', onChange }))
    expect(hostProps('input').value).toBe('Oslo')
    expect(hostProps('clear')['aria-label']).toBe('Clear')
    // The clear and the arrow: each a box a fingertip wide round its glyph, and a fingertip tall.
    const glyph = Number.parseFloat(String(darkTheme.icon.lg)) * 16
    for (const id of ['clear', 'arrow']) {
      expect(painted(id)).toMatchObject({ width: 44, height: glyph })
      expect(pressArea(id, 44, glyph)).toEqual({ width: 44, height: 44 })
    }
    press('clear')
    expect(onChange.mock.calls[0].slice(1)).toEqual([null, 'clear'])
    expect(hostProps('input').value).toBe('')
    expect(document.querySelector('[data-testid="clear"]')).toBeNull()
  })

  it('puts the chosen label back on leaving, and takes free text on submit or on leaving', () => {
    const { rerender } = renderThemed(field({ defaultValue: 'Oslo' }))
    type('zz')
    blur()
    expect(hostProps('input').value).toBe('Oslo')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <PortalHost>{field({ defaultValue: 'Oslo', shouldAllowFreeText: true })}</PortalHost>
      </ThemeProvider>
    )
    type('Bern')
    blur()
    expect(hostProps('input').value).toBe('Bern')
    type('Kyiv')
    const preventDefault = vi.fn()
    act(() => call('input', 'onSubmitEditing', { nativeEvent: {}, preventDefault }))
    expect(preventDefault).toHaveBeenCalled()
    expect(hostProps('input').value).toBe('Kyiv')
  })

  describe('multiple', () => {
    it('adds options as chips, removes them by their control and by Backspace', () => {
      const onChange = vi.fn()
      renderThemed(
        field({
          multiple: true,
          defaultValue: ['Oslo'],
          getRemoveLabel: (label) => `Remove ${label}`,
          onChange,
        })
      )
      focus()
      expect(hostProps('listbox')['aria-multiselectable']).toBe(true)
      expect(lastOptions()[2]['aria-selected']).toBe(true)
      pressOption('Rome')
      expect(onChange.mock.calls.at(-1)!.slice(1)).toEqual([['Oslo', 'Rome'], 'selectOption'])
      expect(isOpen()).toBe(true)
      expect(document.querySelector('[data-testid="tags"]')?.textContent).toContain('Rome')
      const remove = hostsOf('Pressable').findLast(
        (props) => props['aria-label'] === 'Remove Oslo'
      )!
      press(remove)
      expect(onChange.mock.calls.at(-1)!.slice(1)).toEqual([['Rome'], 'removeOption'])
      act(() => call('input', 'onKeyPress', { nativeEvent: { key: 'a' } }))
      expect(onChange).toHaveBeenCalledTimes(2)
      act(() => call('input', 'onKeyPress', { nativeEvent: { key: 'Backspace' } }))
      expect(onChange.mock.calls.at(-1)!.slice(1)).toEqual([[], 'removeOption'])
    })

    it('has chips with no remove control without the words for it, disabled with the field', () => {
      renderThemed(field({ multiple: true, defaultValue: ['Oslo'], disabled: true }))
      expect(hostsOf('Pressable').some((props) => props['aria-label'] === 'Remove Oslo')).toBe(
        false
      )
      expect(hostProps('input').editable).toBe(false)
      expect(hostProps('arrow').disabled).toBe(true)
      expect(painted('frame').opacity).toBe(0.5)
      focus()
      expect(isOpen()).toBe(false)
    })
  })

  it('takes its value and its text from its owner', () => {
    function Controlled() {
      const [city, setCity] = useState<string | null>('Rome')
      return (
        <Autocomplete
          options={CITIES}
          value={city}
          onChange={(_event, next) => setCity(next)}
          inputValue="Ro"
          slotProps={parts}
        />
      )
    }
    renderThemed(<Controlled />)
    expect(hostProps('input').value).toBe('Ro')
    focus()
    expect(optionTexts()).toEqual(['Rome'])
    pressOption('Rome')
    expect(hostProps('input').value).toBe('Ro')
  })

  it('draws a row of its own, groups options, and filters and says them by its functions', () => {
    const movies = [
      { title: 'Alien', kind: 'Horror' },
      { title: 'Arrival', kind: 'Drama' },
    ]
    renderThemed(
      <Autocomplete
        options={movies}
        getOptionLabel={(movie) => movie.title}
        groupBy={(movie) => movie.kind}
        filterOptions={(list) => list}
        renderOption={(movie, { isSelected }) => `${movie.title}${isSelected ? ' chosen' : ''}`}
        defaultValue={movies[1]}
        slotProps={{
          ...parts,
          group: { 'data-testid': 'group' },
          groupLabel: { 'data-testid': 'heading' },
          groupItems: { 'data-testid': 'items' },
        }}
      />
    )
    focus()
    type('x')
    expect(optionTexts()).toEqual(['Alien', 'Arrival chosen'])
    expect(
      Array.from(
        document.querySelectorAll('[data-testid="heading"]'),
        (heading) => heading.textContent
      )
    ).toEqual(['Horror', 'Drama'])
    expect(hostProps('items')).toMatchObject({ role: 'group' })
    expect(hostProps('items')['aria-labelledby']).toBe(hostProps('heading').id)
  })

  it('is named by its FormLabel, and takes the state of its FormControl', () => {
    renderThemed(
      <FormControl error required size="sm" color="secondary">
        <FormLabel>City</FormLabel>
        <Autocomplete options={CITIES} slotProps={parts} />
      </FormControl>
    )
    const input = hostProps('input')
    expect(input['aria-labelledby']).toBeDefined()
    expect(input['aria-invalid']).toBe(true)
    expect(input['aria-required']).toBe(true)
    expect(painted('input').color).toBe(darkTheme.palette.secondary.main)
    expect(painted('frame').borderColor).toBeUndefined()
  })

  it('draws its frame, its focus and its look from its props', () => {
    const sheet = StyleSheet.create({ own: { marginTop: 3 } })
    renderThemed(
      field({
        variant: 'outlined',
        borderRadius: 'md',
        textColor: 'secondary',
        fullWidth: true,
        error: true,
        style: sheet.own,
        m: 2,
        'data-testid': 'input',
      })
    )
    expect(painted('frame')).toMatchObject({
      borderWidth: Number.parseFloat(String(darkTheme.borderWidths.thin)),
      borderColor: darkTheme.palette.error.main,
      borderRadius: Number.parseFloat(String(darkTheme.radii.md)),
      width: '100%',
      marginTop: 3,
    })
    expect(painted('input').color).toBe(darkTheme.text.secondary)
    focus()
    blur()
    expect(hostProps('input')['data-testid']).toBeUndefined()
  })

  it('draws an underline frame, and takes its defaults and words from the theme', () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
        Autocomplete: {
          defaultProps: {
            variant: 'underline',
            clearLabel: 'Wipe',
            openLabel: 'Show',
            noOptionsText: 'Empty',
            layer: 'tooltip',
            bg: 'paper',
          },
        },
      }
    )
    renderThemed(
      <Autocomplete options={CITIES} defaultValue="Oslo" slotProps={parts} />,
      themes.light
    )
    expect(painted('frame')).toMatchObject({
      borderBottomWidth: Number.parseFloat(String(darkTheme.borderWidths.thin)),
    })
    expect(hostProps('clear')['aria-label']).toBe('Wipe')
    expect(hostProps('arrow')['aria-label']).toBe('Show')
    type('zz')
    expect(document.querySelector('[data-testid="status"]')?.textContent).toBe('Empty')
    expect(painted('popup').backgroundColor).toBe(darkTheme.background.paper)
  })
})
