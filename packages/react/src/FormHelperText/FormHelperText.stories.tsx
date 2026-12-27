import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  formHelperTextArgTypes,
  formHelperTextControls,
} from '@gild-ui/shared/stories/FormHelperText'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText/FormHelperText'

const meta: Meta<typeof FormHelperText> = {
  title: 'Theme/FormHelperText',
  component: FormHelperText,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: formHelperTextControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Helper or error text.',
      table: { category: 'Content' },
    },
    ...formHelperTextArgTypes,
  },
}

export default meta
type Story = StoryObj<typeof FormHelperText>

export const Default: Story = {
  args: { children: "We'll never share it." },
}

export const ErrorState: Story = {
  args: { children: 'Enter a valid e-mail address.', error: true },
}

export const FromContext: Story = {
  render: () => (
    <FormControl id="email" error>
      <FormHelperText>Enter a valid e-mail address.</FormHelperText>
    </FormControl>
  ),
}
