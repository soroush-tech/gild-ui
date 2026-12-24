import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { snackbarArgTypes, snackbarControls } from '@gild-ui/shared/stories/Snackbar'
import { Button } from '../Button'
import { Snackbar } from './Snackbar'
import type { SnackbarProps } from '@gild-ui/react-core/Snackbar/Snackbar.types'

const meta: Meta<typeof Snackbar> = {
  title: 'Feedback/Snackbar',
  component: Snackbar,
  tags: ['autodocs'],
  parameters: { layout: 'centered', controls: { include: snackbarControls } },
  args: { message: 'Saved', autoHideDuration: 4000 },
  argTypes: snackbarArgTypes,
}

export default meta
type Story = StoryObj<typeof Snackbar>

function SnackbarDemo(props: Readonly<Partial<SnackbarProps>>) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Save</Button>
      <Snackbar
        {...props}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        action={<Button onClick={() => setIsOpen(false)}>Undo</Button>}
      />
    </>
  )
}

export const Default: Story = { render: (args) => <SnackbarDemo {...args} /> }
