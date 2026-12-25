import { useState } from 'react'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { TransferList, type TransferListProps, type TransferListValue } from '.'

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

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const transfer = (props: Partial<TransferListProps> = {}) => (
  <TransferList items={items} {...labels} data-testid="transfer" {...props} />
)

/** The items of each list, by the rows drawn last. */
const listsNow = () =>
  Array.from(document.querySelectorAll('[data-host="ScrollView"]'), (list) =>
    Array.from(list.children, (row) => row.textContent)
  )
/** The Pressable drawn last whose own props match. */
const last = (match: (props: Record<string, unknown>) => boolean) =>
  hostsOf('Pressable').findLast(match)!
const button = (name: string) => last((props) => props['aria-label'] === name)
/** The checkbox of a row, by its label: the last Pressable drawn with the checkbox role around it. */
const box = (label: string) => {
  const element = Array.from(document.querySelectorAll('[data-host="Pressable"]')).find(
    (host) => host.textContent === label
  )!
  const index = Array.from(document.querySelectorAll('[data-host="Pressable"]')).indexOf(element)
  const presses = hostsOf('Pressable')
  const count = document.querySelectorAll('[data-host="Pressable"]').length
  return presses[presses.length - count + index]
}
const press = (host: Record<string, unknown>) => act(() => call(host, 'onPress', {}))

