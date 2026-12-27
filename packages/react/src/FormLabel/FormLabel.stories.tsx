import type { Meta, StoryObj } from '@storybook/react-vite'
import { formLabelArgTypes, formLabelControls } from '@gild-ui/shared/stories/FormLabel'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormLabel } from './FormLabel'

const meta: Meta<typeof FormLabel> = {
  title: 'Theme/FormLabel',
  component: FormLabel,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: formLabelControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Label text.',
      table: { category: 'Content' },
    },
    ...formLabelArgTypes,
  },
}

export default meta
type Story = StoryObj<typeof FormLabel>

export const Default: Story = {
  args: { children: 'Email' },
}

export const Required: Story = {
  args: { children: 'Email', required: true },
}

export const FromContext: Story = {
  render: () => (
    <FormControl id="email" required>
      <FormLabel>Email</FormLabel>
    </FormControl>
  ),
}
