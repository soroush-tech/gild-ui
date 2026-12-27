import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { modalArgTypes, modalControls } from '@gild-ui/shared/stories/Modal'
import { Button } from '../Button'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import { Modal } from './Modal'
import type { ModalProps } from '@gild-ui/react-core/Modal/Modal.types'

const meta: Meta<typeof Modal> = {
  title: 'Overlay/Modal',
  component: Modal,
  tags: ['autodocs'],
  parameters: { layout: 'centered', controls: { include: modalControls } },
  argTypes: modalArgTypes,
}

export default meta
type Story = StoryObj<typeof Modal>

function ModalDemo(props: Readonly<Partial<ModalProps>>) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open modal</Button>
      <Modal {...props} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <Paper role="dialog" aria-modal="true" aria-label="Settings" p={4} gap={2}>
          <Typography variant="h5">Settings</Typography>
          <Typography>Escape, the back button or a press of the backdrop closes it.</Typography>
          <Button onClick={() => setIsOpen(false)}>Close</Button>
        </Paper>
      </Modal>
    </>
  )
}

export const Default: Story = { render: (args) => <ModalDemo {...args} /> }

export const NoBackdrop: Story = {
  args: { hasBackdrop: false },
  render: (args) => <ModalDemo {...args} />,
}
