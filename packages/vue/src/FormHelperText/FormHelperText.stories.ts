import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { textColorTokens } from '../testing/stories/storiesOptions'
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
    controls: { include: ['children', 'error', 'color'] },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Helper or error text - the default slot.',
      table: { category: 'Content' },
    },
    error: {
      control: 'boolean',
      description:
        'Renders in the error color and announces via `role="alert"`. Falls back to the FormControl `error` value.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    color: {
      control: { type: 'select' },
      options: textColorTokens,
      description:
        'Text color - resolves against `theme.text`. Inherits `textColor` from context when unset; ignored in the error state.',
      table: { category: 'Visual', defaultValue: { summary: 'secondary' } },
    },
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
