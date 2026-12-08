import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { buttonGroupCatalog } from '@gild-ui/core/catalog/entries'
import { buttonGroupArgTypes, buttonGroupControls } from '@gild-ui/shared/stories/ButtonGroup'
import { borderRadiiTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Button } from '../Button'
import { ButtonGroup } from './ButtonGroup'

const meta: Meta = {
  title: 'Theme/ButtonGroup',
  component: storyComponent(ButtonGroup),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: buttonGroupControls },
  },
  args: exampleArgs(buttonGroupCatalog.example),
  argTypes: buttonGroupArgTypes,
}

export default meta
type Story = StoryObj

// ButtonGroup takes several buttons directly in its default slot - no wrapper needed.
const buttons = () => [
  h(Button, { key: 'one' }, () => 'One'),
  h(Button, { key: 'two' }, () => 'Two'),
  h(Button, { key: 'three' }, () => 'Three'),
]

export const Default: Story = {
  render: (args) => ({
    render: () => {
      const { children: _children, ...props } = args as Record<string, unknown>
      return h(ButtonGroup, props, buttons)
    },
  }),
}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3, alignItems: 'center' }, () =>
        (['contained', 'outlined', 'text'] as const).map((variant) =>
          h(
            ButtonGroup,
            { key: variant, variant, 'aria-label': `${variant} button group` },
            buttons
          )
        )
      ),
  }),
}

export const SizesAndColors: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3, alignItems: 'center' }, () => [
        h(ButtonGroup, { size: 'sm', 'aria-label': 'Small button group' }, buttons),
        h(ButtonGroup, { color: 'secondary', 'aria-label': 'Medium-sized button group' }, buttons),
        h(ButtonGroup, { size: 'lg', 'aria-label': 'Large button group' }, buttons),
      ]),
  }),
}

export const Radii: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3, alignItems: 'center' }, () =>
        borderRadiiTokens.map((radius) =>
          h(
            ButtonGroup,
            { key: radius, borderRadius: radius, 'aria-label': `${radius} radius button group` },
            buttons
          )
        )
      ),
  }),
}

export const Vertical: Story = {
  render: () => ({
    render: () =>
      h(ButtonGroup, { orientation: 'vertical', 'aria-label': 'Vertical button group' }, buttons),
  }),
}

export const FullWidth: Story = {
  render: () => ({
    render: () =>
      h(ButtonGroup, { fullWidth: true, 'aria-label': 'Full-width button group' }, buttons),
  }),
}
