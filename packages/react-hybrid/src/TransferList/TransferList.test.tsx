import { createElement, useState, type ComponentType, type ReactElement } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { Direction, StyleSheet } from '..'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { TransferList, type TransferListProps, type TransferListValue } from '.'

// The checkboxes and buttons of a transfer list have no test ids of their own: each is given one by its
// name (a row's by its label, a header's and a button's by `aria-label`), on the element with the role.
// On the web a checkbox's root, its label, is named too: `<name> root`.
vi.mock('../Checkbox', async (importOriginal) => {
  const real = await importOriginal<typeof import('../Checkbox')>()
  const { platform: run } = await import('#root/test/platform')
  type Props = Parameters<typeof real.Checkbox>[0]
  const nameOf = (props: Props) =>
    props['aria-label'] ??
    (props.children as ReactElement<{ children: string }> | undefined)?.props.children ??
    'unnamed'
  return {
    ...real,
    Checkbox: (props: Props) =>
      createElement(real.Checkbox, {
        'data-testid': nameOf(props),
        slotProps: run.select({
          web: { root: { 'data-testid': `${nameOf(props)} root` } },
          native: undefined,
        }),
        ...props,
      }),
  }
})
vi.mock('../Button', async (importOriginal) => {
  const real = await importOriginal<typeof import('../Button')>()
  type Props = Parameters<typeof real.Button>[0]
  return {
    ...real,
    Button: (props: Props) =>
      createElement(real.Button as ComponentType<Record<string, unknown>>, {
        'data-testid': props['aria-label'],
        ...props,
      }),
  }
})

const { palette, border, background } = darkTheme
const hex = (color: string | undefined) => String(color).toLowerCase()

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

const PARTS = ['list', 'header', 'title', 'count', 'items', 'item', 'controls', 'icon'] as const
const slots = Object.fromEntries(PARTS.map((part) => [part, { 'data-testid': part }]))

const transfer = (props: Partial<TransferListProps> = {}) => (
  <TransferList items={items} {...labels} data-testid="transfer" slotProps={slots} {...props} />
)

/** Every element of a test id, in order: the web's elements, the hosts the phone's stand-in draws. */
const all = (testId: string) => [...document.querySelectorAll(`[data-testid="${testId}"]`)]

/** The labels of the rows of each list, in order. */
const lists = () =>
  all('items').map((list) =>
    [...list.querySelectorAll('[data-testid="item"]')].map((row) => row.textContent)
  )

/**
 * A test id of a slot both lists have, made one: the left list's on the web (the right's lose it), the
 * one drawn last on a phone (the right list's). Both lists are drawn alike.
 */
const one = (testId: string) => {
  platform.select({
    web: () => {
      for (const other of all(testId).slice(1)) other.removeAttribute('data-testid')
    },
    native: () => {},
  })()
  return testId
}

/** Whether the element of a test id is off: its `disabled` attribute on the web, its prop on a phone. */
const isOff = (testId: string) => {
  const { disabled } = platform.hostProps(testId)
  return disabled === '' || disabled === true
}

/** The state of a checkbox a screen reader is told: its input's on the web, `aria-checked` on a phone. */
const told = (testId: string) =>
  platform.select({
    web: () => {
      const input = document.querySelector(`input[data-testid="${testId}"]`) as HTMLInputElement
      return input.indeterminate ? 'mixed' : input.checked
    },
    native: () => platform.hostProps(testId)['aria-checked'],
  })()

