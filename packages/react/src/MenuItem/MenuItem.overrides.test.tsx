import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { describeRootSlot } from '../utils/test/describeRootSlot'
import { mark } from '../utils/test/slotMark'
import { markProblems } from '../utils/test/markProblems'
import { MenuList } from '../Menu'
import { MenuItem } from './MenuItem'

const slots = [
  'root',
  'startIcon',
  'label',
  'shortcut',
  'submenuIcon',
  'entry',
  'secondaryAction',
] as const
const slotProps = Object.fromEntries(slots.map((slot) => [slot, mark(slot)]))

describeRootSlot(
  'MenuItem',
  (props) => (
    <MenuList aria-label="Edit">
      <MenuItem {...props}>Cut</MenuItem>
    </MenuList>
  ),
  () => screen.getByRole('menuitem')
)

describe('MenuItem attributes', () => {
  it('puts its data-* and aria-* on the row, under the aria the row writes itself', () => {
    renderWithTheme(
      <MenuList aria-label="Edit">
        <MenuItem data-mark="a" aria-description="b" aria-disabled={false} disabled>
          Cut
        </MenuItem>
      </MenuList>
    )
    const row = screen.getByRole('menuitem')
    expect(row).toHaveAttribute('data-mark', 'a')
    expect(row).toHaveAttribute('aria-description', 'b')
    expect(row).toHaveAttribute('aria-disabled', 'true')
  })
})

describe('MenuItem slots', () => {
  it('puts each slot of a menu row on its element', () => {
    renderWithTheme(
      <MenuList aria-label="Edit">
        <MenuItem
          shortcut="Ctrl+X"
          submenu={[<MenuItem key="leaf">Leaf</MenuItem>]}
          secondaryAction={<span>x</span>}
          slotProps={slotProps}
        >
          Cut
        </MenuItem>
      </MenuList>
    )
    for (const slot of slots) expect(markProblems(slot)).toEqual([])
  })

  it('puts the check slot on the leading mark of a row of a multiple select', () => {
    renderWithTheme(
      <ul>
        <MenuItem multiple selected slotProps={{ root: mark('root'), check: mark('check') }}>
          One
        </MenuItem>
      </ul>
    )
    expect(markProblems('root')).toEqual([])
    expect(markProblems('check')).toEqual([])
  })

  it('puts the entry slot on the entry of a row with a note', () => {
    renderWithTheme(
      <MenuList aria-label="Edit">
        <MenuItem note="Later" slotProps={{ entry: mark('entry') }}>
          Cut
        </MenuItem>
      </MenuList>
    )
    expect(markProblems('entry')).toEqual([])
  })

  it('puts the entry slot on the entry of a row with a control of its own', () => {
    renderWithTheme(
      <MenuList aria-label="Edit">
        <MenuItem secondaryAction={<span>x</span>} slotProps={{ entry: mark('entry') }}>
          Cut
        </MenuItem>
      </MenuList>
    )
    expect(markProblems('entry')).toEqual([])
  })
})
