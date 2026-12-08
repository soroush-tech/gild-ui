import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { NumberInput, useHoldRepeat, type UseHoldRepeatOptions } from '.'

const field = () => must(document.querySelector<HTMLInputElement>('[role="spinbutton"]'))
const increase = () => must(document.querySelector<HTMLButtonElement>('[aria-label="up"]'))
const decrease = () => must(document.querySelector<HTMLButtonElement>('[aria-label="down"]'))
const labels = { incrementLabel: 'up', decrementLabel: 'down' }

const type = async (text: string) => {
  field().value = text
  field().dispatchEvent(new Event('input'))
  await nextTick()
}
const key = async (name: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key: name, cancelable: true, ...init })
  field().dispatchEvent(event)
  await nextTick()
  return event
}
const pointer = (type: string, init: { button?: number } = {}) =>
  Object.assign(new Event(type, { bubbles: true, cancelable: true }), { button: 0, ...init })

afterEach(() => vi.useRealTimers())

describe('NumberInput', () => {
  it('is a spinbutton with its number and range, in a text input', () => {
    mountComponent(NumberInput, { defaultValue: 5, min: 0, max: 10 })
    expect(field().value).toBe('5')
    expect(field().getAttribute('type')).toBe('text')
    expect(field().getAttribute('aria-valuenow')).toBe('5')
    expect(field().getAttribute('aria-valuemin')).toBe('0')
    expect(field().getAttribute('aria-valuemax')).toBe('10')
    expect(field().hasAttribute('aria-invalid')).toBe(false)
  })

  it('is empty with no number', () => {
    mountComponent(NumberInput)
    expect(field().value).toBe('')
    expect(field().hasAttribute('aria-valuenow')).toBe(false)
  })

  // FAILS until the shared `shouldForwardProp`s filter Vue's attribute names: the web's list knows
  // `inputMode`, `autoComplete`, `readOnly` and `tabIndex`, not the `inputmode`, `autocomplete`,
  // `readonly` and `tabindex` Vue writes.
  it('takes the attributes of a spinbutton: its keyboard, no autocomplete, read-only, buttons out of the tab order', () => {
    mountComponent(NumberInput, { min: 0, readOnly: true, ...labels })
    expect(field().getAttribute('inputmode')).toBe('numeric')
    expect(field().getAttribute('autocomplete')).toBe('off')
    expect(field().hasAttribute('readonly')).toBe(true)
    expect(increase().getAttribute('tabindex')).toBe('-1')
    document.body.innerHTML = ''
    mountComponent(NumberInput)
    expect(field().getAttribute('inputmode')).toBe('decimal')
  })

  it('tells the number as it is typed, keeping the text until it is settled, then formats it', async () => {
    const wrapper = mountComponent(NumberInput, { min: 0, max: 10 })
    const input = wrapper.findComponent(NumberInput)
    await type('12.')
    expect(field().value).toBe('12.')
    expect(input.emitted('change')).toEqual([[12]])
    expect(input.emitted('update:modelValue')).toEqual([[12]])
    await type('-')
    expect(input.emitted('change')).toHaveLength(1)
    await type('')
    expect(input.emitted('change')?.at(-1)).toEqual([null])
    await type('42')
    field().dispatchEvent(new Event('blur'))
    await nextTick()
    expect(field().value).toBe('10')
    expect(input.emitted('changeCommitted')).toEqual([[10]])
    await type('3')
    await key('Enter')
    expect(input.emitted('changeCommitted')?.at(-1)).toEqual([3])
  })

  it('has nothing to settle on a blur when nothing was typed', async () => {
    const wrapper = mountComponent(NumberInput, { defaultValue: 1 })
    field().dispatchEvent(new Event('blur'))
    await nextTick()
    expect(wrapper.findComponent(NumberInput).emitted('changeCommitted')).toBeUndefined()
  })

  it('follows v-model, and a null is none', async () => {
    const model = ref<number | null>(4)
    mountThemed(() =>
      h(NumberInput, {
        modelValue: model.value,
        'onUpdate:modelValue': (value: number | null) => (model.value = value),
      })
    )
    expect(field().value).toBe('4')
    await key('ArrowUp')
    expect(model.value).toBe(5)
    expect(field().value).toBe('5')
    model.value = null
    await nextTick()
    expect(field().value).toBe('')
    const controlled = mountComponent(NumberInput, { value: 7 })
    expect(controlled.findAll('input').at(-1)?.element.value).toBe('7')
  })

  it('steps by the keys - small with Alt, large with Shift - and goes to its ends', async () => {
    const wrapper = mountComponent(NumberInput, { defaultValue: 5, min: 0, max: 100 })
    const input = wrapper.findComponent(NumberInput)
    const up = await key('ArrowUp')
    expect(up.defaultPrevented).toBe(true)
    expect(field().value).toBe('6')
    await key('ArrowDown', { altKey: true })
    expect(field().value).toBe('5.9')
    await key('ArrowUp', { shiftKey: true })
    expect(field().value).toBe('15.9')
    await key('End')
    expect(field().value).toBe('100')
    await key('Home')
    expect(field().value).toBe('0')
    const other = await key('a')
    expect(other.defaultPrevented).toBe(false)
    expect(input.emitted('changeCommitted')).toHaveLength(5)
  })

  it('snaps a step to the grid of the step when told', async () => {
    mountComponent(NumberInput, { defaultValue: 1.4, shouldSnapOnStep: true })
    await key('ArrowUp')
    expect(field().value).toBe('2')
  })

  it('takes no change when it is read-only or disabled', async () => {
    const wrapper = mountComponent(NumberInput, { defaultValue: 1, readOnly: true, ...labels })
    await key('ArrowUp')
    expect(field().value).toBe('1')
    expect(increase().disabled).toBe(true)
    increase().dispatchEvent(new MouseEvent('click', { detail: 0 }))
    expect(wrapper.findComponent(NumberInput).emitted('change')).toBeUndefined()
    wrapper.unmount()
    mountComponent(NumberInput, { defaultValue: 1, disabled: true })
    expect(field().disabled).toBe(true)
    expect(rulesOf(must(field().parentElement))).toContain('opacity:0.5')
  })

  it('writes and reads the number in its locale and format', async () => {
    mountComponent(NumberInput, { defaultValue: 1.5, locale: 'de-DE' })
    expect(field().value).toBe('1,5')
    await type('2,25')
    expect(field().getAttribute('aria-valuenow')).toBe('2.25')
    document.body.innerHTML = ''
    mountComponent(NumberInput, {
      defaultValue: 0.5,
      locale: 'en-US',
      format: { style: 'percent' },
    })
    expect(field().value).toBe('50%')
  })

  it('submits the raw number through a hidden input, off when disabled, and none without a name', () => {
    const wrapper = mountComponent(NumberInput, { defaultValue: 3, name: 'count' })
    const hidden = must(document.querySelector<HTMLInputElement>('input[type="hidden"]'))
    expect(hidden.name).toBe('count')
    expect(hidden.value).toBe('3')
    wrapper.unmount()
    mountComponent(NumberInput, { name: 'count', disabled: true })
    const off = must(document.querySelector<HTMLInputElement>('input[type="hidden"]'))
    expect(off.value).toBe('')
    expect(off.disabled).toBe(true)
    document.body.innerHTML = ''
    mountComponent(NumberInput)
    expect(document.querySelector('input[type="hidden"]')).toBeNull()
  })

  it('puts its aria and data attributes on the field, class, style and style props on the frame', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.7 } })
    mountComponent(NumberInput, {
      id: 'n',
      placeholder: 'Count',
      autoFocus: true,
      'aria-label': 'Count',
      'aria-describedby': 'hint',
      'data-testid': 'field',
      class: 'mine',
      style: sheet.own,
      m: 2,
      width: 200,
      error: true,
    })
    expect(field().getAttribute('aria-label')).toBe('Count')
    expect(field().getAttribute('aria-describedby')).toBe('hint')
    expect(field().getAttribute('aria-invalid')).toBe('true')
    expect(field().dataset.testid).toBe('field')
    expect(field().id).toBe('n')
    expect(field().placeholder).toBe('Count')
    const frame = must(field().parentElement)
    expect(frame.classList).toContain('mine')
    const rules = rulesOf(frame)
    expect(rules).toContain('opacity:0.7')
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(rules).toContain('width:200px')
    expect(rules).toContain('border-color:var(--gild-palette-error-main)')
  })

  it('takes its slots and its slotProps', () => {
    mountComponent(
      NumberInput,
      {
        spinButtons: 'sides',
        ...labels,
        slotProps: {
          root: { 'data-testid': 'frame' },
          input: { className: 'in' },
          content: { className: 'unit' },
          increment: { className: 'inc' },
          decrement: { className: 'dec' },
        },
      },
      { startContent: () => '$', endContent: () => 'px' }
    )
    const frame = must(document.querySelector<HTMLElement>('[data-testid="frame"]'))
    const parts = Array.from(frame.children)
    expect(parts.map((part) => part.tagName.toLowerCase())).toEqual([
      'button',
      'span',
      'input',
      'span',
      'button',
    ])
    expect(parts[1].textContent).toBe('$')
    expect(parts[3].textContent).toBe('px')
    expect(parts[1].classList).toContain('unit')
    expect(field().classList).toContain('in')
    expect(decrease().classList).toContain('dec')
    expect(increase().classList).toContain('inc')
    expect(rulesOf(field())).toContain('text-align:center')
    expect(rulesOf(parts[1])).toContain('padding-inline-start')
    expect(rulesOf(parts[3])).toContain('padding-inline-end')
  })

  describe('spin buttons', () => {
    it('are stacked at the end by default, an increase over a decrease, or none', () => {
      const wrapper = mountComponent(NumberInput, {
        ...labels,
        slotProps: { spinButtons: { className: 'spin' } },
      })
      const column = must(increase().parentElement)
      expect(column.classList).toContain('spin')
      expect(Array.from(column.children)).toEqual([increase(), decrease()])
      expect(increase().type).toBe('button')
      wrapper.unmount()
      mountComponent(NumberInput, { spinButtons: 'none' })
      expect(document.querySelector('button')).toBeNull()
    })

    it('step on a click no press came before, and keep the focus on a press', async () => {
      mountComponent(NumberInput, { defaultValue: 1, ...labels })
      increase().dispatchEvent(new MouseEvent('click', { detail: 0 }))
      await nextTick()
      expect(field().value).toBe('2')
      increase().dispatchEvent(new MouseEvent('click', { detail: 1 }))
      await nextTick()
      expect(field().value).toBe('2')
      const down = new MouseEvent('mousedown', { cancelable: true })
      decrease().dispatchEvent(down)
      expect(down.defaultPrevented).toBe(true)
    })

    it('repeat while held, after a pause, and stop on release, leave and cancel', async () => {
      vi.useFakeTimers()
      mountComponent(NumberInput, { defaultValue: 0, ...labels })
      increase().dispatchEvent(pointer('pointerdown'))
      await nextTick()
      expect(field().value).toBe('1')
      vi.advanceTimersByTime(400 + 60 * 2)
      await nextTick()
      expect(field().value).toBe('3')
      for (const end of ['pointerup', 'pointerleave', 'pointercancel']) {
        increase().dispatchEvent(pointer(end))
      }
      vi.advanceTimersByTime(1000)
      await nextTick()
      expect(field().value).toBe('3')
      decrease().dispatchEvent(pointer('pointerdown', { button: 2 }))
      await nextTick()
      expect(field().value).toBe('3')
    })

    it('stop repeating when the button goes off at the end of the range', async () => {
      vi.useFakeTimers()
      mountComponent(NumberInput, { defaultValue: 8, max: 10, ...labels })
      increase().dispatchEvent(pointer('pointerdown'))
      vi.advanceTimersByTime(400 + 60 * 5)
      await nextTick()
      expect(field().value).toBe('10')
      expect(increase().disabled).toBe(true)
      expect(decrease().disabled).toBe(false)
    })
  })

  describe('the wheel', () => {
    const wheel = (deltaY: number) => {
      const event = Object.assign(new Event('wheel', { cancelable: true }), { deltaY })
      field().dispatchEvent(event)
      return event
    }

    it('steps a focused field, up for a wheel up, with the page held still', async () => {
      mountComponent(NumberInput, { defaultValue: 5, shouldScrubOnWheel: true })
      field().focus()
      expect(wheel(-1).defaultPrevented).toBe(true)
      await nextTick()
      expect(field().value).toBe('6')
      wheel(1)
      await nextTick()
      expect(field().value).toBe('5')
    })

    it('does nothing to a field that is not focused, or when not asked to', async () => {
      const wrapper = mountComponent(NumberInput, { defaultValue: 5, shouldScrubOnWheel: true })
      expect(wheel(-1).defaultPrevented).toBe(false)
      wrapper.unmount()
      mountComponent(NumberInput, { defaultValue: 5 })
      field().focus()
      expect(wheel(-1).defaultPrevented).toBe(false)
      await nextTick()
      expect(field().value).toBe('5')
    })
  })

  describe('in a FormControl', () => {
    it('takes the id, the state and the helper text of its field, its own props winning', async () => {
      mountThemed(() =>
        h(
          FormControl,
          { id: 'count', error: true, required: true, size: 'lg', fullWidth: true },
          () => [h(NumberInput), h(FormHelperText, null, () => 'Help')]
        )
      )
      await nextTick()
      expect(field().id).toBe('count')
      expect(field().required).toBe(true)
      expect(field().getAttribute('aria-invalid')).toBe('true')
      expect(field().getAttribute('aria-describedby')).toBe('count-helper')
      const rules = rulesOf(must(field().parentElement))
      expect(rules).toContain('display:flex')
      expect(rules).toContain('width:100%')
    })

    it('is a block as wide as it is in a field, and in a line out of one', () => {
      mountThemed(() => h(FormControl, null, () => h(NumberInput)))
      const rules = rulesOf(must(field().parentElement))
      expect(rules).toContain('width:fit-content')
      document.body.innerHTML = ''
      mountComponent(NumberInput)
      expect(rulesOf(must(field().parentElement))).toContain('display:inline-flex')
    })
  })

  it("takes the theme's defaults, its own props winning", async () => {
    const themes = defineThemes({ light: darkTheme }, {
      NumberInput: {
        defaultProps: {
          variant: 'underline',
          size: 'sm',
          color: 'secondary',
          spinButtons: 'sides',
          step: 5,
          smallStep: 2,
          largeStep: 50,
          shouldSnapOnStep: true,
          shouldScrubOnWheel: true,
          incrementLabel: 'up',
          decrementLabel: 'down',
        },
      },
    } satisfies ThemeComponents)
    mountComponent(NumberInput, { defaultValue: 1 }, {}, themes.light)
    expect(increase().getAttribute('aria-label')).toBe('up')
    expect(decrease().getAttribute('aria-label')).toBe('down')
    // A step of 5, then a small step of 2 and a large one of 50, each snapped to the grid of 5.
    await key('ArrowUp')
    expect(field().value).toBe('5')
    await key('ArrowUp', { altKey: true })
    expect(field().value).toBe('5')
    await key('ArrowUp', { shiftKey: true })
    expect(field().value).toBe('55')
    field().focus()
    field().dispatchEvent(Object.assign(new Event('wheel', { cancelable: true }), { deltaY: -1 }))
    await nextTick()
    expect(field().value).toBe('60')
    const frame = rulesOf(must(field().parentElement))
    expect(frame).toContain('border-color:var(--gild-palette-secondary-light)')
  })
})

