import type { Meta, StoryObj } from '@storybook/react-vite'
import { formControlArgTypes, formControlControls } from '@gild-ui/shared/stories/FormControl'
import { FormLabel } from '../FormLabel'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText'
import { TextInput } from '../TextInput'
import { Flex } from '@gild-ui/react-core/Flex'
import { FormControl } from '@gild-ui/react-core/FormControl/FormControl'

const meta: Meta<typeof FormControl> = {
  title: 'Theme/FormControl',
  component: FormControl,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: formControlControls },
  },
  argTypes: formControlArgTypes,
}

export default meta
type Story = StoryObj<typeof FormControl>

export const Default: Story = {
  args: { required: true, fullWidth: true },
  render: (args) => (
    <FormControl {...args}>
      <Flex flexDirection="column" gap={1} alignItems="flex-start">
        <FormLabel>Email</FormLabel>
        <TextInput variant="outlined" placeholder="me@example.com" />
        <FormHelperText>We'll never share it.</FormHelperText>
      </Flex>
    </FormControl>
  ),
}

export const ErrorState: Story = {
  args: { error: true, required: true, fullWidth: true },
  render: (args) => (
    <FormControl {...args}>
      <Flex flexDirection="column" gap={1} alignItems="flex-start">
        <FormLabel>Email</FormLabel>
        <TextInput variant="outlined" value="not-an-email" onChange={() => {}} />
        <FormHelperText>Enter a valid e-mail address.</FormHelperText>
      </Flex>
    </FormControl>
  ),
}
