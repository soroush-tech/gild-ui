import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, ref } from 'vue'
import { formSizeTokens, formColorTokens, textColorTokens } from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { FormHelperText } from '../FormHelperText'
import { TextInput } from '../TextInput'
import { Autocomplete } from '../Autocomplete'
import { Button } from '../Button'
import { Checkbox } from '../Checkbox'
import { RangeInput } from '../RangeInput'
import { MenuItem } from '../MenuItem'
import { NativeSelect } from '../NativeSelect'
import { NumberInput } from '../NumberInput'
import { Radio, type RadioProps } from '../Radio'
import { Rating } from '../Rating'
import { Select } from '../Select'
import { Switch } from '../Switch'
import { TransferList } from '../TransferList'
import { Flex } from '../Flex'
import { Form } from './Form'

const meta: Meta = {
  title: 'Theme/Form',
  component: storyComponent(Form),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['size', 'color', 'textColor', 'disabled', 'fullWidth'] },
  },
  argTypes: {
    size: {
      control: { type: 'select' },
      options: formSizeTokens,
      description: 'Default control size for every field.',
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    color: {
      control: { type: 'select' },
      options: formColorTokens,
      description: 'Default accent color for every field.',
      table: { category: 'Visual' },
    },
    textColor: {
      control: { type: 'select' },
      options: textColorTokens,
      description:
        "Default text color for every field's label/helper/input - resolves against `theme.text`.",
      table: { category: 'Visual' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables every field.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Stretches every field to fill its container.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
  },
}

export default meta
type Story = StoryObj

const preventSubmit = (event: Event) => event.preventDefault()

export const Default: Story = {
  args: { size: 'md', color: 'primary', fullWidth: true },
  render: (args) => ({
    render: () =>
      h(Form, { ...args, onSubmit: preventSubmit }, () =>
        h(Flex, { flexDirection: 'column', gap: 4, maxWidth: '420px' }, () => [
          h(FormControl, null, () =>
            h(Flex, { flexDirection: 'column', gap: 1, alignItems: 'flex-start' }, () => [
              h(FormLabel, null, () => 'Name'),
              h(TextInput, { variant: 'outlined', placeholder: 'John Smith' }),
            ])
          ),
          h(FormControl, null, () =>
            h(Flex, { flexDirection: 'column', gap: 1, alignItems: 'flex-start' }, () => [
              h(FormLabel, null, () => 'Email'),
              h(TextInput, { variant: 'outlined', placeholder: 'me@example.com' }),
              h(FormHelperText, null, () => "We'll never share it."),
            ])
          ),
        ])
      ),
  }),
}

const platformOptions = [
  { value: 'web', label: 'Web' },
  { value: 'android', label: 'Android' },
  { value: 'ios', label: 'iOS' },
]

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
]

// A radio is controlled: the pair keeps which one is chosen, bound with v-model.
const Plans = defineComponent(() => {
  const plan = ref<RadioProps['modelValue']>('a')
  return () =>
    ['a', 'b'].map((value) =>
      h(
        Radio,
        {
          key: value,
          id: `every-input-radio-${value}`,
          name: 'every-input-radio',
          value,
          modelValue: plan.value,
          'onUpdate:modelValue': (next: RadioProps['modelValue']) => {
            plan.value = next
          },
        },
        () => `Radio ${value.toUpperCase()}`
      )
    )
})

// One of every input, each in the form's defaults - its size, color, disabled and width.
export const EveryInput: Story = {
  args: { size: 'md', color: 'primary', fullWidth: true },
  parameters: { controls: { include: ['size', 'color', 'textColor', 'disabled', 'fullWidth'] } },
  render: (args) => ({
    render: () =>
      h(Form, { ...args, onSubmit: preventSubmit }, () =>
        h(Flex, { flexDirection: 'column', gap: 4, maxWidth: '520px' }, () => [
          h(FormControl, null, () => [
            h(FormLabel, null, () => 'Text'),
            h(TextInput, { variant: 'outlined', placeholder: 'John Smith' }),
            h(FormHelperText, null, () => 'A line of text.'),
          ]),
          h(FormControl, null, () => [
            h(FormLabel, null, () => 'City'),
            h(Autocomplete, {
              variant: 'outlined',
              options: ['Berlin', 'Lisbon', 'Oslo', 'Rome'],
              placeholder: 'Search a city',
              noOptionsText: 'No city matches',
              clearLabel: 'Clear',
              openLabel: 'Open',
              closeLabel: 'Close',
            }),
            h(FormHelperText, null, () => 'Type to find a city.'),
          ]),
          h(FormControl, null, () => [
            h(FormLabel, null, () => 'Number'),
            h(NumberInput, {
              variant: 'outlined',
              defaultValue: 3,
              min: 0,
              max: 10,
              incrementLabel: 'Increase',
              decrementLabel: 'Decrease',
            }),
            h(FormHelperText, null, () => 'Typed or stepped, from 0 to 10.'),
          ]),
          h(FormControl, null, () => [
            h(FormLabel, null, () => 'Native select'),
            h(NativeSelect, {
              variant: 'outlined',
              options: platformOptions,
              placeholder: 'Platform',
            }),
          ]),
          h(FormControl, null, () => [
            h(FormLabel, null, () => 'Select'),
            h(Select, { variant: 'outlined', placeholder: 'Platform' }, () =>
              platformOptions.map((option) =>
                h(MenuItem, { key: option.value, value: option.value }, () => option.label)
              )
            ),
          ]),
          h(FormControl, null, () => [
            h(FormLabel, null, () => 'Range'),
            h(RangeInput, { defaultValue: 30, valueLabel: 'auto' }),
          ]),
          h(FormControl, null, () => [
            h(FormLabel, null, () => 'Rating'),
            h(Rating, { defaultValue: 3 }),
          ]),
          h(FormControl, null, () => [
            h(FormLabel, null, () => 'Transfer'),
            h(TransferList, {
              items: fruits,
              defaultValue: ['cherry'],
              leftLabel: 'Choices',
              rightLabel: 'Chosen',
              moveRightLabel: 'Move right',
              moveLeftLabel: 'Move left',
            }),
          ]),
          h(Flex, { flexDirection: 'column', gap: 1 }, () => [
            h(Checkbox, { id: 'every-input-checkbox' }, () => 'Checkbox'),
            h(Plans),
            h(Switch, { id: 'every-input-switch' }, () => 'Switch'),
          ]),
          h(Button, { type: 'submit' }, () => 'Submit'),
        ])
      ),
  }),
}
