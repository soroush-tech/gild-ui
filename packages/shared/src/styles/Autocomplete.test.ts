import { describe, expect, it, vi } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import type { AutocompleteValue } from '../props/Autocomplete'
import {
  autocompleteEmptyValue,
  autocompleteGroupLabelStyles,
  autocompleteHasStatus,
  autocompleteIndicatorLabel,
  autocompleteIndicatorStyles,
  autocompleteInputShouldForwardProp,
  autocompleteInputStyles,
  autocompleteListAria,
  autocompleteListStyles,
  autocompleteOptionLabel,
  autocompleteOptionShouldForwardProp,
  autocompleteOptionStyles,
  autocompleteOrigins,
  autocompletePopupShouldForwardProp,
  autocompletePopupStyles,
  autocompleteRootShouldForwardProp,
  autocompleteRootStyles,
  autocompleteSelected,
  autocompleteStatusStyles,
  autocompleteTagsStyles,
  autocompleteWidthStyles,
  createAutocomplete,
  filterAutocompleteOptions,
  groupAutocompleteOptions,
  isAutocompleteOptionEqual,
  resolveAutocomplete,
  stepAutocompleteHighlight,
  type AutocompleteParams,
  type AutocompleteStore,
} from './Autocomplete'

const theme = darkTheme as unknown as StyleTheme

const root = {
  theme,
  color: 'primary' as const,
  variant: 'default' as const,
  isError: false,
  isDisabled: false,
  isFullWidth: false,
  isInField: false,
}

describe('the styles of Autocomplete', () => {
  it('draws an inline frame in the focus color, square unless given a radius', () => {
    const styles = autocompleteRootStyles(root)
    expect(styles).toMatchObject({
      display: 'inline-flex',
      color: darkTheme.palette.primary.main,
      borderColor: darkTheme.palette.primary.light,
      '&:focus-within': { borderColor: darkTheme.palette.primary.main },
    })
    expect(styles).not.toHaveProperty('borderRadius')
    expect(styles).not.toHaveProperty('width')
    expect(styles).not.toHaveProperty('opacity')
  })

  it('rounds the default and outlined frames only, and takes a text color', () => {
    expect(
      autocompleteRootStyles({ ...root, borderRadius: 'md', textColor: 'secondary' })
    ).toMatchObject({ borderRadius: darkTheme.radii.md, color: darkTheme.text.secondary })
    expect(
      autocompleteRootStyles({ ...root, variant: 'underline', borderRadius: 'md' })
    ).not.toHaveProperty('borderRadius')
  })

  it('fills its width, fits its FormControl, shows its error and fades disabled', () => {
    expect(autocompleteRootStyles({ ...root, isFullWidth: true })).toMatchObject({
      display: 'flex',
      width: '100%',
    })
    expect(autocompleteRootStyles({ ...root, isInField: true })).toMatchObject({
      display: 'flex',
      width: 'fit-content',
    })
    expect(autocompleteRootStyles({ ...root, isError: true, isDisabled: true })).toMatchObject({
      borderColor: darkTheme.palette.error.main,
      '&:focus-within': { borderColor: darkTheme.palette.error.main },
      opacity: 0.5,
      pointerEvents: 'none',
    })
  })

  it('keeps its own props from the element', () => {
    for (const prop of ['color', 'variant', 'isError', 'isInField', 'm'])
      expect(autocompleteRootShouldForwardProp(prop)).toBe(false)
    expect(autocompleteRootShouldForwardProp('id')).toBe(true)
    expect(autocompleteInputShouldForwardProp('sizeToken')).toBe(false)
    expect(autocompletePopupShouldForwardProp('layer')).toBe(false)
    expect(autocompleteOptionShouldForwardProp('isSelected')).toBe(false)
    expect(autocompleteOptionShouldForwardProp('role')).toBe(true)
    expect(autocompleteWidthStyles({ theme, width: '10rem' })).toEqual({ width: '10rem' })
  })

  it('pads the field by its size and spaces the chips', () => {
    const size = darkTheme.sizes.md
    expect(autocompleteInputStyles({ theme, sizeToken: 'md' })).toMatchObject({
      width: 0,
      paddingTop: darkTheme.space[size.paddingTop],
      fontSize: darkTheme.fontSizes[size.fontSize],
    })
    expect(autocompleteTagsStyles({ theme })).toEqual({
      display: 'contents',
      '& > *': { marginInlineStart: darkTheme.space[1] },
    })
    expect(autocompleteIndicatorStyles({ theme })).toMatchObject({ width: darkTheme.icon.lg })
  })

  it('places the list by a left edge of the platform, over the modal layer by default', () => {
    const styles = autocompletePopupStyles('pinned')({ theme, layer: 'modal' })
    expect(styles).toMatchObject({
      position: 'fixed',
      left: 'pinned',
      visibility: 'hidden',
      zIndex: darkTheme.zOrder.modal,
      backgroundColor: darkTheme.background.modal,
    })
    expect(autocompletePopupStyles(0)({ theme, layer: 'modal', bg: 'paper' })).toMatchObject({
      backgroundColor: darkTheme.background.paper,
    })
  })

  it('marks the chosen and the highlighted option, and words the status and the groups', () => {
    expect(autocompleteListStyles).toEqual({ margin: 0, padding: 0, listStyle: 'none' })
    expect(autocompleteOptionStyles({ theme, isHighlighted: false, isSelected: false })).toEqual({
      margin: 0,
      padding: `${darkTheme.space[1]} ${darkTheme.space[2]}`,
      cursor: 'pointer',
    })
    expect(
      autocompleteOptionStyles({ theme, isHighlighted: true, isSelected: true })
    ).toMatchObject({
      fontWeight: darkTheme.fontWeights.semiBold,
      backgroundColor: darkTheme.background.secondary,
    })
    expect(autocompleteStatusStyles({ theme })).toMatchObject({ color: darkTheme.text.secondary })
    expect(autocompleteGroupLabelStyles({ theme })).toMatchObject({
      color: darkTheme.text.secondary,
    })
  })
})

