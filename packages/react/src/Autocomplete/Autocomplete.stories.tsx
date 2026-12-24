import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormLabel } from '../FormLabel'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText'
import { View } from '@gild-ui/react-core/View'
import { exampleArgs } from '../utils/test/renderExample'
import { autocompleteCatalog } from '@gild-ui/core/catalog/entries'
import { autocompleteArgTypes, autocompleteControls } from '@gild-ui/shared/stories/Autocomplete'
import { Autocomplete } from './Autocomplete'

const CITIES = ['Berlin', 'Lisbon', 'Oslo', 'Rome', 'Vienna', 'Zurich']
const COUNTRIES = [
  { label: 'Austria', continent: 'Europe' },
  { label: 'Germany', continent: 'Europe' },
  { label: 'Japan', continent: 'Asia' },
  { label: 'Korea', continent: 'Asia' },
]

type Country = (typeof COUNTRIES)[number]

const meta: Meta<typeof Autocomplete> = {
  title: 'Theme/Autocomplete',
  component: Autocomplete,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: autocompleteControls },
  },
  args: exampleArgs(autocompleteCatalog.example),
  decorators: [
    (Story) => (
      <View padding={8} minHeight="20rem">
        <Story />
      </View>
    ),
  ],
  argTypes: autocompleteArgTypes,
}

export default meta
type Story = StoryObj<typeof Autocomplete>

export const Default: Story = {
  render: (args) => <Autocomplete {...args} options={CITIES} clearLabel="Clear" />,
}

export const Multiple: Story = {
  args: { multiple: true },
  render: (args) => (
    <Autocomplete
      {...args}
      options={CITIES}
      defaultValue={['Oslo', 'Rome']}
      getRemoveLabel={(label) => `Remove ${label}`}
    />
  ),
}

export const FreeText: Story = {
  args: { shouldAllowFreeText: true },
  render: (args) => <Autocomplete {...args} options={CITIES} />,
}

export const Grouped: Story = {
  render: (args) => (
    <Autocomplete<Country>
      {...(args as object)}
      options={COUNTRIES}
      groupBy={(country) => country.continent}
      getOptionLabel={(country) => country.label}
    />
  ),
}

export const Loading: Story = {
  args: { isLoading: true },
  render: (args) => <Autocomplete {...args} options={[]} loadingText="Loading..." />,
}

function ControlledDemo(props: object) {
  const [value, setValue] = useState<string | null>('Lisbon')
  return (
    <Autocomplete<string>
      {...props}
      options={CITIES}
      value={value}
      onChange={(_, next) => setValue(next)}
    />
  )
}

export const Controlled: Story = {
  render: (args) => <ControlledDemo {...args} />,
}

export const InAFormControl: Story = {
  render: (args) => (
    <FormControl>
      <FormLabel>City</FormLabel>
      <Autocomplete {...args} aria-label={undefined} options={CITIES} />
      <FormHelperText>Where you live.</FormHelperText>
    </FormControl>
  ),
}
