import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { buttonGroupCatalog } from '@gild-ui/core/catalog/entries'
import {
  buttonColorTokens,
  buttonVariantTokens,
  buttonSizeTokens,
  borderRadiiTokens,
} from '../testing/stories/storiesOptions'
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
    controls: {
      include: [
        'variant',
        'color',
        'size',
        'orientation',
        'borderRadius',
        'disabled',
        'fullWidth',
        'as',
      ],
    },
  },
  args: exampleArgs(buttonGroupCatalog.example),
  argTypes: {
    as: {
      control: { type: 'select' },
      options: ['div', 'section', 'nav'],
      description: 'Overrides the root element.',
      table: { category: 'Layout', defaultValue: { summary: 'div' } },
    },
    variant: {
      control: { type: 'select' },
      options: buttonVariantTokens,
      description: 'Visual style for all child buttons.',
      table: { category: 'Visual', defaultValue: { summary: 'outlined' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: 'Color palette for all child buttons - resolves against `theme.palette`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    size: {
      control: { type: 'select' },
      options: buttonSizeTokens,
      description: 'Density for all child buttons - resolves against `theme.sizes`.',
      table: { category: 'Layout', defaultValue: { summary: 'md' } },
    },
    orientation: {
      control: { type: 'select' },
      options: ['horizontal', 'vertical'],
      description: 'Layout flow direction.',
      table: { category: 'Layout', defaultValue: { summary: 'horizontal' } },
    },
    borderRadius: {
      control: { type: 'select' },
      options: borderRadiiTokens,
      description: "Group corner radius - rounds the group's outer corners only.",
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all child buttons.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Group fills its container; children share the width.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
  },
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