describe('the settings of Autocomplete', () => {
  it('takes the instance, else the theme, else the built-in default', () => {
    expect(resolveAutocomplete({}, {}, darkTheme)).toEqual({
      variant: 'default',
      shouldAllowFreeText: false,
      layer: 'modal',
      borderRadius: undefined,
      bg: undefined,
      clearLabel: undefined,
      openLabel: undefined,
      closeLabel: undefined,
      loadingText: undefined,
      noOptionsText: undefined,
    })
    expect(
      resolveAutocomplete(
        { variant: 'text', clearLabel: 'Clear' },
        { variant: 'outlined', shouldAllowFreeText: true, layer: 'popover', clearLabel: 'X' },
        darkTheme
      )
    ).toMatchObject({
      variant: 'text',
      shouldAllowFreeText: true,
      layer: 'popover',
      clearLabel: 'Clear',
    })
  })
})

describe('the options of Autocomplete', () => {
  it('says a string as it is, an object by its label, else by its text', () => {
    expect(autocompleteOptionLabel('Oslo')).toBe('Oslo')
    expect(autocompleteOptionLabel({ label: 'Rome' })).toBe('Rome')
    expect(autocompleteOptionLabel(42)).toBe('42')
    expect(isAutocompleteOptionEqual('a', 'a')).toBe(true)
    expect(isAutocompleteOptionEqual({}, {})).toBe(false)
  })

  it('filters by the label, in any case', () => {
    expect(
      filterAutocompleteOptions(['Oslo', 'Lisbon', 'Rome'], { inputValue: 'O' }, String)
    ).toEqual(['Oslo', 'Lisbon', 'Rome'])
    expect(filterAutocompleteOptions(['Oslo', 'Rome'], { inputValue: 'os' }, String)).toEqual([
      'Oslo',
    ])
  })

  it('groups neighbours, each counted in the whole list', () => {
    expect(groupAutocompleteOptions(['a1', 'a2', 'b1', 'a3'], (option) => option[0])).toEqual([
      {
        label: 'a',
        rows: [
          { option: 'a1', index: 0 },
          { option: 'a2', index: 1 },
        ],
      },
      { label: 'b', rows: [{ option: 'b1', index: 2 }] },
      { label: 'a', rows: [{ option: 'a3', index: 3 }] },
    ])
  })

  it('has a status only when nothing is listed and there is something to say', () => {
    expect(autocompleteHasStatus(1, true, 'None')).toBe(false)
    expect(autocompleteHasStatus(0, false, undefined)).toBe(false)
    expect(autocompleteHasStatus(0, true, undefined)).toBe(true)
    expect(autocompleteHasStatus(0, false, 'None')).toBe(true)
  })

  it('names the arrow for what it does next, and hides one with no name', () => {
    expect(autocompleteIndicatorLabel(true, 'Close', 'Open')).toEqual({
      'aria-label': 'Close',
      'aria-hidden': false,
    })
    expect(autocompleteIndicatorLabel(false, 'Close')).toEqual({
      'aria-label': undefined,
      'aria-hidden': true,
    })
  })

  it('says what the field controls while the list is shown', () => {
    const optionId = (index: number) => `o-${index}`
    expect(autocompleteListAria(false, 1, 'list', optionId)).toEqual({
      'aria-controls': undefined,
      'aria-activedescendant': undefined,
    })
    expect(autocompleteListAria(true, -1, 'list', optionId)).toEqual({
      'aria-controls': 'list',
      'aria-activedescendant': undefined,
    })
    expect(autocompleteListAria(true, 1, 'list', optionId)['aria-activedescendant']).toBe('o-1')
  })

  it('opens the list under the field, along its start edge', () => {
    expect(autocompleteOrigins({ isRtl: false })).toEqual({
      anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
      transformOrigin: { vertical: 'top', horizontal: 'left' },
    })
    expect(autocompleteOrigins({ isRtl: true }).anchorOrigin.horizontal).toBe('right')
  })

  it('steps round the ends, and starts from either end', () => {
    expect(stepAutocompleteHighlight(-1, 1, 3)).toBe(0)
    expect(stepAutocompleteHighlight(-1, -1, 3)).toBe(2)
    expect(stepAutocompleteHighlight(2, 1, 3)).toBe(0)
    expect(stepAutocompleteHighlight(0, -1, 3)).toBe(2)
    expect(autocompleteSelected<string>(null, false)).toEqual([])
    expect(autocompleteSelected<string>('a', false)).toEqual(['a'])
    expect(autocompleteSelected<string>(['a'], true)).toEqual(['a'])
    expect(autocompleteEmptyValue(true)).toEqual([])
    expect(autocompleteEmptyValue(undefined)).toBeNull()
  })
})

