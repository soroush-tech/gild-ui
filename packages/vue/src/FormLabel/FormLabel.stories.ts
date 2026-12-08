import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { formLabelArgTypes, formLabelControls } from '@gild-ui/shared/stories/FormLabel'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { FormControl } from '../FormControl'
import { FormLabel } from './FormLabel'

const meta: Meta = {
  title: 'Theme/FormLabel',
  component: storyComponent(FormLabel),
  tags: ['autodocs'],
  render: renderChildren(FormLabel),
  parameters: {
    layout: 'padded',
    controls: { include: formLabelControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Label text - the default slot.',
      table: { category: 'Content' },
    },
    ...formLabelArgTypes,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: { children: 'Email' },
}

export const Required: Story = {
  args: { children: 'Email', required: true },
}

export const FromContext: Story = {
  render: () => ({
    render: () =>
      h(FormControl, { id: 'email', required: true }, () => h(FormLabel, null, () => 'Email')),
  }),
}
