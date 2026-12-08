import type { Meta, StoryObj } from '@storybook/react-vite'
import { formLabelArgTypes, formLabelControls } from '@gild-ui/shared/stories/FormLabel'
import { FormControl } from '../FormControl'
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
      description: 'The text of the label.',
      table: { category: 'Content' },
    },
    ...formLabelArgTypes,
  },
}

export default meta
type Story = StoryObj<typeof FormLabel>

export const Default: Story = { args: { children: 'Email' } }

export const Required: Story = { args: { children: 'Email', required: true } }

export const FromContext: Story = {
  args: { children: 'Email' },
  render: (args) => (
    <FormControl required textColor="secondary">
      <FormLabel {...args} />
    </FormControl>
  ),
}
