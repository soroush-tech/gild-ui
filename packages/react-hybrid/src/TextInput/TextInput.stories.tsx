import type { Meta, StoryObj } from '@storybook/react-vite'
import { m, maxWidth, minWidth, p, width } from '@gild-ui/shared/stories/storiesArgs'
import { textInputArgTypes, textInputControls } from '@gild-ui/shared/stories/TextInput'
import { TextInput } from './TextInput'

const meta: Meta<typeof TextInput> = {
  title: 'Theme/TextInput',
  component: TextInput,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: textInputControls },
  },
  argTypes: {
    ...textInputArgTypes,
    inputProps: {
      control: 'object',
      description:
        'Extra props spread onto the field - e.g. `aria-label`, `data-*`. Top-level props take priority.',
      table: { category: 'Behavior' },
    },
    p,
    m,
    width,
    minWidth,
    maxWidth,
  },
}

export default meta
type Story = StoryObj<typeof TextInput>

export const Default: Story = { args: { placeholder: 'Enter a value...' } }

export const Outlined: Story = { args: { variant: 'outlined', placeholder: 'Outlined' } }

export const Multiline: Story = {
  args: { multiline: true, rows: 4, placeholder: 'Write a message...', fullWidth: true },
}

export const Growing: Story = {
  args: {
    resize: true,
    minRows: 2,
    maxRows: 6,
    placeholder: 'Grows with its text',
    fullWidth: true,
  },
}

export const ErrorState: Story = { args: { error: true, placeholder: 'Invalid email' } }
