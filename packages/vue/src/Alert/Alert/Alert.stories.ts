import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import {
  alertCatalog,
  alertSeverityValues,
  alertVariantValues,
} from '@gild-ui/core/catalog/entries'
import { alertArgTypes, alertControls } from '@gild-ui/shared/stories/Alert'
import { exampleArgs, storyComponent } from '#src/testing/stories/renderExample'
import { Button } from '#src/Button'
import { Flex } from '#src/Flex'
import { AlertTitle } from '../AlertTitle'
import { Alert } from './Alert'

const meta: Meta = {
  title: 'Theme/Alert',
  component: storyComponent(Alert),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: alertControls },
  },
  args: exampleArgs(alertCatalog.example),
  argTypes: alertArgTypes,
}

export default meta
type Story = StoryObj

// The args as the alert's props: the stories give it their own message, in place of `children`.
const alertProps = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props
}

export const Default: Story = {
  render: (args) => ({
    render: () => h(Alert, alertProps(args), () => 'Your changes were saved.'),
  }),
}

export const WithTitle: Story = {
  render: (args) => ({
    render: () =>
      h(Alert, { ...alertProps(args), severity: 'success' }, () => [
        h(AlertTitle, null, () => 'Saved'),
        'Your changes are live.',
      ]),
  }),
}

export const Severities: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        alertSeverityValues.map((severity) =>
          h(Alert, { key: severity, ...alertProps(args), severity }, () => `This is ${severity}.`)
        )
      ),
  }),
}

export const Variants: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        alertVariantValues.map((variant) =>
          h(
            Alert,
            { key: variant, ...alertProps(args), variant, severity: 'warning' },
            () => variant
          )
        )
      ),
  }),
}

export const WithAnAction: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(
        Alert,
        { ...alertProps(args), severity: 'error' },
        {
          // Filled: its label on the severity's main is a pair the theme holds to 4.5:1; the
          // severity's color as text on the alert's own tint is not.
          action: () =>
            h(Button, { size: 'sm', variant: 'contained', color: 'error' }, () => 'Retry'),
          default: () => 'The upload failed.',
        }
      ),
  }),
}

// Dismissed by its close control; it is the app that takes it away.
export const Closable: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const isOpen = ref(true)
      return () =>
        isOpen.value
          ? h(
              Alert,
              {
                ...alertProps(args),
                onClose: () => {
                  isOpen.value = false
                },
                closeLabel: 'Dismiss',
              },
              () => 'Close me.'
            )
          : h(
              Button,
              {
                size: 'sm',
                variant: 'outlined',
                onClick: () => {
                  isOpen.value = true
                },
              },
              () => 'Bring it back'
            )
    },
  }),
}

export const WithoutAnIcon: Story = {
  render: (args) => ({
    render: () =>
      h(Alert, { ...alertProps(args), icon: false }, () => 'No icon, only the message.'),
  }),
}