describe('useHoldRepeat', () => {
  const Holder = defineComponent(
    function Holder(props: { action: () => void; options?: UseHoldRepeatOptions }, { expose }) {
      expose(useHoldRepeat(() => props.action(), props.options))
      return () => null
    },
    { props: ['action', 'options'] }
  )

  it('runs at once, then again every interval after the delay, until stopped or gone', () => {
    vi.useFakeTimers()
    const action = vi.fn()
    const wrapper = mount(Holder, { props: { action, options: { delay: 100, interval: 10 } } })
    const hold = wrapper.vm as unknown as ReturnType<typeof useHoldRepeat>
    hold.start()
    expect(action).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(100 + 30)
    expect(action).toHaveBeenCalledTimes(4)
    hold.stop()
    vi.advanceTimersByTime(100)
    expect(action).toHaveBeenCalledTimes(4)
    hold.start()
    wrapper.unmount()
    vi.advanceTimersByTime(1000)
    expect(action).toHaveBeenCalledTimes(5)
  })

  it('waits 400ms and repeats every 60ms by default', () => {
    vi.useFakeTimers()
    const action = vi.fn()
    const hold = mount(Holder, { props: { action } }).vm as unknown as ReturnType<
      typeof useHoldRepeat
    >
    hold.start()
    vi.advanceTimersByTime(400 + 60 * 2)
    expect(action).toHaveBeenCalledTimes(3)
  })
})
