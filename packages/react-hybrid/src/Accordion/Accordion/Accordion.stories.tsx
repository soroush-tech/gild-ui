import type { Meta, StoryObj } from '@storybook/react-vite'
import { View } from '../../View'
import { AccordionActions } from '../AccordionActions'
import { AccordionDetails } from '../AccordionDetails'
import { AccordionGroup } from '../AccordionGroup'
import { AccordionSummary } from '../AccordionSummary'
import { Accordion } from './Accordion'

const meta: Meta<typeof Accordion> = {
  title: 'Theme/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['defaultExpanded', 'disabled', 'hasGutters', 'p', 'm'] },
  },
  decorators: [
    (Story) => (
      <View width="28rem" maxWidth="100%">
        <Story />
      </View>
    ),
  ],
  argTypes: {
    defaultExpanded: {
      control: 'boolean',
      description: 'Whether it is open at first. Changing it starts the story over.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Stays as it is, and its summary is off.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    hasGutters: {
      control: 'boolean',
      description: 'Side padding on the summary, the details and the actions.',
      table: { category: 'Layout', defaultValue: { summary: 'true' } },
    },
  },
}

export default meta
type Story = StoryObj<typeof Accordion>

export const Default: Story = {
  render: (args) => (
    <Accordion {...args}>
      <AccordionSummary>Shipping</AccordionSummary>
      <AccordionDetails>It leaves on Monday.</AccordionDetails>
      <AccordionActions>Track</AccordionActions>
    </Accordion>
  ),
}

export const Group: Story = {
  parameters: { controls: { include: [] } },
  render: () => (
    <AccordionGroup isExclusive variant="attached">
      {['Shipping', 'Returns', 'Payment'].map((title) => (
        <Accordion key={title}>
          <AccordionSummary>{title}</AccordionSummary>
          <AccordionDetails>About {title.toLowerCase()}.</AccordionDetails>
        </Accordion>
      ))}
    </AccordionGroup>
  ),
}
