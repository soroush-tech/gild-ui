import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type VNodeChild } from 'vue'
import { accordionCatalog } from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../../testing/stories/renderExample'
import { Button } from '../../Button'
import { Flex } from '../../Flex'
import { Icon } from '../../Icon'
import { Typography } from '../../Typography'
import { View } from '../../View'
import { AccordionActions } from '../AccordionActions'
import { AccordionDetails } from '../AccordionDetails'
import { AccordionGroup } from '../AccordionGroup'
import { AccordionSummary } from '../AccordionSummary'
import { Accordion } from './Accordion'

const meta: Meta = {
  title: 'Theme/Accordion',
  component: storyComponent(Accordion),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['defaultExpanded', 'disabled', 'hasGutters', 'p', 'm'] },
  },
  args: exampleArgs(accordionCatalog.example),
  decorators: [
    (story) => {
      const Story = story()
      return { render: () => h(View, { width: '28rem', maxWidth: '100%' }, () => h(Story)) }
    },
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
type Story = StoryObj

const details = () =>
  h(AccordionDetails, null, () =>
    h(
      Typography,
      { variant: 'body2' },
      () =>
        'Content that opens and closes. Its height is measured as it moves, and left to it once it is open.'
    )
  )

// The args as the accordion's props: the stories give it their own summary and details.
const accordionProps = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props
}

const shipping =
  (content: () => VNodeChild = details) =>
  () => [h(AccordionSummary, null, () => 'Shipping'), content()]

// The expanded state is only the start: changing the control starts the accordion over.
export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(
        Accordion,
        {
          key: String((args as { defaultExpanded?: boolean }).defaultExpanded),
          ...accordionProps(args),
        },
        shipping()
      ),
  }),
}

export const Expanded: Story = {
  args: { defaultExpanded: true },
  render: (args) => ({
    render: () =>
      h(
        Accordion,
        {
          key: String((args as { defaultExpanded?: boolean }).defaultExpanded),
          ...accordionProps(args),
        },
        shipping()
      ),
  }),
}

export const WithActions: Story = {
  args: { defaultExpanded: true },
  render: (args) => ({
    render: () =>
      h(Accordion, accordionProps(args), () => [
        h(AccordionSummary, null, () => 'Shipping'),
        details(),
        h(AccordionActions, null, () => [
          h(Button, { variant: 'text', size: 'sm' }, () => 'Cancel'),
          h(Button, { size: 'sm' }, () => 'Save'),
        ]),
      ]),
  }),
}

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => ({
    render: () => h(Accordion, accordionProps(args), shipping()),
  }),
}

export const WithoutGutters: Story = {
  args: { hasGutters: false, defaultExpanded: true },
  render: (args) => ({
    render: () => h(Accordion, accordionProps(args), shipping()),
  }),
}

export const CustomIcon: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Accordion, accordionProps(args), () => [
        h(AccordionSummary, null, {
          expandIcon: () => h(Icon, { name: 'chevron_right', size: '1em', color: 'inherit' }),
          default: () => 'Shipping',
        }),
        details(),
      ]),
  }),
}

const controlled = (args: Record<string, unknown>) => ({
  setup() {
    const isExpanded = ref(false)
    return () =>
      h(Flex, { gap: 1 }, () => [
        h(
          Accordion,
          {
            ...accordionProps(args),
            isExpanded: isExpanded.value,
            'onUpdate:isExpanded': (next: boolean) => {
              isExpanded.value = next
            },
          },
          shipping()
        ),
        h(
          Button,
          {
            size: 'sm',
            variant: 'outlined',
            onClick: () => {
              isExpanded.value = !isExpanded.value
            },
          },
          () => (isExpanded.value ? 'Close it' : 'Open it')
        ),
      ])
  },
})

// The owner holds the state: the summary asks, a button elsewhere decides too.
export const ControlledState: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => controlled(args),
}

const titles = ['Shipping', 'Returns', 'Warranty']

// A column that moves by the keys - the arrows, Home and End - and keeps one open at a time.
export const Group: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    render: () =>
      h(AccordionGroup, { isExclusive: true }, () =>
        titles.map((title) =>
          h(Accordion, { key: title }, () => [h(AccordionSummary, null, () => title), details()])
        )
      ),
  }),
}

// No gap: one block, one border at each joint, the outer corners round.
export const Attached: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    render: () =>
      h(AccordionGroup, { variant: 'attached', isExclusive: true }, () =>
        titles.map((title) =>
          h(Accordion, { key: title }, () => [h(AccordionSummary, null, () => title), details()])
        )
      ),
  }),
}

export const GroupOfSeveral: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    render: () =>
      h(AccordionGroup, null, () =>
        titles.map((title, index) =>
          h(Accordion, { key: title, disabled: index === 1 }, () => [
            h(AccordionSummary, null, () => (index === 1 ? `${title} (off)` : title)),
            details(),
          ])
        )
      ),
  }),
}
