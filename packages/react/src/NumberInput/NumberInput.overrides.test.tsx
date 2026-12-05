import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { describeRootSlot } from '../utils/test/describeRootSlot'
import { mark } from '../utils/test/slotMark'
import { markProblems } from '../utils/test/markProblems'
import { NumberInput } from './NumberInput'
import { describeMain } from '../utils/test/describeMain'

describeRootSlot(
  'NumberInput',
  (props) => <NumberInput {...props} />,
  () => screen.getByRole('spinbutton').parentElement!
)

describeMain('NumberInput', (props) => <NumberInput {...props} />, {
  root: () => screen.getByRole('spinbutton').parentElement!,
  main: () => screen.getByRole('spinbutton'),
  hasId: true,
})

describe('NumberInput slots', () => {
  it('puts each slot of a stacked field on its element', () => {
    renderWithTheme(
      <NumberInput
        startContent="$"
        endContent="px"
        slotProps={{
          root: mark('root'),
          input: mark('input'),
          content: mark('content'),
          spinButtons: mark('spinButtons'),
          increment: mark('increment'),
          decrement: mark('decrement'),
        }}
      />
    )
    for (const slot of ['root', 'input', 'content', 'spinButtons', 'increment', 'decrement']) {
      expect(markProblems(slot)).toEqual([])
    }
  })

  it('puts the button slots on buttons either side of the field', () => {
    renderWithTheme(
      <NumberInput
        spinButtons="sides"
        slotProps={{ increment: mark('increment'), decrement: mark('decrement') }}
      />
    )
    expect(markProblems('increment')).toEqual([])
    expect(markProblems('decrement')).toEqual([])
  })
})
