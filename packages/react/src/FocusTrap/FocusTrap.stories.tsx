import type { Meta, StoryObj } from '@storybook/react-vite'
import { focusTrapArgTypes, focusTrapControls } from '@gild-ui/shared/stories/FocusTrap'
import { Button } from '../Button'
import { Paper } from '../Paper'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
import { TextInput } from '../TextInput'
import { FocusTrap } from './FocusTrap'

const meta: Meta<typeof FocusTrap> = {
  title: 'Theme/FocusTrap',
  component: FocusTrap,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { include: focusTrapControls },
  },
  argTypes: focusTrapArgTypes,
}

export default meta
type Story = StoryObj<typeof FocusTrap>

export const Default: Story = {
  args: {
    isEnabled: true,
    shouldAutoFocus: true,
    shouldTrapFocus: true,
    shouldEnforceFocus: true,
    shouldRestoreFocus: true,
  },
  render: (args) => (
    <Flex flexDirection="column" gap={3} alignItems="flex-start">
      {/* Outside the trap: try to Tab or click here - with shouldEnforceFocus on,
          focus is pulled straight back inside the panel. */}
      <TextInput inputProps={{ placeholder: 'Outside the trap' }} />
      <FocusTrap {...args}>
        <Paper p={4} width="320px">
          <Flex flexDirection="column" gap={3}>
            <Typography variant="h5" m={0}>
              Focus trap
            </Typography>
            <Typography variant="body2" color="secondary" m={0}>
              Tab and Shift+Tab cycle through these fields without leaving the panel.
            </Typography>
            <TextInput fullWidth inputProps={{ placeholder: 'First name' }} />
            <TextInput fullWidth inputProps={{ placeholder: 'Last name' }} />
            <TextInput fullWidth inputProps={{ type: 'email', placeholder: 'Email' }} />
            <Button>Submit</Button>
          </Flex>
        </Paper>
      </FocusTrap>
    </Flex>
  ),
}