// ─── The state ────────────────────────────────────────────────────────────────

interface Event {
  key: string
  preventDefault: () => void
}

const key = (name: string): Event => ({ key: name, preventDefault: vi.fn() })

/** A store of plain values, as a platform's state would hold them, and the state over it. */
function field<Multiple extends boolean | undefined = false>(
  params: Partial<AutocompleteParams<string, Multiple, Event>> = {},
  value: AutocompleteValue<string, Multiple> = null as AutocompleteValue<string, Multiple>
) {
  const store: AutocompleteStore<string, Multiple> = {
    value,
    setValue: (next) => (store.value = next),
    typed: null,
    setTyped: (text) => (store.typed = text),
    isOpen: false,
    setIsOpen: (isOpen) => (store.isOpen = isOpen),
    highlight: -1,
    setHighlight: (index) => (store.highlight = index),
  }
  const onChange = vi.fn()
  const onInputChange = vi.fn()
  const state = () =>
    createAutocomplete<string, Multiple, Event>(
      {
        options: ['Oslo', 'Rome', 'Riga'],
        onChange,
        onInputChange,
        getOptionLabel: autocompleteOptionLabel,
        isOptionEqualToValue: isAutocompleteOptionEqual,
        filterOptions: (options, query) =>
          filterAutocompleteOptions(options, query, autocompleteOptionLabel),
        shouldAllowFreeText: false,
        disabled: false,
        ...params,
      },
      store
    )
  return { store, state, onChange, onInputChange }
}

