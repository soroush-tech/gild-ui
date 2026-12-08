import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { formControlArgTypes, formControlControls } from '@gild-ui/shared/stories/FormControl'
import { storyComponent } from '../testing/stories/renderExample'
import { FormLabel } from '../FormLabel'
import { FormHelperText } from '../FormHelperText'
import { TextInput } from '../TextInput'
import { Flex } from '../Flex'
import { FormControl } from './FormControl'

const meta: Meta = {
  title: 'Theme/FormControl',
  component: storyComponent(FormControl),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: formControlControls },
  },
  argTypes: formControlArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: { required: true, fullWidth: true },
  render: (args) => ({
    render: () =>
      h(FormControl, args, () =>
        h(Flex, { flexDirection: 'column', gap: 1, alignItems: 'flex-start' }, () => [
          h(FormLabel, null, () => 'Email'),
          h(TextInput, { variant: 'outlined', placeholder: 'me@example.com' }),
          h(FormHelperText, null, () => "We'll never share it."),
        ])
      ),
  }),
}

export const ErrorState: Story = {
  args: { error: true, required: true, fullWidth: true },
  render: (args) => ({
    render: () =>
      h(FormControl, args, () =>
        h(Flex, { flexDirection: 'column', gap: 1, alignItems: 'flex-start' }, () => [
          h(FormLabel, null, () => 'Email'),
          h(TextInput, { variant: 'outlined', modelValue: 'not-an-email' }),
          h(FormHelperText, null, () => 'Enter a valid e-mail address.'),
        ])
      ),
  }),
}
