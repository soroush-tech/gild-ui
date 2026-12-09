import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import {
  toggleButtonGroupArgTypes,
  toggleButtonGroupControls,
} from '@gild-ui/shared/stories/ToggleButtonGroup'
import { storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { ToggleButton } from './ToggleButton'
import { ToggleButtonGroup } from './ToggleButtonGroup'
import type { ToggleButtonGroupProps } from './ToggleButtonGroup.types'
import type { ToggleButtonValue } from './ToggleButtonGroupContext'

const meta: Meta = {
  title: 'Theme/ToggleButton/ToggleButtonGroup',
  component: storyComponent(ToggleButtonGroup),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: toggleButtonGroupControls },
  },
  argTypes: toggleButtonGroupArgTypes,
}

export default meta
type Story = StoryObj

type Selection = ToggleButtonValue | ToggleButtonValue[] | null

// A group whose selection the story holds, through `v-model`.
const exclusiveGroup = (props: Readonly<Partial<ToggleButtonGroupProps>> = {}) => ({
  setup() {
    const platform = ref<Selection>('web')
    return () =>
      h(
        ToggleButtonGroup,
        {
          isExclusive: true,
          modelValue: platform.value,
          'onUpdate:modelValue': (next: Selection) => {
            platform.value = next
          },
          color: 'primary',
          'aria-label': 'Platform',
          ...props,
        },
        () => [
          h(ToggleButton, { value: 'web' }, () => 'Web'),
          h(ToggleButton, { value: 'android' }, () => 'Android'),
          h(ToggleButton, { value: 'ios' }, () => 'iOS'),
        ]
      )
  },
})

const multipleGroup = (props: Readonly<Partial<ToggleButtonGroupProps>> = {}) => ({
  setup() {
    const formats = ref<Selection>(['bold'])
    return () =>
      h(
        ToggleButtonGroup,
        {
          modelValue: formats.value,
          'onUpdate:modelValue': (next: Selection) => {
            formats.value = next
          },
          color: 'secondary',
          'aria-label': 'Text formatting',
          ...props,
        },
        () => [
          h(ToggleButton, { value: 'bold' }, () => 'Bold'),
          h(ToggleButton, { value: 'italic' }, () => 'Italic'),
          h(ToggleButton, { value: 'underline' }, () => 'Underline'),
        ]
      )
  },
})

export const ExclusiveSelection: Story = {
  render: (args) => exclusiveGroup(args),
}

export const MultipleSelection: Story = {
  render: (args) => multipleGroup(args),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3, alignItems: 'flex-start' }, () =>
        (['sm', 'md', 'lg'] as const).map((size) => h(exclusiveGroup({ size }), { key: size }))
      ),
  }),
}

export const Vertical: Story = {
  render: () => exclusiveGroup({ orientation: 'vertical' }),
}

export const FullWidth: Story = {
  render: () => exclusiveGroup({ fullWidth: true }),
}

export const Disabled: Story = {
  render: () => exclusiveGroup({ disabled: true }),
}
