import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { RangeInput } from '.'

const sliders = () => Array.from(document.querySelectorAll<HTMLInputElement>('input[type="range"]'))
const slider = (index = 0) => sliders()[index]
// The input sits in its thumb, in the root.
const root = () => must(slider().parentElement?.parentElement)
const thumbOf = (index = 0) => must(slider(index).parentElement)

const key = async (name: string, index = 0, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key: name, cancelable: true, ...init })
  slider(index).dispatchEvent(event)
  await nextTick()
  return event
}

// jsdom lays nothing out: the pointer needs a box - 200 wide and tall, its start at 100 - to be along.
const layOut = (width = 200, height = 200) =>
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 100,
    right: 100 + width,
    top: 100,
    bottom: 100 + height,
    width,
    height,
  } as DOMRect)

const pointer = async (type: string, x: number, init: Record<string, unknown> = {}) => {
  const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
    clientX: x,
    clientY: 100,
    pointerId: 1,
    button: 0,
    buttons: 1,
    ...init,
  })
  root().dispatchEvent(event)
  await nextTick()
  return event
}

/** The value the live variable of a property of the element holds now, on the element, where the engine writes it. */
const liveValueOf = (element: Element, property: string) => {
  const name = new RegExp(String.raw`${property}:var\((--[\w-]+)`).exec(rulesOf(element))?.[1]
  return (element as HTMLElement).style.getPropertyValue(name!)
}

afterEach(() => vi.restoreAllMocks())

