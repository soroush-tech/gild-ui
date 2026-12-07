import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../../utils/test/rootCases'
import { AlertTitle } from './AlertTitle'

describe('AlertTitle overrides', () => {
  it.each(
    rootCases(
      (props) => (
        <AlertTitle data-testid="title" {...props}>
          Title
        </AlertTitle>
      ),
      () => screen.getByTestId('title')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
