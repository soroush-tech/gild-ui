import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { autocompleteCatalog } from '@gild-ui/core/catalog/entries'
import { autocompleteArgTypes, autocompleteControls } from '@gild-ui/shared/stories/Autocomplete'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { FormHelperText } from '../FormHelperText'
import { View } from '../View'
import { Autocomplete } from './Autocomplete'

const CITIES = ['Berlin', 'Lisbon', 'Oslo', 'Rome', 'Vienna', 'Zurich']
const COUNTRIES = [
  { label: 'Austria', continent: 'Europe' },
  { label: 'Germany', continent: 'Europe' },
  { label: 'Japan', continent: 'Asia' },
  { label: 'Korea', continent: 'Asia' },
]

type Country = (typeof COUNTRIES)[number]

const meta: Meta = {
  title: 'Theme/Autocomplete',
  component: storyComponent(Autocomplete),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: autocompleteControls },
  },
  args: exampleArgs(autocompleteCatalog.example),
  decorators: [
    (story) => {
      const Story = story()
      return { render: () => h(View, { padding: 8, minHeight: '20rem' }, () => h(Story)) }
    },
  ],
  argTypes: autocompleteArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => ({
    render: () => h(Autocomplete, { ...args, options: CITIES, clearLabel: 'Clear' }),
  }),
}

export const Multiple: Story = {
  args: { multiple: true },
  render: (args) => ({
    render: () =>
      h(Autocomplete, {
        ...args,
        options: CITIES,
        defaultValue: ['Oslo', 'Rome'],
        getRemoveLabel: (label: string) => `Remove ${label}`,
      }),
  }),
}

export const FreeText: Story = {
  args: { shouldAllowFreeText: true },
  render: (args) => ({
    render: () => h(Autocomplete, { ...args, options: CITIES }),
  }),
}

export const Grouped: Story = {
  render: (args) => ({
    render: () =>
      h(Autocomplete, {
        ...args,
        options: COUNTRIES,
        groupBy: (country: unknown) => (country as Country).continent,
        getOptionLabel: (country: unknown) => (country as Country).label,
      }),
  }),
}

export const Loading: Story = {
  args: { isLoading: true },
  render: (args) => ({
    render: () => h(Autocomplete, { ...args, options: [], loadingText: 'Loading...' }),
  }),
}

// A field held by the story, through `v-model`.
const controlledDemo = (props: object) => ({
  setup() {
    const value = ref<string | null>('Lisbon')
    return () =>
      h(Autocomplete, {
        ...props,
        options: CITIES,
        modelValue: value.value,
        'onUpdate:modelValue': (next: unknown) => {
          value.value = next as string | null
        },
      })
  },
})

export const Controlled: Story = {
  render: (args) => controlledDemo(args),
}

export const InAFormControl: Story = {
  render: (args) => ({
    render: () =>
      h(FormControl, null, () => [
        h(FormLabel, null, () => 'City'),
        h(Autocomplete, { ...args, 'aria-label': undefined, options: CITIES }),
        h(FormHelperText, null, () => 'Where you live.'),
      ]),
  }),
}
