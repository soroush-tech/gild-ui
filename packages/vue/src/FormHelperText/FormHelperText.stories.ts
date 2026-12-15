import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import {
  formHelperTextArgTypes,
  formHelperTextControls,
} from '@gild-ui/shared/stories/FormHelperText'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { FormControl } from '../FormControl'
import { FormHelperText } from './FormHelperText'

const meta: Meta = {
  title: 'Theme/FormHelperText',
  component: storyComponent(FormHelperText),
  tags: ['autodocs'],
  render: renderChildren(FormHelperText),
  parameters: {
    layout: 'padded',
    controls: { include: formHelperTextControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Helper or error text - the default slot.',
      table: { category: 'Content' },
    },
    ...formHelperTextArgTypes,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: { children: "We'll never share it." },
}

export const ErrorState: Story = {
  args: { children: 'Enter a valid e-mail address.', error: true },
}

export const FromContext: Story = {
  render: () => ({
    render: () =>
      h(FormControl, { id: 'email', error: true }, () =>
        h(FormHelperText, null, () => 'Enter a valid e-mail address.')
      ),
  }),
}
