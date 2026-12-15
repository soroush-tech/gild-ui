import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { toggleButtonCatalog } from '@gild-ui/core/catalog/entries'
import { toggleButtonArgTypes, toggleButtonControls } from '@gild-ui/shared/stories/ToggleButton'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Icon } from '../Icon'
import { ToggleButton } from './ToggleButton'
import type { ToggleButtonProps } from './ToggleButton.types'
import { ToggleButtonGroup } from './ToggleButtonGroup'
import type { ToggleButtonValue } from './ToggleButtonGroupContext'

const meta: Meta = {
  title: 'Theme/ToggleButton/ToggleButton',
  component: storyComponent(ToggleButton),
  tags: ['autodocs'],
  render: renderChildren(ToggleButton),
  parameters: {
    layout: 'padded',
    controls: { include: toggleButtonControls },
  },
  args: exampleArgs(toggleButtonCatalog.example),
  argTypes: toggleButtonArgTypes,
}

export default meta
type Story = StoryObj

const RANGES = ['Day', 'Week', 'Month'] as const

const rangeButton = (props: Readonly<Partial<ToggleButtonProps>>, label: string) =>
  h(ToggleButton, { ...props, key: label, value: label.toLowerCase() }, () => label)

// A toggle button is one of a set: three ranges, one selected at a time. The controls style each
// button of the set.
const rangeGroup = (props: Readonly<Partial<ToggleButtonProps>>) => ({
  setup() {
    const range = ref<ToggleButtonValue | ToggleButtonValue[] | null>('week')
    return () =>
      h(
        ToggleButtonGroup,
        {
          isExclusive: true,
          modelValue: range.value,
          'onUpdate:modelValue': (next: ToggleButtonValue | ToggleButtonValue[] | null) => {
            range.value = next
          },
          'aria-label': 'Range',
        },
        () => RANGES.map((label) => rangeButton(props, label))
      )
  },
})

export const Default: Story = {
  render: (args) => {
    const { value: _value, children: _children, ...rest } = args as Record<string, unknown>
    return rangeGroup(rest)
  },
}

export const Standalone: Story = {
  render: () => ({
    setup() {
      const isSelected = ref(false)
      return () =>
        h(
          ToggleButton,
          {
            value: 'check',
            isSelected: isSelected.value,
            onChange: () => {
              isSelected.value = !isSelected.value
            },
            'aria-label': 'check',
          },
          () => h(Icon, { name: 'check', size: '1em', color: 'inherit' })
        )
    },
  }),
}
