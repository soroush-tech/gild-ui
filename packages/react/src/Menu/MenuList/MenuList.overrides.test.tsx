import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../../utils/test/rootCases'
import { MenuItem } from '../../MenuItem'
import { MenuList } from './MenuList'

describe('MenuList overrides', () => {
  it.each(
    rootCases(
      (props) => (
        <MenuList aria-label="Edit" {...props}>
          <MenuItem>Cut</MenuItem>
        </MenuList>
      ),
      () => screen.getByRole('menu')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