/** The rules the web's engine wrote, as text: a state's look is a rule, not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

describe('TransferList', () => {
  it('is a group: a row of the two lists and the column of buttons between them', () => {
    renderThemed(transfer())
    expect(platform.hostProps('transfer').role).toBe('group')
    expect(platform.painted('transfer')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'stretch',
      alignSelf: 'stretch',
      gap: 16,
    })
    expect(platform.painted('transfer')).not.toHaveProperty('opacity', 0.5)
    expect(lists()).toEqual([['Apple', 'Banana', 'Cherry', 'Date'], []])
    expect(platform.painted('controls')).toMatchObject({
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'stretch',
      gap: 8,
    })
  })

  it('draws its lists flat and bordered, with no padding of their own, the rows padded', () => {
    renderThemed(transfer())
    expect(platform.painted(one('list'))).toMatchObject({
      padding: 0,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: hex(border.default),
    })
    const list = platform.painted('list')
    expect(list.borderTopStyle ?? list.borderStyle).toBe('solid')
    expect(platform.painted('list')).not.toHaveProperty('elevation')
    expect(platform.painted('list').boxShadow ?? 'none').toBe('none')
    expect(platform.painted(one('item'))).toMatchObject({ flexDirection: 'row' })
    // The row's checkbox is the row: it fills it, padded, so a press anywhere on it toggles.
    expect(platform.painted(platform.select({ web: 'Apple root', native: 'Apple' }))).toMatchObject(
      { paddingTop: 8, paddingBottom: 8, paddingLeft: 16, paddingRight: 16, flexGrow: 1 }
    )
  })

  it('draws a header over a line: the checkbox, the title and the count on one row', () => {
    renderThemed(transfer({ hasSelectAll: true }))
    expect(platform.painted(one('header'))).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingTop: 8,
      paddingLeft: 16,
      borderBottomWidth: 1,
      borderBottomColor: hex(border.default),
    })
    expect(platform.painted(one('title'))).toMatchObject({ flexGrow: 1, minWidth: 0 })
    expect(platform.painted(one('count')).flexShrink).toBe(0)
    expect(platform.painted(one('items')).height).toBe(224)
  })

  it('names each list by its title, and each row by its label', () => {
    const { unmount } = renderThemed(transfer({ hasSelectAll: true }))
    // The list of a test id made one: the left on the web, the right on a phone.
    const title = platform.select({ web: 'Choices', native: 'Chosen' })
    expect(platform.hostName(one('title'))).toBe(platform.select({ web: 'span', native: 'View' }))
    const titleId = platform.hostProps('title').id
    expect(titleId).toMatch(platform.select({ web: /-left-title$/, native: /-right-title$/ }))
    // Its title names it, and a phone's screen reader, which reads no reference on iOS, is told it too.
    expect(platform.hostProps(one('items'))).toMatchObject({
      role: 'list',
      'aria-label': title,
      'aria-labelledby': titleId,
    })
    expect(platform.hostProps(title)).toMatchObject({
      'aria-label': title,
      'aria-labelledby': titleId,
    })
    expect(platform.hostProps(one('item')).role).toBe('listitem')
    expect(platform.hostName('Apple')).toBe(platform.select({ web: 'input', native: 'Pressable' }))
    const labelId = String(platform.hostProps('Apple')['aria-labelledby'])
    expect(labelId).toMatch(/-0-label$/)
    expect(platform.textOf('Apple')).toBe(platform.select({ web: '', native: 'Apple' }))
    unmount()
    renderThemed(transfer({ leftLabel: undefined, rightLabel: undefined }))
    expect(platform.hostProps(one('items'))['aria-labelledby']).toBeUndefined()
  })

  it('moves the checked items right and left, unchecking what it moves', () => {
    const onChange = vi.fn()
    renderThemed(transfer({ defaultValue: ['c'], onChange }))
    expect(lists()[1]).toEqual(['Cherry'])
    expect(isOff('Move right')).toBe(true)
    platform.press('Banana')
    platform.press('Apple')
    expect(told('Apple')).toBe(true)
    expect(isOff('Move right')).toBe(false)
    platform.press('Move right')
    expect(onChange).toHaveBeenLastCalledWith(['c', 'a', 'b'])
    expect(lists()).toEqual([['Date'], ['Apple', 'Banana', 'Cherry']])
    expect(told('Apple')).toBe(false)
    platform.press('Cherry')
    platform.press('Move left')
    expect(lists()).toEqual([
      ['Cherry', 'Date'],
      ['Apple', 'Banana'],
    ])
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b'])
  })

  it('moves every enabled item at once only when asked, leaving the disabled one', () => {
    const { unmount } = renderThemed(transfer())
    expect(all('Move all right')).toHaveLength(0)
    unmount()
    renderThemed(transfer({ shouldShowMoveAll: true }))
    expect(isOff('Move all left')).toBe(true)
    platform.press('Move all right')
    expect(lists()).toEqual([['Date'], ['Apple', 'Banana', 'Cherry']])
    expect(isOff('Date')).toBe(true)
    expect(isOff('Move all right')).toBe(true)
    platform.press('Move all left')
    expect(lists()).toEqual([['Apple', 'Banana', 'Cherry', 'Date'], []])
  })

  it('shows its value, and moves only as its owner moves it', () => {
    function Controlled() {
      const [right, setRight] = useState<TransferListValue[]>(['a'])
      return transfer({ value: right, onChange: setRight })
    }
    const { unmount } = renderThemed(<Controlled />)
    expect(lists()[1]).toEqual(['Apple'])
    platform.press('Apple')
    platform.press('Move left')
    expect(lists()[1]).toEqual([])
    unmount()
    renderThemed(transfer({ value: ['b'] }))
    platform.press('Banana')
    platform.press('Move left')
    expect(lists()[1]).toEqual(['Banana'])
  })

  it('checks all, some or none of a list in its header, and counts them', () => {
    renderThemed(
      transfer({
        hasSelectAll: true,
        defaultValue: ['d'],
        getCountLabel: (checked, total) => `${checked} of ${total}`,
      })
    )
    const counts = () => all('count').map((count) => count.textContent)
    expect(counts()).toEqual(['0 of 3', '0 of 1'])
    expect(told('Choices')).toBe(false)
    platform.press('Apple')
    expect(told('Choices')).toBe('mixed')
    platform.press('Choices')
    expect(told('Choices')).toBe(true)
    expect(counts()[0]).toBe('3 of 3')
    platform.press('Choices')
    expect(counts()[0]).toBe('0 of 3')
    // The right list holds only the disabled item: there is nothing to check.
    expect(isOff('Chosen')).toBe(true)
  })

  it('counts n/total by default', () => {
    renderThemed(transfer({ hasSelectAll: true }))
    expect(all('count').map((count) => count.textContent)).toEqual(['0/4', '0/0'])
  })

  it('turns every checkbox and button off when disabled', () => {
    renderThemed(transfer({ disabled: true, shouldShowMoveAll: true }))
    expect(platform.painted('transfer').opacity).toBe(0.5)
    // Its dimmed text is that of a control that is off, and assistive technology hears the state.
    expect(platform.hostProps('transfer')['aria-disabled']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    for (const name of ['Move all right', 'Move right', 'Move left', 'Move all left'])
      expect(isOff(name)).toBe(true)
    expect(isOff('Apple')).toBe(true)
  })

  it('draws its lists in the error colour when in error', () => {
    renderThemed(transfer({ error: true }))
    expect(platform.painted(one('list')).borderColor).toBe(hex(palette.error.main))
  })

  it('is named by its FormLabel, described by its helper text, and takes its FormControl', () => {
    renderThemed(
      <FormControl id="fruit" disabled>
        <FormLabel>Fruit</FormLabel>
        {transfer()}
        <FormHelperText>Choose any.</FormHelperText>
      </FormControl>
    )
    expect(platform.hostProps('transfer')).toMatchObject({
      'aria-labelledby': 'fruit-label',
      'aria-describedby': 'fruit-helper',
    })
    expect(isOff('Move right')).toBe(true)
    expect(isOff('Apple')).toBe(true)
  })

  it('takes its own attributes, style and space props on its root', () => {
    const { own } = StyleSheet.create({ own: { marginTop: 3 } })
    renderThemed(
      transfer({
        'aria-label': 'Fruit',
        'aria-labelledby': 'mine',
        'aria-describedby': 'help',
        style: own,
        mb: 2,
      })
    )
    expect(platform.hostProps('transfer')).toMatchObject({
      'aria-label': 'Fruit',
      'aria-labelledby': 'mine',
      'aria-describedby': 'help',
    })
    expect(platform.painted('transfer')).toMatchObject({ marginTop: 3, marginBottom: 16 })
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
            size: 'sm' as const,
            color: 'secondary' as const,
          },
          styleOverrides: { items: { height: 100 } },
        },
      }
    )
    renderThemed(
      <TransferList
        items={items}
        moveRightLabel="Mine"
        slotProps={{ ...slots, root: { 'data-testid': 'root' } }}
      />,
      themes.light
    )
    for (const name of ['All right', 'Mine', 'Left', 'All left']) expect(all(name)).toHaveLength(1)
    expect(all('root')).toHaveLength(1)
    for (const part of ['list', 'header', 'title', 'count', 'items'])
      expect(all(part)).toHaveLength(2)
    expect(all('item')).toHaveLength(4)
    expect(all('controls')).toHaveLength(1)
    expect(all('icon')).toHaveLength(4)
    expect(platform.painted(one('items')).height).toBe(100)
  })

  it('shades a row under the pointer on the web; a phone has no hover', () => {
    renderThemed(transfer())
    expect(
      platform.select({
        web: () => /:hover\s*\{\s*background-color/.test(webRules()),
        native: () => true,
      })()
    ).toBe(true)
    expect(platform.painted(one('item')).backgroundColor).not.toBe(hex(background.secondary))
  })

  it('overlaps the two chevrons of a move of all by half the text size of its buttons', () => {
    renderThemed(transfer({ shouldShowMoveAll: true }))
    const icons = all('icon')
    expect(icons.map((icon) => icon.children.length)).toEqual([2, 1, 1, 2])
    expect(platform.painted(one('icon'))).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
    })
    // A button's text is 14 pixels (`md`): the second chevron starts 7 back. The page tells it on the
    // web; a phone's stand-in draws no style for a view with no test id.
    const second = icons[0].children[1]
    expect(
      platform.select({
        web: () => getComputedStyle(second).marginInlineStart,
        native: () => (second === undefined ? '' : '-7px'),
      })()
    ).toBe('-7px')
  })

  it('turns its chevrons around right to left', () => {
    renderThemed(<Direction dir="rtl">{transfer()}</Direction>)
    expect(String(platform.painted(one('icon')).transform).toLowerCase()).toBe('scalex(-1)')
  })
})
