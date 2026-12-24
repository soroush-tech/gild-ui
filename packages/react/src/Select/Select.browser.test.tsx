import { resetForTests } from '@umber-style/react/testing'
import { screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { configure, rtl } from '../engine'
import { Flex } from '@gild-ui/react-core/Flex'
import { MenuItem } from '../MenuItem'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { Select } from './Select'

// The field and its list follow the text: in a right-to-left page they start from the right, with
// the plugin and without it. A list wider than its field lines up with the field's start edge, and
// the field's value sits at its start edge, however wide the widest option makes it.

// The box of the text itself, not of the element that holds it.
const textBox = (element: HTMLElement) => {
  const range = document.createRange()
  range.selectNodeContents(element)
  return range.getBoundingClientRect()
}

describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)('a select in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  const isRtl = dir === 'rtl'
  const startOf = (box: DOMRect) => (isRtl ? box.right : box.left)

  const show = () => {
    resetForTests()
    configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
    document.documentElement.dir = dir
    // A field narrower than its list, in the middle of the window, so the list has room on both
    // sides of it.
    renderWithTheme(
      <Flex flexDirection="row" pt="100px" justifyContent="center">
        <Select aria-label="Platform" autoWidth placeholder="Pick">
          <MenuItem value="web">Web</MenuItem>
          <MenuItem value="long">A platform with a long name</MenuItem>
        </Select>
      </Flex>
    )
    return screen.getByRole('combobox')
  }

  it('lines the list up with the start edge of the field, below it', async () => {
    const field = show()
    await userEvent.click(field)
    const listbox = await screen.findByRole('listbox')
    const fieldBox = field.getBoundingClientRect()
    await vi.waitFor(() => {
      const list = listbox.getBoundingClientRect()
      expect(list.width).toBeGreaterThan(fieldBox.width)
      expect(Math.abs(startOf(list) - startOf(fieldBox))).toBeLessThanOrEqual(1)
      expect(Math.abs(list.top - fieldBox.bottom)).toBeLessThanOrEqual(1)
    })
  })

  it('starts the value and the labels of the options at the start edge', async () => {
    const field = show()
    // The value area keeps the widest option's room: the short placeholder sits at its start.
    const fieldBox = field.getBoundingClientRect()
    const value = textBox(screen.getByText('Pick'))
    const fieldStyle = getComputedStyle(field)
    const inset =
      parseFloat(fieldStyle.borderInlineStartWidth) + parseFloat(fieldStyle.paddingInlineStart)
    expect(Math.abs(startOf(value) - (startOf(fieldBox) + (isRtl ? -inset : inset)))).toBeLessThan(
      1
    )
    await userEvent.click(field)
    const option = await screen.findByRole('option', { name: 'Web' })
    const row = option.getBoundingClientRect()
    const label = textBox(option)
    const padding = parseFloat(getComputedStyle(option).paddingInlineStart)
    expect(Math.abs(startOf(label) - (startOf(row) + (isRtl ? -padding : padding)))).toBeLessThan(1)
  })
})
