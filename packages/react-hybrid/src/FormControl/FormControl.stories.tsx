import type { Meta, StoryObj } from '@storybook/react-vite'
import { formControlArgTypes, formControlControls } from '@gild-ui/shared/stories/FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { TextInput } from '../TextInput'
import { FormControl } from './FormControl'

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

const field = (
  <>
    <FormLabel>Email</FormLabel>
    <TextInput variant="outlined" placeholder="me@example.com" />
    <FormHelperText>We'll never share it.</FormHelperText>
  </>
)

export const Default: Story = {
  args: { required: true, fullWidth: true, children: field },
}

export const ErrorState: Story = {
  args: { error: true, required: true, fullWidth: true, children: field },
}
