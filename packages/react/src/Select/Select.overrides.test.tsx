import { screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { slotCases } from '../utils/test/slotCases'
import { MenuItem } from '../MenuItem'
import { Select, type SelectProps } from './Select'

const root = () => screen.getByRole('combobox')
const area = () => root().firstElementChild!

describe('Select overrides', () => {
  it.each(
    slotCases({
      render: (props: Partial<SelectProps>) => (
        <Select defaultOpen defaultValue={1} {...props}>
          <MenuItem value={1}>One</MenuItem>
        </Select>
      ),
      root,
      slots: {
        root,
        valueArea: area,
        valueGhost: () => area().firstElementChild,
        value: () => area().lastElementChild,
        listbox: () => screen.getByRole('listbox'),
      },
    })
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})

describe('Select (native) overrides', () => {
  it.each(
    slotCases({
      render: (props: Partial<SelectProps>) => (
        <Select native defaultValue={1} {...props}>
          <MenuItem value={1}>One</MenuItem>
        </Select>
      ),
      root: () => document.querySelector('select')!.parentElement,
      // The `<select>` shows the value, as the trigger's `value` does: it takes that slot.
      slots: {
        root: () => document.querySelector('select')!.parentElement,
        value: () => document.querySelector('select'),
      },
    })
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
