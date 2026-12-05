import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../utils/test/rootCases'
import { Pressable } from './Pressable'

describe('Pressable overrides', () => {
  it.each(
    rootCases(
      (props) => <Pressable {...props}>Press</Pressable>,
      () => screen.getByRole('button')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