describe('the state of Autocomplete', () => {
  it('shows every option and the chosen label until something is typed', () => {
    const { state } = field({}, 'Rome')
    expect(state()).toMatchObject({
      selected: ['Rome'],
      inputValue: 'Rome',
      filtered: ['Oslo', 'Rome', 'Riga'],
      hasClearable: true,
    })
    expect(state().isSelected('Rome')).toBe(true)
  })

  it('narrows and opens on typing, and chooses an option', () => {
    const { store, state, onChange, onInputChange } = field()
    const event = key('r')
    state().input(event, 'r')
    expect(onInputChange).toHaveBeenCalledWith(event, 'r', 'input')
    expect(state()).toMatchObject({ isOpen: true, filtered: ['Rome', 'Riga'] })
    state().selectOption(event, 'Riga')
    expect(onChange).toHaveBeenCalledWith(event, 'Riga', 'selectOption')
    expect(onInputChange).toHaveBeenLastCalledWith(event, 'Riga', 'reset')
    expect(store).toMatchObject({ value: 'Riga', typed: null, isOpen: false, highlight: -1 })
  })

  it('takes its text from its owner', () => {
    expect(field({ inputValue: 'Os' }).state().filtered).toEqual(['Oslo'])
  })

  it('walks the list with the keys, round the ends, and chooses with Enter', () => {
    const { store, state } = field()
    const down = key('ArrowDown')
    state().keyDown(down)
    expect(down.preventDefault).toHaveBeenCalled()
    expect(store.isOpen).toBe(true)
    state().keyDown(key('ArrowDown'))
    expect(store.highlight).toBe(0)
    state().keyDown(key('ArrowUp'))
    expect(store.highlight).toBe(2)
    state().keyDown(key('Home'))
    expect(store.highlight).toBe(0)
    state().keyDown(key('End'))
    expect(store.highlight).toBe(2)
    const enter = key('Enter')
    state().keyDown(enter)
    expect(enter.preventDefault).toHaveBeenCalled()
    expect(store.value).toBe('Riga')
  })

  it('leaves Home, End, Escape and Enter to the field while the list is not walked', () => {
    const { store, state } = field()
    for (const name of ['Home', 'End', 'Escape', 'Enter', 'Tab']) {
      const event = key(name)
      state().keyDown(event)
      expect(event.preventDefault).not.toHaveBeenCalled()
    }
    state().open()
    const home = key('Home')
    state().keyDown(home)
    expect(home.preventDefault).not.toHaveBeenCalled()
    const escape = key('Escape')
    state().keyDown(escape)
    expect(escape.preventDefault).toHaveBeenCalled()
    expect(store.isOpen).toBe(false)
  })

  it('does not open while disabled, and toggles', () => {
    const disabled = field({ disabled: true })
    disabled.state().toggle()
    expect(disabled.store.isOpen).toBe(false)
    const { store, state } = field()
    state().toggle()
    expect(store.isOpen).toBe(true)
    state().setHighlight(1)
    state().toggle()
    expect(store).toMatchObject({ isOpen: false, highlight: -1 })
  })

  it('clears the choice and the text', () => {
    const { store, state, onChange, onInputChange } = field({}, 'Rome')
    const event = key('x')
    state().clear(event)
    expect(onChange).toHaveBeenCalledWith(event, null, 'clear')
    expect(onInputChange).toHaveBeenCalledWith(event, '', 'clear')
    expect(store).toMatchObject({ value: null, typed: '' })
    expect(state().hasClearable).toBe(false)
  })

  it('puts the chosen label back on leaving, and leaves nothing typed be', () => {
    const { store, state, onInputChange } = field({}, 'Rome')
    state().blur(key('x'))
    expect(onInputChange).not.toHaveBeenCalled()
    state().input(key('x'), 'zz')
    state().blur(key('x'))
    expect(onInputChange).toHaveBeenLastCalledWith(expect.anything(), 'Rome', 'reset')
    expect(store).toMatchObject({ value: 'Rome', typed: null })
  })

  it('takes free text on Enter and on leaving, but not the chosen label nor nothing', () => {
    const { store, state, onChange } = field({ shouldAllowFreeText: true }, 'Rome')
    state().input(key('x'), 'Bern')
    const enter = key('Enter')
    state().submit(enter)
    expect(enter.preventDefault).toHaveBeenCalled()
    expect(onChange).toHaveBeenLastCalledWith(enter, 'Bern', 'createOption')
    expect(store).toMatchObject({ value: 'Bern', typed: null, isOpen: false })
    state().input(key('x'), 'Kyiv')
    state().blur(key('x'))
    expect(store.value).toBe('Kyiv')
    onChange.mockClear()
    state().input(key('x'), 'Kyiv')
    state().blur(key('x'))
    state().input(key('x'), '')
    state().blur(key('x'))
    expect(onChange).not.toHaveBeenCalled()
  })

  describe('multiple', () => {
    it('adds and toggles off options, and empties the text', () => {
      const { store, state, onChange, onInputChange } = field<true>({ multiple: true }, [])
      const event = key('x')
      state().open()
      state().setHighlight(1)
      state().selectOption(event, 'Rome')
      expect(onChange).toHaveBeenLastCalledWith(event, ['Rome'], 'selectOption')
      expect(onInputChange).toHaveBeenLastCalledWith(event, '', 'reset')
      expect(store).toMatchObject({ value: ['Rome'], isOpen: true, highlight: -1 })
      expect(state().inputValue).toBe('')
      state().selectOption(event, 'Oslo')
      state().selectOption(event, 'Rome')
      expect(onChange).toHaveBeenLastCalledWith(event, ['Oslo'], 'removeOption')
    })

    it('removes a chip, and the last with Backspace in an empty field only', () => {
      const { store, state } = field<true>({ multiple: true }, ['Oslo', 'Rome', 'Riga'])
      state().removeOption(key('x'), 'Rome')
      expect(store.value).toEqual(['Oslo', 'Riga'])
      state().keyDown(key('Backspace'))
      expect(store.value).toEqual(['Oslo'])
      state().input(key('x'), 'O')
      state().keyDown(key('Backspace'))
      expect(store.value).toEqual(['Oslo'])
    })

    it('makes free text one more chip, and leaves an empty field be on Backspace', () => {
      const { store, state } = field<true>({ multiple: true, shouldAllowFreeText: true }, [])
      state().keyDown(key('Backspace'))
      state().input(key('x'), 'Bern')
      state().keyDown(key('Enter'))
      expect(store).toMatchObject({ value: ['Bern'], typed: null })
    })
  })
})
