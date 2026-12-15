import { Comment, Fragment, h, nextTick, ref, Text } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { FormHelperText } from '../FormHelperText'
import { MenuItem } from '../MenuItem'
import { Select } from '.'

const item = (value: string | number, label: string, props: Record<string, unknown> = {}) =>
  h(MenuItem, { value, ...props }, () => label)

const platforms = () => [item('web', 'Web'), item('android', 'Android'), item('ios', 'iOS')]

const mountSelect = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  mountComponent(Select, { 'aria-label': 'Platform', ...props }, {
    default: platforms,
    ...slots,
  } as never)

const trigger = () => must(document.querySelector<HTMLElement>('[role="combobox"]'))
const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]')
const options = () => Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'))
const option = (label: string) => must(options().find((row) => row.textContent === label))
const valueText = () => must(trigger().firstElementChild?.lastElementChild).textContent

const key = async (name: string) => {
  const event = new KeyboardEvent('keydown', { key: name, cancelable: true })
  trigger().dispatchEvent(event)
  await nextTick()
  return event
}
const click = async (element: HTMLElement) => {
  element.click()
  await nextTick()
}

describe('Select', () => {
  it('is a combobox trigger with its value area and icon, its list closed', () => {
    mountSelect({ placeholder: 'Pick a platform' })
    expect(trigger().getAttribute('aria-haspopup')).toBe('listbox')
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    expect(trigger().getAttribute('aria-label')).toBe('Platform')
    expect(trigger().getAttribute('tabindex')).toBe('0')
    expect(trigger().hasAttribute('aria-controls')).toBe(false)
    expect(trigger().querySelector('svg')).not.toBeNull()
    expect(valueText()).toBe('Pick a platform')
    // The ghost stack holds every label and the placeholder, hidden.
    const ghost = must(trigger().querySelector('[aria-hidden="true"]'))
    expect(Array.from(ghost.children, (span) => span.textContent)).toEqual([
      'Web',
      'Android',
      'iOS',
      'Pick a platform',
    ])
    expect(rulesOf(trigger())).toContain('display:inline-flex')
    expect(rulesOf(trigger())).toContain('color:var(--gild-palette-primary-main)')
    expect(listbox()).toBeNull()
  })

  it('opens on a click, chooses an option, and closes', async () => {
    const wrapper = mountSelect()
    expect(valueText()).toBe('\u200B')
    await click(trigger())
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    expect(trigger().getAttribute('aria-controls')).toBe(listbox()?.id)
    expect(options().map((row) => row.textContent)).toEqual(['Web', 'Android', 'iOS'])
    expect(options()[0].id).toBe(`${listbox()?.id}-option-0`)
    expect(trigger().getAttribute('aria-activedescendant')).toBe(options()[0].id)
    await click(option('Android'))
    const select = wrapper.findComponent(Select)
    expect(select.emitted('change')).toEqual([['android']])
    expect(select.emitted('update:modelValue')).toEqual([['android']])
    expect(select.emitted('open')).toHaveLength(1)
    expect(select.emitted('close')).toHaveLength(1)
    expect(select.emitted('update:open')).toEqual([[true], [false]])
    expect(listbox()).toBeNull()
    expect(valueText()).toBe('Android')
    // Opened again, the chosen row is highlighted and selected.
    await click(trigger())
    expect(option('Android').getAttribute('aria-selected')).toBe('true')
    expect(trigger().getAttribute('aria-activedescendant')).toBe(option('Android').id)
    await click(trigger())
    expect(listbox()).toBeNull()
  })

  it('keeps the trigger focused: a press on the list is prevented', async () => {
    mountSelect({ defaultOpen: true })
    await nextTick()
    const press = new MouseEvent('mousedown', { cancelable: true, bubbles: true })
    must(listbox()).dispatchEvent(press)
    expect(press.defaultPrevented).toBe(true)
    expect(must(listbox()).getAttribute('aria-labelledby')).toBeNull()
  })

  it('walks the enabled rows with the keys, chooses with Enter, closes with Escape', async () => {
    const wrapper = mountSelect(
      {},
      {
        default: () => [
          item('web', 'Web', { disabled: '' }),
          item('android', 'Android'),
          item('ios', 'iOS'),
          item('linux', 'Linux', { disabled: true }),
        ],
      }
    )
    expect((await key('Tab')).defaultPrevented).toBe(false)
    expect((await key('Home')).defaultPrevented).toBe(false)
    expect((await key('ArrowDown')).defaultPrevented).toBe(true)
    expect(trigger().getAttribute('aria-activedescendant')).toBe(option('Android').id)
    await key('ArrowDown')
    expect(option('iOS').getAttribute('class')).toBeTruthy()
    expect(trigger().getAttribute('aria-activedescendant')).toBe(option('iOS').id)
    await key('ArrowDown')
    expect(trigger().getAttribute('aria-activedescendant')).toBe(option('iOS').id)
    await key('Home')
    expect(trigger().getAttribute('aria-activedescendant')).toBe(option('Android').id)
    await key('End')
    expect(trigger().getAttribute('aria-activedescendant')).toBe(option('iOS').id)
    await key('ArrowUp')
    expect(trigger().getAttribute('aria-activedescendant')).toBe(option('Android').id)
    await key('Enter')
    const select = wrapper.findComponent(Select)
    expect(select.emitted('change')).toEqual([['android']])
    expect(listbox()).toBeNull()
    await key(' ')
    expect(listbox()).not.toBeNull()
    expect((await key('Escape')).defaultPrevented).toBe(true)
    expect(listbox()).toBeNull()
    expect((await key('Escape')).defaultPrevented).toBe(false)
    await key('ArrowUp')
    expect(listbox()).not.toBeNull()
  })

  it('chooses nothing with Enter on a disabled or missing row', async () => {
    const wrapper = mountSelect({}, { default: () => [item('web', 'Web', { disabled: true })] })
    await key('Enter')
    expect(trigger().hasAttribute('aria-activedescendant')).toBe(false)
    await key('Enter')
    expect(wrapper.findComponent(Select).emitted('change')).toBeUndefined()
  })

  it('closes when the trigger loses focus, and not when it is closed', async () => {
    const wrapper = mountSelect()
    trigger().dispatchEvent(new FocusEvent('blur'))
    await nextTick()
    expect(wrapper.findComponent(Select).emitted('close')).toBeUndefined()
    await click(trigger())
    trigger().dispatchEvent(new FocusEvent('blur'))
    await nextTick()
    expect(listbox()).toBeNull()
  })

  it('chooses several with multiple, staying open, and lists them in option order', async () => {
    const wrapper = mountSelect({ multiple: true, defaultValue: 'web' })
    expect(valueText()).toBe('\u200B')
    await click(trigger())
    expect(listbox()?.getAttribute('aria-multiselectable')).toBe('true')
    await click(option('iOS'))
    await click(option('Web'))
    expect(listbox()).not.toBeNull()
    expect(valueText()).toBe('Web, iOS')
    expect(option('Web').getAttribute('aria-selected')).toBe('true')
    expect(option('Web').querySelector('svg')).not.toBeNull()
    await click(option('Web'))
    expect(wrapper.findComponent(Select).emitted('change')).toEqual([
      [['ios']],
      [['ios', 'web']],
      [['ios']],
    ])
  })

  it('follows v-model, value and v-model:open, and keeps its own otherwise', async () => {
    const model = ref<string | number | Array<string | number>>('ios')
    const isOpen = ref(false)
    mountThemed(() =>
      h(
        Select,
        {
          modelValue: model.value,
          'onUpdate:modelValue': (next: typeof model.value) => (model.value = next),
          open: isOpen.value,
          'onUpdate:open': (next: boolean) => (isOpen.value = next),
          'aria-label': 'Platform',
        },
        { default: platforms }
      )
    )
    expect(valueText()).toBe('iOS')
    await click(trigger())
    expect(isOpen.value).toBe(true)
    await nextTick()
    await click(option('Web'))
    expect(model.value).toBe('web')
    expect(isOpen.value).toBe(false)
    await nextTick()
    expect(valueText()).toBe('Web')
    document.body.innerHTML = ''
    const controlled = mountSelect({ value: 'android', open: true })
    await nextTick()
    await click(option('Web'))
    expect(controlled.findComponent(Select).emitted('change')).toEqual([['web']])
    expect(valueText()).toBe('Android')
    expect(listbox()).not.toBeNull()
  })

  it('shows renderValue in place of the labels', () => {
    mountSelect(
      { defaultValue: 'web' },
      { renderValue: ({ value }: { value: unknown }) => `Chosen: ${String(value)}` }
    )
    expect(valueText()).toBe('Chosen: web')
  })

  it('sizes to its value with autoWidth, and names its form value', () => {
    mountSelect({ autoWidth: true, multiple: true, value: ['web', 'ios'], name: 'platforms' })
    expect(must(trigger().firstElementChild).children).toHaveLength(1)
    expect(rulesOf(must(trigger().firstElementChild))).toContain('display:block')
    const hidden = must(document.querySelector<HTMLInputElement>('input[type="hidden"]'))
    expect(hidden.name).toBe('platforms')
    expect(hidden.value).toBe('web,ios')
  })

  it('takes its look, its icon, its style and its slots', async () => {
    const sheet = StyleSheet.create({ tight: { padding: 0 }, wide: { width: 300 } })
    mountSelect({
      variant: 'outlined',
      borderRadius: 'md',
      color: 'secondary',
      textColor: 'secondary',
      bg: 'paper',
      size: 'sm',
      iconName: 'menu',
      iconProps: { 'data-testid': 'icon' },
      class: 'mine',
      style: sheet.tight,
      'data-testid': 'trigger',
      m: 2,
      slotProps: {
        root: { 'data-root': 'yes' },
        value: { 'data-testid': 'value' },
        valueArea: { 'data-testid': 'area' },
        valueGhost: { 'data-testid': 'ghost' },
        listbox: { 'data-testid': 'list', className: 'listed' },
      },
      defaultOpen: true,
    })
    await nextTick()
    expect(trigger().getAttribute('data-testid')).toBe('trigger')
    expect(trigger().getAttribute('data-root')).toBe('yes')
    expect(trigger().classList.contains('mine')).toBe(true)
    expect(rulesOf(trigger())).toContain('padding:0')
    expect(rulesOf(trigger())).toContain('color:var(--gild-text-secondary)')
    expect(rulesOf(trigger())).toContain('margin:var(--gild-space-2)')
    expect(document.querySelector('[data-testid="value"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="area"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="ghost"]')).not.toBeNull()
    expect(must(document.querySelector('[data-testid="icon"]')).tagName).toBe('svg')
    expect(listbox()?.getAttribute('data-testid')).toBe('list')
    expect(listbox()?.classList.contains('listed')).toBe(true)
    // The surface is the field's, at least as wide as the trigger.
    const surface = rulesOf(must(listbox()?.parentElement))
    expect(surface).toContain('background-color:var(--gild-background-paper)')
    expect(surface).toMatch(/min-width:var\(--/)
    // The rows take Select's colors unless they have their own.
    expect(rulesOf(option('Web'))).toContain('var(--gild-text-secondary)')
  })

  it('lets a row keep its own colors, and renders what is not an option as it is', async () => {
    mountSelect(
      { defaultOpen: true },
      {
        default: () => [
          h('li', { role: 'separator' }),
          h('hr'),
          h(Fragment, [item('web', 'Web', { color: 'error', 'text-color': 'disabled' })]),
          h(Comment, 'skipped'),
          h(Text, 'skipped'),
          'loose text',
          item(2, 'Two'),
        ],
      }
    )
    await nextTick()
    expect(document.querySelector('[role="separator"]')).not.toBeNull()
    expect(options().map((row) => row.id.endsWith('-option-0'))).toEqual([true, false])
    expect(rulesOf(option('Web'))).toContain('var(--gild-text-disabled)')
    expect(rulesOf(option('Two'))).toContain('var(--gild-palette-primary-main)')
  })

  it('is disabled: not focusable, and the clicks and keys open nothing', async () => {
    mountSelect({ disabled: true })
    expect(trigger().getAttribute('tabindex')).toBe('-1')
    expect(trigger().getAttribute('aria-disabled')).toBe('true')
    await click(trigger())
    expect((await key('ArrowDown')).defaultPrevented).toBe(false)
    expect(listbox()).toBeNull()
  })

  describe('in a FormControl', () => {
    it('is named by its label, described by its helper text, and takes its state', async () => {
      mountThemed(() =>
        h(FormControl, { error: true, required: true, size: 'sm', color: 'secondary' }, () => [
          h(FormLabel, null, () => 'Platform'),
          h(Select, null, { default: platforms }),
          h(FormHelperText, null, () => 'Where it runs'),
        ])
      )
      await nextTick()
      const label = must(document.querySelector('label'))
      expect(trigger().getAttribute('aria-labelledby')).toBe(label.id)
      const helper = must(document.getElementById(must(trigger().getAttribute('aria-describedby'))))
      expect(helper.textContent).toBe('Where it runs')
      expect(trigger().getAttribute('aria-invalid')).toBe('true')
      expect(trigger().getAttribute('aria-required')).toBe('true')
      expect(trigger().id).not.toBe('')
      expect(rulesOf(trigger())).toContain('var(--gild-palette-error-main)')
    })

    it('takes labelId of its own over the label', async () => {
      mountThemed(() =>
        h(FormControl, null, () => [
          h(FormLabel, null, () => 'Platform'),
          h(Select, { labelId: 'mine' }, { default: platforms }),
        ])
      )
      await nextTick()
      expect(trigger().getAttribute('aria-labelledby')).toBe('mine')
    })
  })

  describe('native', () => {
    it('renders a NativeSelect of the options, their labels as text', () => {
      mountSelect(
        {
          native: true,
          placeholder: 'Pick',
          defaultValue: 'web',
          name: 'platform',
          labelId: 'label',
          class: 'mine',
          'data-testid': 'native',
          slotProps: { root: { 'data-testid': 'frame' }, value: { 'data-slot': 'value' } },
        },
        {
          default: () => [
            item('web', 'Web'),
            h(MenuItem, { value: 2 }, () => [h('b', 'Two'), h(Comment, 'x'), ' ', 2, null, true]),
            h(MenuItem, { value: 3 }, () => h(MenuItem, null, () => 'Nested')),
            h(MenuItem, { value: 4 }, 'Plain'),
            h(MenuItem, { value: 5 }, {}),
          ],
        }
      )
      const select = must(document.querySelector('select'))
      expect(select.name).toBe('platform')
      expect(select.value).toBe('web')
      expect(select.getAttribute('aria-label')).toBe('Platform')
      expect(select.getAttribute('aria-labelledby')).toBe('label')
      expect(select.getAttribute('data-testid')).toBe('native')
      expect(select.getAttribute('data-slot')).toBe('value')
      expect(Array.from(select.options, (row) => row.textContent)).toEqual([
        'Pick',
        'Web',
        'Two 2',
        'Nested',
        'Plain',
        '',
      ])
      const frame = must(document.querySelector('[data-testid="frame"]'))
      expect(frame.classList.contains('mine')).toBe(true)
    })

    it('emits the chosen value, and takes a single controlled value only', async () => {
      const wrapper = mountSelect({ native: true, value: ['web'] })
      const select = must(document.querySelector('select'))
      select.value = 'ios'
      select.dispatchEvent(new Event('change'))
      await nextTick()
      const component = wrapper.findComponent(Select)
      expect(component.emitted('change')).toEqual([['ios']])
      expect(component.emitted('update:modelValue')).toEqual([['ios']])
    })
  })

  it('renders its options under a theme of its own', () => {
    mountComponent(
      Select,
      { 'aria-label': 'Platform', defaultValue: 'ios' },
      { default: platforms },
      darkTheme
    )
    expect(valueText()).toBe('iOS')
  })
})
