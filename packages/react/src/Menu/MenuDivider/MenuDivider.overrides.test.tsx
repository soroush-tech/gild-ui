import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../../utils/test/rootCases'
import { MenuItem } from '../../MenuItem'
import { MenuList } from '../MenuList'
import { MenuDivider } from './MenuDivider'

describe('MenuDivider overrides', () => {
  it.each(
    rootCases(
      (props) => (
        <MenuList aria-label="Edit">
          <MenuItem>Cut</MenuItem>
          <MenuDivider {...props} />
        </MenuList>
      ),
      () => screen.getByRole('separator')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
