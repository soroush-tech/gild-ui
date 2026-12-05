import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../utils/test/rootCases'
import { Modal } from './Modal'

describe('Modal overrides', () => {
  it.each(
    rootCases(
      (props) => (
        <Modal isOpen {...props}>
          <p>Content</p>
        </Modal>
      ),
      () => screen.getByRole('presentation')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