describe('RangeInput', () => {
  it('has one native range input for a number, with its range and value', () => {
    mountComponent(RangeInput, { defaultValue: 30, 'aria-label': 'Volume' })
    expect(sliders()).toHaveLength(1)
    expect(slider().getAttribute('aria-label')).toBe('Volume')
    expect(slider().getAttribute('min')).toBe('0')
    expect(slider().getAttribute('max')).toBe('100')
    expect(slider().getAttribute('step')).toBe('1')
    expect(slider().value).toBe('30')
    expect(slider().getAttribute('aria-valuenow')).toBe('30')
    expect(slider().getAttribute('aria-orientation')).toBe('horizontal')
    expect(slider().dataset.index).toBe('0')
    expect(liveValueOf(thumbOf(), 'inset-inline-start')).toBe('30%')
  })

  it('starts at the least, and has an input for each value of a range, sorted and clamped', () => {
    mountComponent(RangeInput, { min: 10 })
    expect(slider().value).toBe('10')
    document.body.innerHTML = ''
    mountComponent(RangeInput, {
      defaultValue: [80, 120, 20],
      getAriaLabel: (index: number) => `t${index}`,
    })
    expect(sliders().map((input) => input.value)).toEqual(['20', '80', '100'])
    expect(sliders().map((input) => input.getAttribute('aria-label'))).toEqual(['t0', 't1', 't2'])
    document.body.innerHTML = ''
    mountComponent(RangeInput, { defaultValue: [] })
    expect(sliders()).toHaveLength(1)
  })

  it('has any step with none, and follows v-model', async () => {
    mountComponent(RangeInput, { step: null })
    expect(slider().getAttribute('step')).toBe('any')
    document.body.innerHTML = ''
    const model = ref<number | number[]>(40)
    mountThemed(() =>
      h(RangeInput, {
        modelValue: model.value,
        'onUpdate:modelValue': (value: number | number[]) => (model.value = value),
      })
    )
    await key('ArrowRight')
    expect(model.value).toBe(41)
    expect(slider().value).toBe('41')
    document.body.innerHTML = ''
    mountComponent(RangeInput, { value: [5, 6] })
    expect(sliders().map((input) => input.value)).toEqual(['5', '6'])
  })

  it('tells a change with a target a form library can read, and commits after a key', async () => {
    const wrapper = mountComponent(RangeInput, { defaultValue: 10, name: 'volume' })
    const event = await key('ArrowUp')
    expect(event.defaultPrevented).toBe(true)
    const input = wrapper.findComponent(RangeInput)
    const [changed, value, thumb] = input.emitted('change')![0] as [Event, number, number]
    expect(changed.target).toEqual({ value: 11, name: 'volume' })
    expect([value, thumb]).toEqual([11, 0])
    expect(input.emitted('changeCommitted')?.[0][1]).toBe(11)
  })

  describe('keys', () => {
    it('step, by the large step with Shift and Page, to the ends with Home and End', async () => {
      mountComponent(RangeInput, { defaultValue: 50, shiftStep: 20 })
      await key('ArrowLeft')
      expect(slider().value).toBe('49')
      await key('ArrowUp', 0, { shiftKey: true })
      expect(slider().value).toBe('69')
      await key('PageDown')
      expect(slider().value).toBe('49')
      await key('End')
      expect(slider().value).toBe('100')
      await key('Home')
      expect(slider().value).toBe('0')
      expect((await key('a')).defaultPrevented).toBe(false)
    })

    it('go the other way right to left', async () => {
      mountThemed(() => h('div', { dir: 'rtl' }, [h(RangeInput, { defaultValue: 50 })]))
      await key('ArrowLeft')
      expect(slider().value).toBe('51')
    })

    it('go from mark to mark with no step, and move nothing with no marks', async () => {
      const wrapper = mountComponent(RangeInput, {
        step: null,
        marks: [{ value: 0 }, { value: 30 }, { value: 70 }],
        defaultValue: 30,
      })
      await key('ArrowRight')
      expect(slider().value).toBe('70')
      wrapper.unmount()
      const bare = mountComponent(RangeInput, { step: null, defaultValue: 30 })
      await key('ArrowRight')
      expect(bare.findComponent(RangeInput).emitted('change')).toBeUndefined()
    })

    it("move a range's thumb past its neighbour, the focus following it, or stop at it", async () => {
      const wrapper = mountComponent(RangeInput, { defaultValue: [40, 41] })
      slider(0).focus()
      await key('ArrowRight')
      await key('ArrowRight')
      expect(sliders().map((input) => input.value)).toEqual(['41', '42'])
      expect(document.activeElement).toBe(slider(1))
      wrapper.unmount()
      mountComponent(RangeInput, { defaultValue: [40, 41], shouldSwapThumbs: false })
      await key('ArrowRight')
      await key('ArrowRight')
      expect(sliders().map((input) => input.value)).toEqual(['41', '41'])
    })
  })

  it('takes a change the native input reports, snapped to a mark with no step', async () => {
    const wrapper = mountComponent(RangeInput, { defaultValue: 10 })
    slider().value = '25'
    slider().dispatchEvent(new Event('input'))
    await nextTick()
    expect(wrapper.findComponent(RangeInput).emitted('change')?.[0][1]).toBe(25)
    wrapper.unmount()
    const marked = mountComponent(RangeInput, {
      step: null,
      marks: [{ value: 0 }, { value: 50 }],
    })
    slider().value = '30'
    slider().dispatchEvent(new Event('input'))
    expect(marked.findComponent(RangeInput).emitted('change')?.[0][1]).toBe(50)
    marked.unmount()
    const free = mountComponent(RangeInput, { step: null })
    slider().value = '33'
    slider().dispatchEvent(new Event('input'))
    expect(free.findComponent(RangeInput).emitted('change')?.[0][1]).toBe(33)
  })

  it("draws its rail in the controls' track, whatever the color", () => {
    mountComponent(RangeInput, { color: 'error' })
    expect(rulesOf(must(root().firstElementChild))).toContain(
      'background-color:var(--gild-control-track)'
    )
  })

  describe('the pointer', () => {
    it('sets the value under a press, focuses the thumb, follows a drag and commits on release', async () => {
      layOut()
      const wrapper = mountComponent(RangeInput)
      const down = await pointer('pointerdown', 150)
      expect(down.defaultPrevented).toBe(true)
      expect(slider().value).toBe('25')
      expect(document.activeElement).toBe(slider())
      expect(rulesOf(thumbOf())).toContain('box-shadow:0 0 0')
      // Under the ring, the shadow of a Switch's thumb.
      expect(rulesOf(thumbOf())).toContain('0px 1px 3px 0px')
      await pointer('pointermove', 200)
      await pointer('pointermove', 200)
      await pointer('pointermove', 300, { pointerId: 2 })
      expect(slider().value).toBe('50')
      await pointer('pointerup', 200, { pointerId: 2 })
      await pointer('pointerup', 200)
      const input = wrapper.findComponent(RangeInput)
      expect(input.emitted('change')?.map(([, value]) => value)).toEqual([25, 50])
      expect(input.emitted('changeCommitted')).toEqual([[expect.anything(), 50]])
      await pointer('pointermove', 250)
      expect(slider().value).toBe('50')
    })

    it('commits the value a press began with, and ends a drag with no button down, cancelled or lost', async () => {
      layOut()
      const wrapper = mountComponent(RangeInput, { defaultValue: 25 })
      const input = wrapper.findComponent(RangeInput)
      await pointer('pointerdown', 150)
      await pointer('pointerup', 150)
      expect(input.emitted('changeCommitted')?.[0][1]).toBe(25)
      for (const end of ['pointercancel', 'lostpointercapture']) {
        await pointer('pointerdown', 150)
        await pointer(end, 150)
      }
      await pointer('pointerdown', 150)
      await pointer('pointermove', 250, { buttons: 0 })
      expect(input.emitted('changeCommitted')).toHaveLength(4)
      expect(slider().value).toBe('25')
    })

    it('counts from the right right to left', async () => {
      layOut()
      mountThemed(() => h('div', { dir: 'rtl' }, [h(RangeInput)]))
      await pointer('pointerdown', 150)
      expect(slider().value).toBe('75')
    })

    it('counts up from the bottom when vertical', async () => {
      layOut()
      mountComponent(RangeInput, { orientation: 'vertical' })
      await pointer('pointerdown', 0, { clientY: 250 })
      expect(slider().value).toBe('25')
      expect(slider().getAttribute('aria-orientation')).toBe('vertical')
      expect(liveValueOf(thumbOf(), 'bottom')).toBe('25%')
    })

    it('ignores a press that is not the primary one, a prevented one, with no box, and any when disabled', async () => {
      layOut(0, 0)
      const wrapper = mountComponent(RangeInput)
      await pointer('pointerdown', 150)
      vi.restoreAllMocks()
      layOut()
      await pointer('pointerdown', 150, { button: 2 })
      const prevented = Object.assign(
        new Event('pointerdown', { bubbles: true, cancelable: true }),
        {
          clientX: 150,
          clientY: 100,
          pointerId: 1,
          button: 0,
        }
      )
      prevented.preventDefault()
      root().dispatchEvent(prevented)
      expect(wrapper.findComponent(RangeInput).emitted('change')).toBeUndefined()
      wrapper.unmount()
      const off = mountComponent(RangeInput, { disabled: true })
      await pointer('pointerdown', 150)
      expect(off.findComponent(RangeInput).emitted('change')).toBeUndefined()
      expect(slider().disabled).toBe(true)
      expect(rulesOf(root())).toContain('pointer-events:none')
    })

    it('takes the nearest thumb of a range, keeps it through a drag, keeps the others out of its way, and a mid-drag loss of box', async () => {
      const box = layOut()
      mountComponent(RangeInput, { defaultValue: [20, 80] })
      await pointer('pointerdown', 260)
      expect(sliders().map((input) => input.value)).toEqual(['20', '80'])
      expect(rulesOf(thumbOf(0))).toContain('pointer-events:none')
      expect(rulesOf(thumbOf(1))).toContain('z-index:1')
      box.mockReturnValue({ left: 100, bottom: 300, width: 0, height: 0 } as DOMRect)
      await pointer('pointermove', 280)
      expect(slider(1).value).toBe('80')
    })

    it('captures the pointer while it drags, and lets it go on release', async () => {
      layOut()
      mountComponent(RangeInput)
      const captured = new Set<number>()
      Object.assign(root(), {
        setPointerCapture: (id: number) => captured.add(id),
        hasPointerCapture: (id: number) => captured.has(id),
        releasePointerCapture: (id: number) => captured.delete(id),
      })
      await pointer('pointerdown', 150)
      expect(captured.has(1)).toBe(true)
      await pointer('pointerup', 150)
      expect(captured.size).toBe(0)
    })

    it('snaps to the nearest mark with no step', async () => {
      layOut()
      mountComponent(RangeInput, { step: null, marks: [{ value: 0 }, { value: 60 }] })
      await pointer('pointerdown', 190)
      expect(slider().value).toBe('60')
    })
  })

  describe('marks', () => {
    it('are one at every step for true, lit while the track covers them', () => {
      mountComponent(RangeInput, { marks: true, step: 25, defaultValue: 50 })
      const marks = Array.from(document.querySelectorAll('[data-mark]'))
      expect(marks.map((mark) => mark.getAttribute('data-mark'))).toEqual([
        '0',
        '25',
        '50',
        '75',
        '100',
      ])
      expect(rulesOf(marks[0])).toContain('opacity:0.5')
      expect(rulesOf(marks[4])).toContain('opacity:1')
    })

    it('show their labels under them, and only the marks inside the range', () => {
      mountComponent(RangeInput, {
        marks: [
          { value: 0, label: 'Low' },
          { value: 100, label: h('b', 'High') },
          { value: 150, label: 'Out' },
          { value: 50 },
        ],
        slotProps: { mark: { className: 'tick' }, markLabel: { className: 'caption' } },
      })
      const labels = Array.from(document.querySelectorAll('.caption'))
      expect(labels.map((label) => label.textContent)).toEqual(['Low', 'High'])
      expect(labels[0].getAttribute('aria-hidden')).toBe('true')
      expect(document.querySelectorAll('.tick')).toHaveLength(3)
      expect(rulesOf(labels[0])).toContain('transform:translateX(-50%)')
    })

    it('are drawn beside a vertical slider', () => {
      mountComponent(RangeInput, { orientation: 'vertical', marks: [{ value: 50, label: 'Half' }] })
      const label = must(document.querySelector('[aria-hidden="true"]'))
      expect(rulesOf(label)).toContain('transform:translateY(50%)')
    })
  })

  describe('the track', () => {
    const track = () => must(root().children[1])

    it('runs from the start for a number', () => {
      mountComponent(RangeInput, { defaultValue: 30 })
      expect(liveValueOf(track(), 'inset-inline-start')).toBe('0%')
      expect(liveValueOf(track(), 'width')).toBe('30%')
    })

    it('runs between the thumbs for a range', () => {
      mountComponent(RangeInput, { defaultValue: [20, 70] })
      expect(liveValueOf(track(), 'inset-inline-start')).toBe('20%')
      expect(liveValueOf(track(), 'width')).toBe('50%')
    })

    it('is not drawn when false, and inverted fills the rest', () => {
      mountComponent(RangeInput, { track: false, marks: [{ value: 0 }] })
      expect(root().children).toHaveLength(3)
      expect(rulesOf(must(document.querySelector('[data-mark]')))).toContain('opacity:1')
      document.body.innerHTML = ''
      mountComponent(RangeInput, { track: 'inverted' })
      expect(rulesOf(must(root().children[0]))).toContain(
        'background-color:var(--gild-palette-primary-main)'
      )
    })
  })

  describe('the value label', () => {
    const label = () => document.querySelector('[aria-hidden="true"]')

    it('is not drawn when off, and always shown when on, saying formatValueLabel', () => {
      mountComponent(RangeInput, { defaultValue: 3 })
      expect(label()).toBeNull()
      document.body.innerHTML = ''
      mountComponent(RangeInput, {
        defaultValue: 3,
        valueLabel: 'on',
        scale: (value: number) => value * 10,
        formatValueLabel: (value: number) => `${value}%`,
      })
      expect(label()?.textContent).toBe('30%')
      expect(rulesOf(must(label()))).toContain('visibility:visible')
      expect(rulesOf(must(label()))).toContain('transform:translateX(-50%)')
    })

    it('shows while a thumb is hovered or focused, with auto', async () => {
      mountComponent(RangeInput, { defaultValue: 3, valueLabel: 'auto', orientation: 'vertical' })
      expect(label()?.textContent).toBe('3')
      expect(rulesOf(must(label()))).toContain('visibility:hidden')
      thumbOf().dispatchEvent(new MouseEvent('mouseenter'))
      await nextTick()
      expect(rulesOf(must(label()))).toContain('visibility:visible')
      thumbOf().dispatchEvent(new MouseEvent('mouseleave'))
      slider().dispatchEvent(new FocusEvent('focus'))
      await nextTick()
      expect(rulesOf(must(label()))).toContain('visibility:visible')
      slider().dispatchEvent(new FocusEvent('blur'))
      await nextTick()
      expect(rulesOf(must(label()))).toContain('visibility:hidden')
    })
  })

  it('announces the scaled value, and the text it is given', () => {
    mountComponent(RangeInput, {
      defaultValue: 2,
      max: 10,
      scale: (value: number) => value * 2,
      getAriaValueText: (value: number, index: number) => `${value} at ${index}`,
    })
    expect(slider().getAttribute('aria-valuenow')).toBe('4')
    expect(slider().getAttribute('aria-valuemax')).toBe('20')
    expect(slider().getAttribute('aria-valuetext')).toBe('4 at 0')
  })

  it('submits each thumb under its name', () => {
    mountComponent(RangeInput, { defaultValue: [1, 2], name: 'span' })
    expect(sliders().map((input) => input.name)).toEqual(['span', 'span'])
  })

  it('puts aria-* on every thumb, data-* and id on the first, and class, style and style props on the root', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.7 } })
    mountComponent(RangeInput, {
      defaultValue: [1, 2],
      id: 'r',
      'aria-label': 'Span',
      'aria-describedby': 'hint',
      'aria-description': 'more',
      'data-testid': 'range',
      class: 'mine',
      style: sheet.own,
      m: 2,
      width: 300,
      size: 'lg',
      error: true,
      slotProps: {
        rail: { className: 'rail' },
        track: { className: 'track' },
        thumb: { className: 'thumb' },
        input: { className: 'input' },
      },
    })
    expect(sliders().map((input) => input.getAttribute('aria-description'))).toEqual([
      'more',
      'more',
    ])
    expect(sliders().map((input) => input.getAttribute('aria-describedby'))).toEqual([
      'hint',
      'hint',
    ])
    expect(sliders().map((input) => input.dataset.testid)).toEqual(['range', undefined])
    expect(sliders().map((input) => input.id)).toEqual(['r', ''])
    expect(sliders().every((input) => input.getAttribute('aria-invalid') === 'true')).toBe(true)
    expect(root().classList).toContain('mine')
    const rules = rulesOf(root())
    expect(rules).toContain('opacity:0.7')
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(rules).toContain('width:300px')
    expect(rules).toContain('height:var(--gild-icon-lg)')
    expect(rulesOf(thumbOf())).toContain('background-color:var(--gild-palette-error-main)')
    expect(root().querySelectorAll('.rail, .track, .thumb, .input')).toHaveLength(6)
  })

  describe('in a FormControl', () => {
    it('is targeted by its FormLabel on the first thumb, named by it on each, described by its helper', async () => {
      mountThemed(() =>
        h(FormControl, { id: 'span', disabled: true, size: 'sm', color: 'secondary' }, () => [
          h(FormLabel, null, () => 'Span'),
          h(RangeInput, { defaultValue: [1, 2] }),
          h(FormHelperText, null, () => 'Help'),
        ])
      )
      await nextTick()
      expect(slider().id).toBe('span')
      expect(sliders().map((input) => input.getAttribute('aria-labelledby'))).toEqual([
        'span-label',
        'span-label',
      ])
      expect(slider().getAttribute('aria-describedby')).toBe('span-helper')
      expect(sliders().every((input) => input.disabled)).toBe(true)
      expect(rulesOf(thumbOf())).toContain('background-color:var(--gild-palette-secondary-main)')
    })
  })

  it("takes the theme's defaults, its own props winning", async () => {
    const themes = defineThemes({ light: darkTheme }, {
      RangeInput: {
        defaultProps: {
          size: 'sm',
          color: 'secondary',
          orientation: 'vertical',
          track: 'inverted',
          step: 5,
          shiftStep: 50,
          valueLabel: 'on',
          shouldSwapThumbs: false,
        },
      },
    } satisfies ThemeComponents)
    mountComponent(RangeInput, { defaultValue: [10, 15] }, {}, themes.light)
    expect(slider().getAttribute('aria-orientation')).toBe('vertical')
    expect(slider().getAttribute('step')).toBe('5')
    await key('ArrowUp')
    await key('ArrowUp')
    expect(sliders().map((input) => input.value)).toEqual(['15', '15'])
    await key('PageUp', 1)
    expect(slider(1).value).toBe('65')
    expect(document.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2)
  })
})
