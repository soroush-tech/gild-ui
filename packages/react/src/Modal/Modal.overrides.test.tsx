import { screen } from '@testing-library/react'
import { describeRoot } from '../utils/test/describeRoot'
import { Modal } from './Modal'

describeRoot(
  'Modal',
  (props) => (
    <Modal isOpen {...props}>
      <p>Content</p>
    </Modal>
  ),
  () => screen.getByRole('presentation')
)
