import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../../utils/test/rootCases'
import { AccordionGroup } from './AccordionGroup'

describe('AccordionGroup overrides', () => {
  it.each(
    rootCases(
      (props) => (
        <AccordionGroup data-testid="group" {...props}>
          content
        </AccordionGroup>
      ),
      () => screen.getByTestId('group')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
