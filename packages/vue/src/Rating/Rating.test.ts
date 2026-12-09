import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { Rating } from '.'

const radios = () => Array.from(document.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
const radio = (value: string) =>
  must(document.querySelector<HTMLInputElement>(`input[type="radio"][value="${value}"]`))
const group = () => must(document.querySelector<HTMLElement>('[role="radiogroup"]'))
const iconOf = (value: string) => must(radio(value).closest('label')?.firstElementChild)
const isFilled = (value: string) =>
  rulesOf(iconOf(value)).includes('color:var(--gild-palette-warning-main)')

const choose = async (value: string) => {
  radio(value).checked = true
  radio(value).dispatchEvent(new Event('change'))
  await nextTick()
}
const box = (element: HTMLElement, left = 0, width = 100) =>
  vi
    .spyOn(element, 'getBoundingClientRect')
    .mockReturnValue({ left, right: left + width, width } as DOMRect)
const move = async (clientX: number) => {
  group().dispatchEvent(new MouseEvent('mousemove', { clientX }))
  await nextTick()
}

afterEach(() => vi.restoreAllMocks())

describe('Rating', () => {
  it('is a group of radios, one per item, named by their number, none chosen at first', () => {
    mountComponent(Rating, { name: 'stars' })
    expect(radios().map((item) => item.value)).toEqual(['1', '2', '3', '4', '5'])
    expect(radios().every((item) => item.name === 'stars' && !item.checked)).toBe(true)
    const texts = Array.from(group().querySelectorAll('label > span:nth-child(2)'))
    expect(texts.map((text) => text.textContent)).toEqual(['1', '2', '3', '4', '5'])
    expect(rulesOf(group())).toContain('display:inline-flex')
  })

  it('names its items by getLabelText, and generates a name of its own', () => {
    mountComponent(Rating, { getLabelText: (value: number) => `${value} stars` })
    expect(radio('2').closest('label')?.textContent).toBe('2 stars')
    expect(radio('1').name).not.toBe('')
  })

  it('fills every item up to the rating, and changes it when one is chosen', async () => {
    const wrapper = mountComponent(Rating, { defaultValue: 2 })
    expect(['1', '2', '3'].map(isFilled)).toEqual([true, true, false])
    await choose('4')
    expect(isFilled('4')).toBe(true)
    expect(radio('4').checked).toBe(true)
    const rating = wrapper.findComponent(Rating)
    expect(rating.emitted('update:modelValue')).toEqual([[4]])
    expect(rating.emitted('change')?.[0][1]).toBe(4)
  })

  it('follows v-model, and null is none', async () => {
    const model = ref<number | null>(3)
    mountThemed(() =>
      h(Rating, {
        modelValue: model.value,
        'onUpdate:modelValue': (value: number | null) => (model.value = value),
      })
    )
    expect(radio('3').checked).toBe(true)
    await choose('5')
    expect(model.value).toBe(5)
    model.value = null
    await nextTick()
    expect(radios().some((item) => item.checked)).toBe(false)
    document.body.innerHTML = ''
    mountComponent(Rating, { value: 1 })
    expect(radio('1').checked).toBe(true)
  })

  it('goes by halves with a precision of 0.5, the chosen step spanning its part of the icon', () => {
    mountComponent(Rating, { precision: 0.5, defaultValue: 1.5 })
    expect(radios().map((item) => item.value)).toEqual([
      '0.5',
      '1',
      '1.5',
      '2',
      '2.5',
      '3',
      '3.5',
      '4',
      '4.5',
      '5',
    ])
    expect(radio('1.5').checked).toBe(true)
    expect(rulesOf(must(radio('1.5').closest('label')))).toContain('width:50%')
    expect(rulesOf(must(radio('0.5').closest('label')))).toContain('width:0%')
    expect(rulesOf(must(radio('2').closest('label')))).not.toContain('width')
  })

  it('previews the value under the pointer, emitting changeActive, and ends with it', async () => {
    const wrapper = mountComponent(Rating)
    box(group())
    await move(55)
    expect(['3', '4'].map(isFilled)).toEqual([true, false])
    await move(58)
    await move(90)
    group().dispatchEvent(new MouseEvent('mouseleave'))
    await nextTick()
    expect(isFilled('1')).toBe(false)
    const active = wrapper.findComponent(Rating).emitted('changeActive')
    expect(active?.map(([, value]) => value)).toEqual([3, 5, -1])
  })

  it('tells nothing for a pointer that leaves before entering, or for a box with no width', async () => {
    const wrapper = mountComponent(Rating)
    group().dispatchEvent(new MouseEvent('mouseleave'))
    box(group(), 0, 0)
    await move(50)
    expect(wrapper.findComponent(Rating).emitted('changeActive')).toBeUndefined()
  })

  it('measures the pointer from the right edge right to left', async () => {
    mountThemed(() => h('div', { dir: 'rtl' }, [h(Rating)]))
    box(group())
    await move(90)
    expect(['1', '2'].map(isFilled)).toEqual([true, false])
  })

  it("takes the pointer's value over the key's, and clears the chosen item when pressed again", async () => {
    const wrapper = mountComponent(Rating, { defaultValue: 2 })
    const rating = wrapper.findComponent(Rating)
    box(group())
    await move(90)
    await choose('1')
    expect(rating.emitted('change')?.[0][1]).toBe(5)
    radio('5').dispatchEvent(new MouseEvent('click', { clientX: 90, clientY: 5 }))
    await nextTick()
    expect(rating.emitted('change')?.[1][1]).toBeNull()
    // A key's click has no place, and a press on another item reports no clear: each only chooses.
    radio('5').dispatchEvent(new MouseEvent('click', { clientX: 0, clientY: 0 }))
    await nextTick()
    radio('3').dispatchEvent(new MouseEvent('click', { clientX: 50, clientY: 5 }))
    expect(rating.emitted('change')?.map(([, value]) => value)).toEqual([5, null, 5, 3])
  })

  it('shows the focused item, then the rating again when the focus goes', async () => {
    mountComponent(Rating, { defaultValue: 1 })
    radio('3').dispatchEvent(new FocusEvent('focus'))
    await nextTick()
    expect(isFilled('3')).toBe(true)
    radio('3').dispatchEvent(new FocusEvent('blur'))
    await nextTick()
    expect(isFilled('3')).toBe(false)
  })

  it('keeps the hovered value when a blur comes while the pointer is on it', async () => {
    mountComponent(Rating)
    box(group())
    await move(55)
    radio('3').dispatchEvent(new FocusEvent('blur'))
    await nextTick()
    expect(isFilled('3')).toBe(true)
  })

  it('draws a "no rating" radio only when it is named, and choosing it clears the rating', async () => {
    const wrapper = mountComponent(Rating, {
      defaultValue: 3,
      emptyLabelText: 'No rating',
      slotProps: { emptyLabel: { className: 'empty' } },
    })
    const empty = radio('')
    expect(empty.closest('label')?.textContent).toBe('No rating')
    expect(empty.closest('label')?.classList).toContain('empty')
    expect(empty.checked).toBe(false)
    await choose('')
    expect(wrapper.findComponent(Rating).emitted('change')?.[0][1]).toBeNull()
    expect(radio('').checked).toBe(true)
  })

  it('fills only the chosen item with highlightSelectedOnly', () => {
    mountComponent(Rating, { defaultValue: 3, highlightSelectedOnly: true })
    expect(['2', '3'].map(isFilled)).toEqual([false, true])
  })

  it('draws the icons of its slots', () => {
    mountComponent(
      Rating,
      { defaultValue: 1, max: 2 },
      { icon: () => h('b', 'on'), emptyIcon: () => h('i', 'off') }
    )
    expect(iconOf('1').innerHTML).toBe('<b>on</b>')
    expect(iconOf('2').innerHTML).toBe('<i>off</i>')
  })

  it('is one image named by its rating when read-only, with no radios', () => {
    mountComponent(Rating, { readOnly: true, defaultValue: 4, 'aria-describedby': 'x' })
    const image = must(document.querySelector('[role="img"]'))
    expect(image.getAttribute('aria-label')).toBe('4')
    expect(image.hasAttribute('aria-describedby')).toBe(false)
    expect(radios()).toHaveLength(0)
    expect(rulesOf(image)).toContain('pointer-events:none')
    document.body.innerHTML = ''
    mountComponent(Rating, { readOnly: true, 'aria-label': 'Score', precision: 0.5 })
    expect(document.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Score')
    document.body.innerHTML = ''
    mountComponent(Rating, { readOnly: true })
    expect(document.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('0')
  })

  it('is off when disabled, with no "no rating" radio', () => {
    mountComponent(Rating, { disabled: true, emptyLabelText: 'None' })
    expect(radios().every((item) => item.disabled)).toBe(true)
    expect(document.querySelector('input[value=""]')).toBeNull()
    expect(rulesOf(group())).toContain('opacity:0.5')
  })

  it('marks its radios and its group required, and in error', () => {
    mountComponent(Rating, { required: true, error: true })
    expect(radios().every((item) => item.required)).toBe(true)
    expect(group().getAttribute('aria-required')).toBe('true')
    expect(group().getAttribute('aria-invalid')).toBe('true')
    expect(rulesOf(iconOf('1'))).toContain('color:var(--gild-palette-error-main)')
  })

  it('puts the aria attributes, class, style, test id and space props on its group', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.7 } })
    mountComponent(Rating, {
      'aria-label': 'Score',
      'aria-labelledby': 'l',
      'aria-describedby': 'd',
      'data-testid': 'rating',
      class: 'mine',
      style: sheet.own,
      m: 2,
      size: 'lg',
      color: 'secondary',
      defaultValue: 1,
      slotProps: {
        item: { className: 'item' },
        icon: { className: 'icon' },
        text: { className: 'text' },
        input: { className: 'input' },
      },
    })
    expect(group().getAttribute('aria-label')).toBe('Score')
    expect(group().getAttribute('aria-labelledby')).toBe('l')
    expect(group().getAttribute('aria-describedby')).toBe('d')
    expect(group().dataset.testid).toBe('rating')
    expect(group().classList).toContain('mine')
    const rules = rulesOf(group())
    expect(rules).toContain('opacity:0.7')
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(rules).toContain(`font-size:var(--gild-icon-lg)`)
    expect(rulesOf(iconOf('1'))).toContain('color:var(--gild-palette-secondary-main)')
    expect(radio('1').classList).toContain('input')
    expect(must(radio('1').closest('label')).classList).toContain('item')
    expect(iconOf('1').classList).toContain('icon')
    expect(must(radio('1').previousElementSibling).classList).toContain('text')
  })

  it('takes the decimal slot of a fractional item', () => {
    mountComponent(Rating, { precision: 0.5, slotProps: { decimal: { className: 'half' } } })
    expect(document.querySelectorAll('.half')).toHaveLength(5)
  })

  describe('in a FormControl', () => {
    it('is named by its FormLabel, described by its helper text, and takes the id and state', async () => {
      mountThemed(() =>
        h(FormControl, { id: 'score', error: true, required: true, disabled: true }, () => [
          h(FormLabel, null, () => 'Score'),
          h(Rating),
          h(FormHelperText, null, () => 'Help'),
        ])
      )
      await nextTick()
      expect(group().id).toBe('score')
      expect(group().getAttribute('aria-labelledby')).toBe('score-label')
      expect(group().getAttribute('aria-describedby')).toBe('score-helper')
      expect(radios().every((item) => item.disabled && item.required)).toBe(true)
      expect(rulesOf(group())).toContain('display:flex')
    })
  })

  it("takes the theme's defaults, its own props winning", () => {
    const themes = defineThemes({ light: darkTheme }, {
      Rating: {
        defaultProps: {
          max: 3,
          precision: 0.5,
          highlightSelectedOnly: true,
          size: 'sm',
          color: 'secondary',
        },
      },
    } satisfies ThemeComponents)
    mountComponent(Rating, { defaultValue: 2 }, {}, themes.light)
    expect(radios()).toHaveLength(6)
    expect(['1.5', '2'].map((value) => rulesOf(iconOf(value)))).toEqual([
      expect.stringContaining('color:var(--gild-text-disabled)'),
      expect.stringContaining('color:var(--gild-palette-secondary-main)'),
    ])
    expect(rulesOf(group())).toContain('font-size:var(--gild-icon-sm)')
  })
})
