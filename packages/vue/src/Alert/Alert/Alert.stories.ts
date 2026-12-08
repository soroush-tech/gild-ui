import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import {
  alertCatalog,
  alertSeverityValues,
  alertVariantValues,
} from '@gild-ui/core/catalog/entries'
import { m } from '../../testing/stories/storiesArgs'
import { exampleArgs, storyComponent } from '../../testing/stories/renderExample'
import { Button } from '../../Button'
import { Flex } from '../../Flex'
import { AlertTitle } from '../AlertTitle'
import { Alert } from './Alert'

const meta: Meta = {
  title: 'Theme/Alert',
  component: storyComponent(Alert),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['severity', 'variant', 'role', 'closeLabel', 'm'] },
  },
  args: exampleArgs(alertCatalog.example),
  argTypes: {
    severity: {
      control: { type: 'select' },
      options: alertSeverityValues,
      description: 'Picks the icon and the palette color.',
      table: { category: 'Visual', defaultValue: { summary: 'info' } },
    },
    variant: {
      control: { type: 'inline-radio' },
      options: alertVariantValues,
      description: 'Tinted, filled, or only outlined.',
      table: { category: 'Visual', defaultValue: { summary: 'standard' } },
    },
    role: {
      control: { type: 'inline-radio' },
      options: ['alert', 'status'],
      description: "`'alert'` is announced at once; `'status'`, politely.",
      table: { category: 'Behavior', defaultValue: { summary: 'alert' } },
    },
    closeLabel: {
      control: 'text',
      description: 'Names the close control - no built-in English.',
      table: { category: 'Content' },
    },
    m,
  },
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
          action: () =>
            h(Button, { size: 'sm', variant: 'outlined', color: 'error' }, () => 'Retry'),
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
