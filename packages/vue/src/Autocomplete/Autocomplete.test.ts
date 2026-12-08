import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import type { ThemeComponents } from '../themeComponents'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { FormHelperText } from '../FormHelperText'
import { Autocomplete } from '.'

const CITIES = ['Berlin', 'Lisbon', 'Oslo', 'Rome']

const mountField = (props: Record<string, unknown> = {}, slots = {}, theme = darkTheme) =>
  mountComponent(
    Autocomplete,
    { options: CITIES, 'aria-label': 'City', noOptionsText: 'Nothing', ...props },
    slots,
    theme
  )

const input = () => must(document.querySelector<HTMLInputElement>('[role="combobox"]'))
const frame = () => must(input().parentElement)
const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]')
const options = () =>
  Array.from(document.querySelectorAll('[role="option"]'), (option) => option.textContent)
const option = (label: string) =>
  must(
    Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find(
      (element) => element.textContent === label
    )
  )
const button = (name: string) =>
  must(document.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`))

const key = async (name: string) => {
  const event = new KeyboardEvent('keydown', { key: name, cancelable: true })
  input().dispatchEvent(event)
  await nextTick()
  return event
}
const type = async (text: string) => {
  input().value = text
  input().dispatchEvent(new Event('input'))
  await nextTick()
}
const blur = async () => {
  input().dispatchEvent(new FocusEvent('blur'))
  await nextTick()
}
const click = async (element: HTMLElement) => {
  element.click()
  await nextTick()
}

describe('Autocomplete', () => {
  it('is a combobox with a collapsed list, in a frame of the focus color', () => {
    mountField()
    expect(input().getAttribute('aria-expanded')).toBe('false')
    expect(input().getAttribute('aria-autocomplete')).toBe('list')
    expect(input().getAttribute('autocomplete')).toBe('off')
    expect(input().type).toBe('text')
    expect(input().hasAttribute('aria-controls')).toBe(false)
    expect(listbox()).toBeNull()
    expect(rulesOf(frame())).toContain('color:var(--gild-palette-primary-main)')
    expect(rulesOf(frame())).toContain('display:inline-flex')
  })

  it('opens on typing and narrows the options, and chooses one on click', async () => {
    const onChange = vi.fn()
    const onUpdate = vi.fn()
    const onInputChange = vi.fn()
    mountField({ onChange, 'onUpdate:modelValue': onUpdate, onInputChange })
    await type('o')
    expect(options()).toEqual(['Lisbon', 'Oslo', 'Rome'])
    expect(input().getAttribute('aria-expanded')).toBe('true')
    expect(input().getAttribute('aria-controls')).toBe(listbox()?.id)
    expect(listbox()?.getAttribute('aria-label')).toBe('City')
    expect(onInputChange).toHaveBeenCalledWith(expect.any(Event), 'o', 'input')
    await click(option('Oslo'))
    expect(onChange).toHaveBeenCalledWith(expect.any(Event), 'Oslo', 'selectOption')
    expect(onUpdate).toHaveBeenCalledWith('Oslo')
    expect(input().value).toBe('Oslo')
    expect(listbox()).toBeNull()
  })

  it('says there is nothing, or that it is loading, or stays closed without words', async () => {
    const isLoading = ref(false)
    const wrapper = mountThemed(() =>
      h(Autocomplete, {
        options: CITIES,
        noOptionsText: 'Nothing',
        loadingText: 'Loading',
        isLoading: isLoading.value,
      })
    )
    await type('zz')
    expect(document.querySelector('li[role="presentation"]')?.textContent).toBe('Nothing')
    isLoading.value = true
    await nextTick()
    expect(document.querySelector('li[role="presentation"]')?.textContent).toBe('Loading')
    wrapper.unmount()
    mountComponent(Autocomplete, { options: CITIES, 'aria-label': 'City' })
    await type('zz')
    expect(listbox()).toBeNull()
  })

  it('walks the list with the keys, round the ends, and chooses with Enter', async () => {
    mountField()
    const down = await key('ArrowDown')
    expect(down.defaultPrevented).toBe(true)
    expect(options()).toEqual(CITIES)
    await key('ArrowDown')
    expect(input().getAttribute('aria-activedescendant')).toBe(option('Berlin').id)
    expect(option('Berlin').getAttribute('aria-selected')).toBe('false')
    await key('ArrowUp')
    expect(input().getAttribute('aria-activedescendant')).toBe(option('Rome').id)
    await key('Home')
    expect(input().getAttribute('aria-activedescendant')).toBe(option('Berlin').id)
    await key('End')
    const enter = await key('Enter')
    expect(enter.defaultPrevented).toBe(true)
    expect(input().value).toBe('Rome')
  })

  it('keeps the highlighted option in view', async () => {
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    mountField()
    await key('ArrowDown')
    expect(scrollIntoView).not.toHaveBeenCalled()
    await key('ArrowDown')
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' })
    await key('Escape')
    expect(listbox()).toBeNull()
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView')
  })

  it('highlights the option under the pointer, once', async () => {
    mountField()
    await key('ArrowDown')
    option('Oslo').dispatchEvent(new MouseEvent('mousemove'))
    await nextTick()
    expect(input().getAttribute('aria-activedescendant')).toBe(option('Oslo').id)
    option('Oslo').dispatchEvent(new MouseEvent('mousemove'))
    await nextTick()
    expect(option('Oslo').getAttribute('id')).toBe(input().getAttribute('aria-activedescendant'))
  })

  it('keeps the focus in the field when the list, the frame or the arrow is pressed', async () => {
    mountField()
    await key('ArrowDown')
    const onList = new MouseEvent('mousedown', { cancelable: true })
    must(listbox()?.parentElement).dispatchEvent(onList)
    expect(onList.defaultPrevented).toBe(true)
    const onFrame = new MouseEvent('mousedown', { cancelable: true, bubbles: true })
    frame().dispatchEvent(onFrame)
    expect(onFrame.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input())
    const onInput = new MouseEvent('mousedown', { cancelable: true, bubbles: true })
    input().dispatchEvent(onInput)
    expect(onInput.defaultPrevented).toBe(false)
    const onArrow = new MouseEvent('mousedown', { cancelable: true })
    must(frame().querySelector('button')).dispatchEvent(onArrow)
    expect(onArrow.defaultPrevented).toBe(true)
  })

  it('opens and closes with its arrow, named by the words it is given', async () => {
    mountField({ openLabel: 'Open', closeLabel: 'Close' })
    await click(button('Open'))
    expect(listbox()).not.toBeNull()
    expect(document.activeElement).toBe(input())
    await click(button('Close'))
    expect(listbox()).toBeNull()
  })

  it('hides an arrow that has no name from the tree', () => {
    mountField()
    expect(must(frame().querySelector('button')).getAttribute('aria-hidden')).toBe('true')
  })

  it('clears the choice and the text, when it is given a name for the control', async () => {
    const onChange = vi.fn()
    const onInputChange = vi.fn()
    mountField({ defaultValue: 'Oslo', clearLabel: 'Clear', onChange, onInputChange })
    expect(input().value).toBe('Oslo')
    expect(button('Clear').tabIndex).toBe(-1)
    await click(button('Clear'))
    expect(onChange).toHaveBeenCalledWith(expect.any(Event), null, 'clear')
    expect(onInputChange).toHaveBeenCalledWith(expect.any(Event), '', 'clear')
    expect(input().value).toBe('')
    expect(document.querySelector('button[aria-label="Clear"]')).toBeNull()
  })

  it('puts back the chosen label on leaving, or takes free text', async () => {
    const isFree = ref(false)
    mountThemed(() =>
      h(Autocomplete, {
        options: CITIES,
        defaultValue: 'Oslo',
        shouldAllowFreeText: isFree.value,
      })
    )
    await type('zz')
    await blur()
    expect(input().value).toBe('Oslo')
    isFree.value = true
    await type('Bern')
    await blur()
    expect(input().value).toBe('Bern')
    await type('Kyiv')
    const enter = await key('Enter')
    expect(enter.defaultPrevented).toBe(true)
    expect(input().value).toBe('Kyiv')
  })

  describe('multiple', () => {
    it('adds options as chips, removes them by their control and by Backspace', async () => {
      const onChange = vi.fn()
      mountField({
        multiple: true,
        defaultValue: ['Oslo'],
        getRemoveLabel: (label: string) => `Remove ${label}`,
        onChange,
      })
      expect(listbox()).toBeNull()
      await key('ArrowDown')
      expect(listbox()?.getAttribute('aria-multiselectable')).toBe('true')
      expect(option('Oslo').getAttribute('aria-selected')).toBe('true')
      await click(option('Rome'))
      expect(onChange).toHaveBeenLastCalledWith(expect.any(Event), ['Oslo', 'Rome'], 'selectOption')
      expect(listbox()).not.toBeNull()
      expect(input().value).toBe('')
      const chips = () => Array.from(frame().querySelectorAll('[aria-label^="Remove"]'))
      expect(chips().map((chip) => chip.getAttribute('aria-label'))).toEqual([
        'Remove Oslo',
        'Remove Rome',
      ])
      await click(button('Remove Oslo'))
      expect(onChange).toHaveBeenLastCalledWith(expect.any(Event), ['Rome'], 'removeOption')
      await key('Backspace')
      expect(onChange).toHaveBeenLastCalledWith(expect.any(Event), [], 'removeOption')
      expect(frame().querySelector('span[class]')?.querySelector('[aria-label]')).toBeFalsy()
    })

    it('has chips with no remove control without the words for it, disabled with the field', () => {
      mountField({ multiple: true, defaultValue: ['Oslo'], disabled: true })
      expect(frame().textContent).toContain('Oslo')
      expect(frame().querySelectorAll('button')).toHaveLength(1)
      expect(input().disabled).toBe(true)
      expect(must(frame().querySelector('button')).disabled).toBe(true)
    })
  })

  describe('controlled', () => {
    it('takes its value with v-model, and its text with v-model:inputValue', async () => {
      const value = ref<string | null>('Rome')
      const text = ref('Ro')
      mountThemed(() =>
        h(Autocomplete, {
          options: CITIES,
          'aria-label': 'City',
          modelValue: value.value,
          'onUpdate:modelValue': (next: unknown) => (value.value = next as string | null),
          inputValue: text.value,
          'onUpdate:inputValue': (next: string) => (text.value = next),
        })
      )
      expect(input().value).toBe('Ro')
      await key('ArrowDown')
      expect(options()).toEqual(['Rome'])
      await key('ArrowDown')
      await key('Enter')
      expect(value.value).toBe('Rome')
      expect(text.value).toBe('Rome')
      value.value = 'Oslo'
      text.value = 'Oslo'
      await nextTick()
      expect(input().value).toBe('Oslo')
    })

    it('takes a value with no v-model, and none from null', async () => {
      const value = ref<string | null>('Lisbon')
      mountThemed(() => h(Autocomplete, { options: CITIES, value: value.value }))
      expect(input().value).toBe('Lisbon')
      value.value = null
      await nextTick()
      expect(input().value).toBe('')
    })
  })

  describe('options of other types', () => {
    const MOVIES = [
      { title: 'Alien', year: 1979, kind: 'Horror' },
      { title: 'Arrival', year: 2016, kind: 'Drama' },
      { title: 'Amour', year: 2012, kind: 'Drama' },
    ]

    it('says an option by its own function, compares by one, and draws a row of its own', async () => {
      mountField(
        {
          options: MOVIES,
          getOptionLabel: (movie: (typeof MOVIES)[number]) => movie.title,
          isOptionEqualToValue: (a: { year: number }, b: { year: number }) => a.year === b.year,
          defaultValue: { ...MOVIES[1] },
        },
        {
          option: ({
            option: movie,
            isSelected,
            isHighlighted,
          }: {
            option: (typeof MOVIES)[number]
            isSelected: boolean
            isHighlighted: boolean
          }) =>
            `${movie.title} ${movie.year}${isSelected ? ' chosen' : ''}${isHighlighted ? ' here' : ''}`,
        }
      )
      expect(input().value).toBe('Arrival')
      await key('ArrowDown')
      await key('ArrowDown')
      expect(options()).toEqual(['Alien 1979 here', 'Arrival 2016 chosen', 'Amour 2012'])
    })

    it('groups options under headings, counting them across the groups', async () => {
      mountField({
        options: MOVIES,
        getOptionLabel: (movie: (typeof MOVIES)[number]) => movie.title,
        groupBy: (movie: (typeof MOVIES)[number]) => movie.kind,
      })
      await key('ArrowDown')
      const groups = document.querySelectorAll('[role="group"]')
      expect(groups).toHaveLength(2)
      const heading = must(groups[1].previousElementSibling)
      expect(heading.textContent).toBe('Drama')
      expect(groups[1].getAttribute('aria-labelledby')).toBe(heading.id)
      expect(must(groups[1].parentElement).getAttribute('role')).toBe('presentation')
      expect(options()).toEqual(['Alien', 'Arrival', 'Amour'])
      expect(option('Amour').id.endsWith('-option-2')).toBe(true)
    })

    it('filters with a function of its own', async () => {
      mountField({ filterOptions: (list: readonly string[]) => list.slice(0, 1) })
      await type('zz')
      expect(options()).toEqual(['Berlin'])
    })
  })

  describe('in a FormControl', () => {
    it('is named by its label, described by its helper text, and takes its state', async () => {
      mountThemed(() =>
        h(FormControl, { error: true, required: true, size: 'sm', color: 'secondary' }, () => [
          h(FormLabel, null, () => 'City'),
          h(Autocomplete, { options: CITIES }),
          h(FormHelperText, null, () => 'Where you live'),
        ])
      )
      await nextTick()
      const label = must(document.querySelector('label'))
      expect(label.getAttribute('for')).toBe(input().id)
      const helper = must(document.getElementById(must(input().getAttribute('aria-describedby'))))
      expect(helper.textContent).toBe('Where you live')
      expect(input().getAttribute('aria-invalid')).toBe('true')
      expect(input().getAttribute('aria-required')).toBe('true')
      expect(input().required).toBe(true)
      expect(rulesOf(frame())).toContain('width:fit-content')
      expect(rulesOf(frame())).toContain('color:var(--gild-palette-secondary-main)')
    })

    it('is not required once something is chosen', () => {
      mountField({ required: true, multiple: true, defaultValue: ['Oslo'] })
      expect(input().required).toBe(false)
      expect(input().hasAttribute('aria-required')).toBe(false)
    })

    it('puts its attributes on the field and its class, style and style props on the frame', () => {
      const sheet = StyleSheet.create({ own: { outlineColor: 'red' } })
      const onFocus = vi.fn()
      mountField({
        'aria-label': undefined,
        'aria-labelledby': 'name',
        'aria-describedby': 'hint',
        'data-testid': 'auto',
        name: 'city',
        id: 'city',
        placeholder: 'Pick',
        fullWidth: true,
        class: 'mine',
        style: sheet.own,
        m: 2,
        onFocus,
      })
      expect(input().getAttribute('aria-labelledby')).toBe('name')
      expect(input().getAttribute('aria-describedby')).toBe('hint')
      expect(input().getAttribute('data-testid')).toBe('auto')
      expect(input()).toMatchObject({ name: 'city', id: 'city', placeholder: 'Pick' })
      expect(frame().classList).toContain('mine')
      expect(rulesOf(frame())).toContain('outline-color:red')
      expect(rulesOf(frame())).toContain('margin:var(--gild-space-2)')
      expect(rulesOf(frame())).toContain('width:100%')
      input().dispatchEvent(new FocusEvent('focus'))
      expect(onFocus).toHaveBeenCalled()
    })
  })

  describe('the list', () => {
    it('is as wide as the field, and placed again on resize until it closes', async () => {
      const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        width: 240,
        height: 40,
        top: 0,
        left: 0,
        right: 240,
        bottom: 40,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      })
      const wrapper = mountField({ layer: 'tooltip', bg: 'paper', borderRadius: 'md' })
      await key('ArrowDown')
      const popup = must(listbox()?.parentElement)
      expect(popup.style.minWidth).toBe('240px')
      expect(popup.style.visibility).toBe('visible')
      expect(rulesOf(popup)).toContain('z-index:var(--gild-z-order-tooltip)')
      rect.mockClear()
      window.dispatchEvent(new Event('resize'))
      expect(rect).toHaveBeenCalled()
      await key('Escape')
      rect.mockClear()
      window.dispatchEvent(new Event('resize'))
      expect(rect).not.toHaveBeenCalled()
      await key('ArrowDown')
      wrapper.unmount()
      rect.mockClear()
      window.dispatchEvent(new Event('scroll'))
      expect(rect).not.toHaveBeenCalled()
      rect.mockRestore()
    })
  })

  describe('theme', () => {
    it('takes its defaults and its labels from the theme', async () => {
      const themes = defineThemes({ light: darkTheme }, {
        Autocomplete: {
          defaultProps: {
            shouldAllowFreeText: true,
            clearLabel: 'Wipe',
            openLabel: 'Show',
            closeLabel: 'Hide',
            noOptionsText: 'Empty',
            loadingText: 'Wait',
            layer: 'tooltip',
            variant: 'outlined',
            size: 'sm',
            color: 'secondary',
            textColor: 'secondary',
          },
        },
      } satisfies ThemeComponents)
      mountComponent(
        Autocomplete,
        { options: CITIES, 'aria-label': 'City', defaultValue: 'Oslo' },
        {},
        themes.light
      )
      expect(button('Wipe')).toBeTruthy()
      expect(button('Show')).toBeTruthy()
      expect(rulesOf(frame())).toContain('color:var(--gild-text-secondary)')
      await type('zz')
      expect(document.querySelector('li[role="presentation"]')?.textContent).toBe('Empty')
      expect(button('Hide')).toBeTruthy()
    })

    it('gives each part its slotProps and the theme its styleOverrides', async () => {
      const style = { outlineColor: 'rgb(1, 2, 3)' }
      const themes = defineThemes({ light: darkTheme }, {
        Autocomplete: {
          styleOverrides: {
            popup: style,
            listbox: style,
            group: style,
            groupLabel: style,
            groupItems: style,
            option: style,
            status: style,
          },
        },
      } satisfies ThemeComponents)
      mountField(
        {
          options: [{ label: 'A', group: 'g' }],
          groupBy: (entry: { group: string }) => entry.group,
          multiple: true,
          defaultValue: [{ label: 'A', group: 'g' }],
          clearLabel: 'Clear',
          slotProps: {
            root: { 'data-part': 'root' },
            tags: { 'data-part': 'tags' },
            input: { 'data-part': 'input' },
            clearIndicator: { 'data-part': 'clear' },
            popupIndicator: { 'data-part': 'arrow' },
          },
        },
        {},
        themes.light
      )
      for (const part of ['root', 'tags', 'input', 'clear', 'arrow'])
        expect(document.querySelector(`[data-part="${part}"]`)).not.toBeNull()
      await key('ArrowDown')
      const group = must(document.querySelector('[role="group"]'))
      for (const part of [
        must(listbox()),
        must(listbox()?.parentElement),
        group,
        must(group.parentElement),
        must(group.previousElementSibling),
        option('A'),
      ])
        expect(rulesOf(part)).toContain('outline-color:rgb(1, 2, 3)')
      await type('zzz')
      expect(rulesOf(must(document.querySelector('li[role="presentation"]')))).toContain(
        'outline-color:rgb(1, 2, 3)'
      )
    })
  })
})
