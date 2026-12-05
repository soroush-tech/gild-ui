import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../utils/test/rootCases'
import { AppBar } from './AppBar'

describe('AppBar overrides', () => {
  it.each(
    rootCases(
      (props) => (
        <AppBar data-testid="root" {...props}>
          content
        </AppBar>
      ),
      () => screen.getByTestId('root')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
