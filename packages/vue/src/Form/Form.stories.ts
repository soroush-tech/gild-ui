import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, ref, type VNodeChild } from 'vue'
import { formArgTypes, formControls } from '@gild-ui/shared/stories/Form'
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
    controls: { include: formControls },
  },
  argTypes: formArgTypes,
}

export default meta
type Story = StoryObj

const preventSubmit = (event: Event) => event.preventDefault()

// The name and the email field, each with its label over its input.
const defaultFields = () => [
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
]

export const Default: Story = {
  args: { size: 'md', color: 'primary', fullWidth: true },
  render: (args) => ({
    render: () =>
      h(Form, { ...args, onSubmit: preventSubmit }, () =>
        h(Flex, { flexDirection: 'column', gap: 4, maxWidth: '420px' }, defaultFields)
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

// A field: its label, the input `input` renders and, when there is one, its helper text.
const field = (label: string, input: () => VNodeChild, helper?: string) =>
  h(FormControl, null, () => [
    h(FormLabel, null, () => label),
    input(),
    ...(helper ? [h(FormHelperText, null, () => helper)] : []),
  ])

// The options of the select, a menu item each.
const platformItems = () =>
  platformOptions.map((option) =>
    h(MenuItem, { key: option.value, value: option.value }, () => option.label)
  )

// The checkbox, the pair of radios and the switch.
const toggles = () => [
  h(Checkbox, { id: 'every-input-checkbox' }, () => 'Checkbox'),
  h(Plans),
  h(Switch, { id: 'every-input-switch' }, () => 'Switch'),
]

// One of every input, then the submit button.
const everyInputFields = () => [
  field(
    'Text',
    () => h(TextInput, { variant: 'outlined', placeholder: 'John Smith' }),
    'A line of text.'
  ),
  field(
    'City',
    () =>
      h(Autocomplete, {
        variant: 'outlined',
        options: ['Berlin', 'Lisbon', 'Oslo', 'Rome'],
        placeholder: 'Search a city',
        noOptionsText: 'No city matches',
        clearLabel: 'Clear',
        openLabel: 'Open',
        closeLabel: 'Close',
      }),
    'Type to find a city.'
  ),
  field(
    'Number',
    () =>
      h(NumberInput, {
        variant: 'outlined',
        defaultValue: 3,
        min: 0,
        max: 10,
        incrementLabel: 'Increase',
        decrementLabel: 'Decrease',
      }),
    'Typed or stepped, from 0 to 10.'
  ),
  field('Native select', () =>
    h(NativeSelect, {
      variant: 'outlined',
      options: platformOptions,
      placeholder: 'Platform',
    })
  ),
  field('Select', () => h(Select, { variant: 'outlined', placeholder: 'Platform' }, platformItems)),
  field('Range', () => h(RangeInput, { defaultValue: 30, valueLabel: 'auto' })),
  field('Rating', () => h(Rating, { defaultValue: 3 })),
  field('Transfer', () =>
    h(TransferList, {
      items: fruits,
      defaultValue: ['cherry'],
      leftLabel: 'Choices',
      rightLabel: 'Chosen',
      moveRightLabel: 'Move right',
      moveLeftLabel: 'Move left',
    })
  ),
  h(Flex, { flexDirection: 'column', gap: 1 }, toggles),
  h(Button, { type: 'submit' }, () => 'Submit'),
]

// One of every input, each in the form's defaults - its size, color, disabled and width.
export const EveryInput: Story = {
  args: { size: 'md', color: 'primary', fullWidth: true },
  parameters: { controls: { include: formControls } },
  render: (args) => ({
    render: () =>
      h(Form, { ...args, onSubmit: preventSubmit }, () =>
        h(Flex, { flexDirection: 'column', gap: 4, maxWidth: '520px' }, everyInputFields)
      ),
  }),
}
