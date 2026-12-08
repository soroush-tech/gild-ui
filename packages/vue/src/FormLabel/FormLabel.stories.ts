import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { textColorTokens } from '../testing/stories/storiesOptions'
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
    controls: { include: ['children', 'required', 'color'] },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Label text - the default slot.',
      table: { category: 'Content' },
    },
    required: {
      control: 'boolean',
      description: 'Appends a `*` indicator. Falls back to the FormControl `required` value.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    color: {
      control: { type: 'select' },
      options: textColorTokens,
      description:
        'Text color - resolves against `theme.text`. Inherits `textColor` from context when unset.',
      table: { category: 'Visual' },
    },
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
