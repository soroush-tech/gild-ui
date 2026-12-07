import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../../utils/test/rootCases'
import { ToggleButton } from './ToggleButton'

describe('ToggleButton overrides', () => {
  it.each(
    rootCases(
      (props) => (
        <ToggleButton value="a" {...props}>
          A
        </ToggleButton>
      ),
      () => screen.getByRole('button')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
