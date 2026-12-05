import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../utils/test/rootCases'
import { Backdrop } from './Backdrop'

describe('Backdrop overrides', () => {
  it.each(
    rootCases(
      (props) => <Backdrop data-testid="root" {...props} />,
      () => screen.getByTestId('root')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
