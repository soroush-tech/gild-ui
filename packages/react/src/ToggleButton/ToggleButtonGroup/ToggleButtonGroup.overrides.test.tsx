import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../../utils/test/rootCases'
import { ToggleButton } from '../ToggleButton'
import { ToggleButtonGroup } from './ToggleButtonGroup'

describe('ToggleButtonGroup overrides', () => {
  it.each(
    rootCases(
      (props) => (
        <ToggleButtonGroup {...props}>
          <ToggleButton value="a">A</ToggleButton>
        </ToggleButtonGroup>
      ),
      () => screen.getByRole('group')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