describe('TransferList', () => {
  it('draws two named lists of rows, every item on the left at first', () => {
    renderThemed(transfer())
    expect(hostProps('transfer').role).toBe('group')
    expect(painted('transfer')).toMatchObject({
      flexDirection: 'row',
      // `space[2]`, 1rem, in points.
      gap: 16,
    })
    expect(listsNow()).toEqual([['Apple', 'Banana', 'Cherry', 'Date'], []])
    const scrolls = hostsOf('ScrollView').slice(-2)
    expect(scrolls.map((list) => list['aria-label'])).toEqual(['Choices', 'Chosen'])
    expect(scrolls.map((list) => list.role)).toEqual(['list', 'list'])
    expect(painted(scrolls[0]).height).toBe(224)
    expect(box('Apple').role).toBe('checkbox')
  })

  it('moves the checked items right and left, unchecking what it moves', () => {
    const onChange = vi.fn()
    renderThemed(transfer({ defaultValue: ['c'], onChange }))
    expect(listsNow()[1]).toEqual(['Cherry'])
    expect(button('Move right').disabled).toBe(true)
    press(box('Banana'))
    press(box('Apple'))
    expect(box('Apple')['aria-checked']).toBe(true)
    press(button('Move right'))
    expect(onChange).toHaveBeenLastCalledWith(['c', 'a', 'b'])
    expect(listsNow()[1]).toEqual(['Apple', 'Banana', 'Cherry'])
    expect(box('Apple')['aria-checked']).toBe(false)
    press(box('Cherry'))
    press(button('Move left'))
    expect(listsNow()[0]).toEqual(['Cherry', 'Date'])
  })

  it('moves every enabled item at once only when asked, leaving the disabled one', () => {
    const { unmount } = renderThemed(transfer())
    expect(hostsOf('Pressable').some((props) => props['aria-label'] === 'Move all right')).toBe(
      false
    )
    unmount()
    renderThemed(transfer({ shouldShowMoveAll: true }))
    expect(button('Move all left').disabled).toBe(true)
    press(button('Move all right'))
    expect(listsNow()[0]).toEqual(['Date'])
    expect(box('Date').disabled).toBe(true)
    press(button('Move all left'))
    expect(listsNow()[1]).toEqual([])
  })

  it('shows its value, and moves only as its owner moves it', () => {
    function Controlled() {
      const [right, setRight] = useState<TransferListValue[]>(['a'])
      return (
        <>
          {transfer({ value: right, onChange: setRight })}
          {transfer({ value: ['b'], 'data-testid': 'fixed' })}
        </>
      )
    }
    renderThemed(<Controlled />)
    expect(listsNow()[1]).toEqual(['Apple'])
    press(box('Apple'))
    press(button('Move left'))
    expect(listsNow()[1]).toEqual([])
    expect(listsNow()[3]).toEqual(['Banana'])
  })

  it('checks all, some or none of a list in its header, and counts them', () => {
    renderThemed(
      transfer({
        hasSelectAll: true,
        defaultValue: ['d'],
        getCountLabel: (n, total) => `${n} of ${total}`,
      })
    )
    const all = (title: string) => last((props) => props['aria-label'] === title)
    expect(document.body.textContent).toContain('0 of 3')
    press(box('Apple'))
    expect(all('Choices')['aria-checked']).toBe('mixed')
    press(all('Choices'))
    expect(all('Choices')['aria-checked']).toBe(true)
    expect(document.body.textContent).toContain('3 of 3')
    press(all('Choices'))
    expect(document.body.textContent).toContain('0 of 3')
    expect(all('Chosen').disabled).toBe(true)
  })

  it('counts n/total by default', () => {
    renderThemed(transfer({ hasSelectAll: true }))
    expect(document.body.textContent).toContain('0/4')
  })

  it('turns every checkbox and button off when disabled, and draws its error', () => {
    renderThemed(
      transfer({
        disabled: true,
        error: true,
        shouldShowMoveAll: true,
        slotProps: { list: { 'data-testid': 'list' } },
      })
    )
    expect(painted('transfer').opacity).toBe(0.5)
    // Its dimmed text is that of a control that is off, and assistive technology hears the state.
    expect(hostProps('transfer')['aria-disabled']).toBe(true)
    expect(painted('list')).toMatchObject({ borderColor: darkTheme.palette.error.main })
    for (const name of ['Move all right', 'Move right', 'Move left', 'Move all left'])
      expect(button(name).disabled).toBe(true)
    expect(box('Apple').disabled).toBe(true)
  })

  // Fails until `styled(Paper)` hands the Paper its style props: `p={0}` is dropped on the way.
  it('draws its lists with no padding of their own, the rows padded', () => {
    renderThemed(transfer({ slotProps: { list: { 'data-testid': 'list' } } }))
    expect(painted('list')).toMatchObject({ padding: 0 })
    expect(painted('list')).not.toHaveProperty('elevation')
  })

  it('is named by its FormLabel, and takes the state of its FormControl', () => {
    renderThemed(
      <FormControl disabled>
        <FormLabel>Fruit</FormLabel>
        {transfer()}
      </FormControl>
    )
    expect(hostProps('transfer')['aria-labelledby']).toBeDefined()
    expect(button('Move right').disabled).toBe(true)
  })

  it('takes its own attributes, style and space props on its root', () => {
    const sheet = StyleSheet.create({ own: { marginTop: 3 } })
    renderThemed(
      transfer({ 'aria-label': 'Fruit', 'aria-labelledby': 'mine', style: sheet.own, m: 2 })
    )
    expect(hostProps('transfer')).toMatchObject({
      'aria-label': 'Fruit',
      'aria-labelledby': 'mine',
    })
    expect(painted('transfer')).toMatchObject({ marginTop: 3, margin: 16 })
  })

  it('takes its defaults from the theme, and gives each slot its slotProps', () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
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
      }
    )
    const parts = ['header', 'title', 'count', 'items', 'item', 'controls', 'icon'] as const
    renderThemed(
      <TransferList
        items={items}
        moveRightLabel="Mine"
        slotProps={Object.fromEntries(parts.map((part) => [part, { 'data-testid': part }]))}
      />,
      themes.light
    )
    for (const name of ['All right', 'Mine', 'Left', 'All left']) expect(button(name)).toBeDefined()
    for (const part of parts) expect(hostProps(part)).toBeDefined()
    // Left to right, the chevrons point as drawn.
    expect(painted('icon').transform).toBeUndefined()
  })
})
