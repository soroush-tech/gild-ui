import type { Meta, StoryObj } from '@storybook/react-vite'
import { alertSeverityValues, alertVariantValues } from '@gild-ui/core/catalog/entries'
import { alertArgTypes, alertControls } from '@gild-ui/shared/stories/Alert'
import { Flex } from '../../Flex'
import { AlertTitle } from '../AlertTitle'
import { Alert } from './Alert'

const meta: Meta<typeof Alert> = {
  title: 'Theme/Alert',
  component: Alert,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: alertControls },
  },
  args: { severity: 'info', variant: 'standard', closeLabel: 'Close' },
  argTypes: alertArgTypes,
}

export default meta
type Story = StoryObj<typeof Alert>

export const Default: Story = {
  render: (args) => <Alert {...args}>Your changes were saved.</Alert>,
}

export const WithTitle: Story = {
  render: (args) => (
    <Alert {...args} severity="success">
      <AlertTitle>Saved</AlertTitle>
      Your changes are live.
    </Alert>
  ),
}

export const SeveritiesAndVariants: Story = {
  parameters: { controls: { include: [] } },
  render: () => (
    <Flex gap={2}>
      {alertVariantValues.flatMap((variant) =>
        alertSeverityValues.map((severity) => (
          <Alert key={`${variant}-${severity}`} variant={variant} severity={severity}>
            {variant} {severity}
          </Alert>
        ))
      )}
    </Flex>
  ),
}

export const Closable: Story = {
  render: (args) => (
    <Alert {...args} action="Undo" onClose={() => {}}>
      The file was deleted.
    </Alert>
  ),
}
