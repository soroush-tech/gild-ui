import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import type { ThemeComponents } from '../themeComponents'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { FormHelperText } from '../FormHelperText'
import { TransferList, type TransferListValue } from '.'

const items = [
  { value: 'a', label: 'Apple' },
  { value: 'b', label: 'Banana' },
  { value: 'c', label: 'Cherry' },
  { value: 'd', label: 'Date', disabled: true },
]

const labels = {
  leftLabel: 'Choices',
  rightLabel: 'Chosen',
  moveAllRightLabel: 'Move all right',
  moveRightLabel: 'Move right',
  moveLeftLabel: 'Move left',
  moveAllLeftLabel: 'Move all left',
}

const mountList = (props: Record<string, unknown> = {}, theme = darkTheme) =>
  mountComponent(TransferList, { items, ...labels, ...props }, {}, theme)

const group = () => must(document.querySelector<HTMLElement>('[role="group"]'))
const lists = () => Array.from(document.querySelectorAll<HTMLElement>('[role="list"]'))
const labelsOf = (index: number) =>
  Array.from(lists()[index].querySelectorAll('[role="listitem"]'), (row) => row.textContent)
const box = (label: string) => {
  const name = Array.from(document.querySelectorAll('span[id]')).find(
    (span) => span.textContent === label
  )
  return must(document.querySelector<HTMLInputElement>(`input[aria-labelledby="${must(name).id}"]`))
}
const button = (name: string) =>
  must(document.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`))
const allBox = (index: number) =>
  lists()[index].previousElementSibling?.querySelector<HTMLInputElement>('input') ?? null
const click = async (element: HTMLElement) => {
  element.click()
  await nextTick()
}

describe('TransferList', () => {
  it('draws two named lists of rows, every item on the left at first', () => {
    mountList()
    expect(group().getAttribute('role')).toBe('group')
    const [left, right] = lists()
    expect(document.getElementById(must(left.getAttribute('aria-labelledby')))?.textContent).toBe(
      'Choices'
    )
    expect(document.getElementById(must(right.getAttribute('aria-labelledby')))?.textContent).toBe(
      'Chosen'
    )
    expect(labelsOf(0)).toEqual(['Apple', 'Banana', 'Cherry', 'Date'])
    expect(labelsOf(1)).toEqual([])
    expect(must(left.parentElement).getAttribute('data-side')).toBe('left')
    expect(rulesOf(group())).toContain('display:flex')
  })

  it('names each row by its label, with ids of one word, and no list without a title', () => {
    mountList({ items: [{ value: 'two words', label: 'Two words' }], leftLabel: undefined })
    const checkbox = box('Two words')
    expect(checkbox.id).not.toContain(' ')
    expect(lists()[0].hasAttribute('aria-labelledby')).toBe(false)
  })

  it('moves the checked items right and left, unchecking what it moves', async () => {
    const onChange = vi.fn()
    const onUpdate = vi.fn()
    mountList({ defaultValue: ['c'], onChange, 'onUpdate:modelValue': onUpdate })
    expect(labelsOf(1)).toEqual(['Cherry'])
    expect(button('Move right').disabled).toBe(true)
    await click(box('Banana'))
    await click(box('Apple'))
    expect(box('Apple').checked).toBe(true)
    await click(button('Move right'))
    expect(onChange).toHaveBeenLastCalledWith(['c', 'a', 'b'])
    expect(onUpdate).toHaveBeenLastCalledWith(['c', 'a', 'b'])
    expect(labelsOf(1)).toEqual(['Apple', 'Banana', 'Cherry'])
    expect(box('Apple').checked).toBe(false)
    await click(box('Cherry'))
    await click(box('Cherry'))
    expect(button('Move left').disabled).toBe(true)
    await click(box('Cherry'))
    await click(button('Move left'))
    expect(labelsOf(0)).toEqual(['Cherry', 'Date'])
  })

  it('moves every enabled item at once only when asked, leaving the disabled one', async () => {
    mountList()
    expect(document.querySelector('button[aria-label="Move all right"]')).toBeNull()
    document.body.replaceChildren()
    mountList({ shouldShowMoveAll: true })
    expect(button('Move all left').disabled).toBe(true)
    expect(button('Move all right').querySelectorAll('svg')).toHaveLength(2)
    await click(button('Move all right'))
    expect(labelsOf(0)).toEqual(['Date'])
    expect(button('Move all right').disabled).toBe(true)
    await click(button('Move all left'))
    expect(labelsOf(1)).toEqual([])
    expect(box('Date').disabled).toBe(true)
  })

  it('shows its v-model, and moves only as its owner moves it', async () => {
    const value = ref<TransferListValue[]>(['a'])
    mountThemed(() =>
      h(TransferList, {
        items,
        ...labels,
        modelValue: value.value,
        'onUpdate:modelValue': (next: TransferListValue[]) => (value.value = next),
      })
    )
    expect(labelsOf(1)).toEqual(['Apple'])
    await click(box('Apple'))
    await click(button('Move left'))
    expect(value.value).toEqual([])
    expect(labelsOf(1)).toEqual([])
    document.body.replaceChildren()
    mountList({ value: ['b'] })
    await click(box('Banana'))
    await click(button('Move left'))
    expect(labelsOf(1)).toEqual(['Banana'])
  })

  describe('hasSelectAll', () => {
    it('draws no header checkbox or count without it', () => {
      mountList()
      expect(allBox(0)).toBeNull()
    })

    it('shows the count of each list, and checks all, some or none in its header', async () => {
      mountList({ hasSelectAll: true, defaultValue: ['d'] })
      const header = () => must(lists()[0].previousElementSibling)
      expect(header().textContent).toContain('0/3')
      await click(box('Apple'))
      expect(header().textContent).toContain('1/3')
      expect(must(allBox(0)).indeterminate).toBe(true)
      await click(must(allBox(0)))
      expect(header().textContent).toContain('3/3')
      expect(must(allBox(0)).checked).toBe(true)
      await click(must(allBox(0)))
      expect(header().textContent).toContain('0/3')
      expect(must(allBox(1)).disabled).toBe(true)
    })

    it('says the count as the app words it', () => {
      mountList({
        hasSelectAll: true,
        getCountLabel: (n: number, total: number) => `${n} of ${total}`,
      })
      expect(must(lists()[0].previousElementSibling).textContent).toContain('0 of 4')
    })
  })

  it('turns every checkbox and button off when disabled, and draws its error', () => {
    mountList({ disabled: true, error: true, shouldShowMoveAll: true })
    expect(Array.from(document.querySelectorAll('input'), (input) => input.disabled)).toEqual([
      true,
      true,
      true,
      true,
    ])
    expect(Array.from(document.querySelectorAll('button'), (b) => b.disabled)).toEqual([
      true,
      true,
      true,
      true,
    ])
    expect(rulesOf(group())).toContain('opacity:0.5')
    // Its dimmed text is that of a control that is off, and assistive technology hears the state.
    expect(group().getAttribute('aria-disabled')).toBe('true')
    expect(rulesOf(must(lists()[0].parentElement))).toContain('var(--gild-palette-error-main)')
  })

  it('is named by its FormLabel, described by its helper text, and takes its state', async () => {
    mountThemed(() =>
      h(FormControl, { disabled: true }, () => [
        h(FormLabel, null, () => 'Fruit'),
        h(TransferList, { items, ...labels }),
        h(FormHelperText, null, () => 'Pick some'),
      ])
    )
    await nextTick()
    expect(
      document.getElementById(must(group().getAttribute('aria-labelledby')))?.textContent
    ).toBe('Fruit')
    expect(
      document.getElementById(must(group().getAttribute('aria-describedby')))?.textContent
    ).toBe('Pick some')
    expect(button('Move right').disabled).toBe(true)
  })

  it('takes its own attributes, class, style and space props on its root', () => {
    const sheet = StyleSheet.create({ own: { outlineColor: 'red' } })
    mountList({
      'aria-label': 'Fruit',
      'aria-labelledby': 'mine',
      'aria-describedby': 'hint',
      'data-testid': 'transfer',
      id: 'fruit',
      class: 'list',
      style: sheet.own,
      m: 2,
    })
    expect(group().getAttribute('aria-label')).toBe('Fruit')
    expect(group().getAttribute('aria-labelledby')).toBe('mine')
    expect(group().getAttribute('aria-describedby')).toBe('hint')
    expect(group().getAttribute('data-testid')).toBe('transfer')
    expect(group().id).toBe('fruit')
    expect(group().classList).toContain('list')
    expect(rulesOf(group())).toContain('outline-color:red')
    expect(rulesOf(group())).toContain('margin:var(--gild-space-2)')
  })

  describe('theme', () => {
    it('takes its defaults from the theme, an own prop winning', () => {
      const themes = defineThemes({ light: darkTheme }, {
        TransferList: {
          defaultProps: {
            shouldShowMoveAll: true,
            hasSelectAll: true,
            moveAllRightLabel: 'All right',
            moveRightLabel: 'Right',
            moveLeftLabel: 'Left',
            moveAllLeftLabel: 'All left',
            size: 'sm',
            color: 'secondary',
          },
        },
      } satisfies ThemeComponents)
      mountComponent(TransferList, { items, moveRightLabel: 'Mine' }, {}, themes.light)
      for (const name of ['All right', 'Mine', 'Left', 'All left'])
        expect(button(name)).toBeTruthy()
      expect(allBox(0)).not.toBeNull()
    })

    it('styles each slot from styleOverrides and slotProps', () => {
      const style = { outlineColor: 'rgb(1, 2, 3)' }
      const themes = defineThemes({ light: darkTheme }, {
        TransferList: {
          styleOverrides: {
            root: style,
            list: style,
            header: style,
            title: style,
            count: style,
            items: style,
            item: style,
            controls: style,
            icon: style,
          },
        },
      } satisfies ThemeComponents)
      mountList(
        {
          hasSelectAll: true,
          slotProps: {
            root: { 'data-part': 'root' },
            list: { 'data-part': 'list' },
            header: { 'data-part': 'header' },
            title: { 'data-part': 'title' },
            count: { 'data-part': 'count' },
            items: { 'data-part': 'items' },
            item: { 'data-part': 'item' },
            controls: { 'data-part': 'controls' },
            icon: { 'data-part': 'icon' },
          },
        },
        themes.light
      )
      for (const part of [
        'root',
        'list',
        'header',
        'title',
        'count',
        'items',
        'item',
        'controls',
        'icon',
      ])
        expect(rulesOf(must(document.querySelector(`[data-part="${part}"]`)))).toContain(
          'outline-color:rgb(1, 2, 3)'
        )
    })
  })
})
