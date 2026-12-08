import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { focusTrapArgTypes, focusTrapControls } from '@gild-ui/shared/stories/FocusTrap'
import { storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Paper } from '../Paper'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { TextInput } from '../TextInput'
import { FocusTrap } from './FocusTrap'

const meta: Meta = {
  title: 'Theme/FocusTrap',
  component: storyComponent(FocusTrap),
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { include: focusTrapControls },
  },
  argTypes: focusTrapArgTypes,
}

export default meta
type Story = StoryObj

/** The panel inside the trap: Tab and Shift+Tab cycle through its fields. */
const trapPanel = () =>
  h(Paper, { p: 4, width: '320px' }, () =>
    h(Flex, { flexDirection: 'column', gap: 3 }, () => [
      h(Typography, { variant: 'h5', m: 0 }, () => 'Focus trap'),
      h(
        Typography,
        { variant: 'body2', color: 'secondary', m: 0 },
        () => 'Tab and Shift+Tab cycle through these fields without leaving the panel.'
      ),
      h(TextInput, { fullWidth: true, inputProps: { placeholder: 'First name' } }),
      h(TextInput, { fullWidth: true, inputProps: { placeholder: 'Last name' } }),
      h(TextInput, {
        fullWidth: true,
        inputProps: { type: 'email', placeholder: 'Email' },
      }),
      h(Button, null, () => 'Submit'),
    ])
  )

export const Default: Story = {
  args: {
    isEnabled: true,
    shouldAutoFocus: true,
    shouldTrapFocus: true,
    shouldEnforceFocus: true,
    shouldRestoreFocus: true,
  },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3, alignItems: 'flex-start' }, () => [
        // Outside the trap: try to Tab or click here - with shouldEnforceFocus on,
        // focus is pulled straight back inside the panel.
        h(TextInput, { inputProps: { placeholder: 'Outside the trap' } }),
        h(FocusTrap, args, trapPanel),
      ]),
  }),
}
