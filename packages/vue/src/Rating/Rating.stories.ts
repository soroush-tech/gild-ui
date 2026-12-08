import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { ratingCatalog } from '@gild-ui/core/catalog/entries'
import { ratingArgTypes, ratingControls } from '@gild-ui/shared/stories/Rating'
import type { ThemeComponents } from '..'
import { Flex } from '../Flex'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { Typography } from '../Typography'
import { View } from '../View'
import { ThemeProvider } from '../ThemeProvider'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Rating } from './Rating'
import type { RatingProps } from './Rating.types'

const meta: Meta = {
  title: 'Theme/Rating',
  component: storyComponent(Rating),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ratingControls },
  },
  args: exampleArgs(ratingCatalog.example),
  argTypes: ratingArgTypes,
}

export default meta
type Story = StoryObj

// The rating keyed by its default value: changing the control starts it over.
const renderKeyed = (args: Record<string, unknown>) => ({
  render: () => h(Rating, { key: String(args.defaultValue), ...args }),
})

// The default value is only the start: changing the control starts the rating over.
export const Default: Story = {
  render: renderKeyed,
}

export const Halves: Story = {
  args: { precision: 0.5, defaultValue: 2.5 },
  render: renderKeyed,
}

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const value = ref<number | null>(2)
      return () =>
        h(Flex, { gap: 1 }, () => [
          h(Rating, {
            ...args,
            modelValue: value.value,
            'onUpdate:modelValue': (next: number | null) => {
              value.value = next
            },
          }),
          h(Typography, { variant: 'caption' }, () => `Rating: ${value.value ?? 'none'}`),
        ])
    },
  }),
}

// The hover is told as it moves: the label under the pointer, ahead of the choice.
const labels: Record<number, string> = {
  0.5: 'Useless',
  1: 'Useless+',
  1.5: 'Poor',
  2: 'Poor+',
  2.5: 'Ok',
  3: 'Ok+',
  3.5: 'Good',
  4: 'Good+',
  4.5: 'Excellent',
  5: 'Excellent+',
}

export const HoverFeedback: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const value = ref<number | null>(2)
      const hover = ref(-1)
      return () =>
        h(Flex, { gap: 1, alignItems: 'center' }, () => [
          h(Rating, {
            ...args,
            precision: 0.5,
            modelValue: value.value,
            'onUpdate:modelValue': (next: number | null) => {
              value.value = next
            },
            onChangeActive: (_event: MouseEvent, next: number) => {
              hover.value = next
            },
            getLabelText: (item: number) => labels[item],
          }),
          h(
            Typography,
            { variant: 'caption' },
            () => labels[hover.value === -1 ? (value.value ?? 0) : hover.value]
          ),
        ])
    },
  }),
}

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: 3.5, precision: 0.5, 'aria-label': 'Average, 3.5 of 5' },
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 2 },
}

export const HighlightSelectedOnly: Story = {
  args: { highlightSelectedOnly: true, defaultValue: 3 },
}

// The rating takes the icons it is given - the `icon` and `emptyIcon` slots, at the rating's size.
export const CustomIcons: Story = {
  args: {
    defaultValue: 3,
    color: 'error',
  },
  render: (args) => ({
    render: () =>
      h(Rating, args, {
        icon: () => h('span', { 'aria-hidden': 'true' }, '♥'),
        emptyIcon: () => h('span', { 'aria-hidden': 'true' }, '♡'),
      }),
  }),
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 1 }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(Rating, { key: size, ...args, size, 'aria-label': `Rating, ${size}` })
        )
      ),
  }),
}

export const Colors: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 1 }, () =>
        (['warning', 'primary', 'success', 'error'] as const).map((color) =>
          h(Rating, { key: color, ...args, color, 'aria-label': `Rating, ${color}` })
        )
      ),
  }),
}

// A FormControl names it, describes it and gives it its state - its own props still win.
export const InFormControl: StoryObj<RatingProps> = {
  parameters: { controls: { include: ['size', 'color', 'error', 'disabled', 'required'] } },
  render: (args) => ({
    render: () =>
      h(
        FormControl,
        {
          error: args.error,
          disabled: args.disabled,
          required: args.required,
          size: args.size,
          color: args.color,
        },
        () => [
          h(FormLabel, null, () => 'Quality'),
          h(Rating, { emptyLabelText: 'No rating' }),
          h(FormHelperText, null, () => (args.error ? 'Choose a rating.' : 'How was it?')),
        ]
      ),
  }),
}

export const RequiredAndInError: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    render: () =>
      h(FormControl, { error: true, required: true }, () => [
        h(FormLabel, null, () => 'Quality'),
        h(Rating),
        h(FormHelperText, null, () => 'Choose a rating.'),
      ]),
  }),
}

// Right to left the first item is at the right, and the pointer reads from there.
export const RightToLeft: Story = {
  args: { defaultValue: 2 },
  render: (args) => ({
    render: () => h(View, { dir: 'rtl' }, () => h(Rating, args)),
  }),
}

const customized = {
  ...darkTheme,
  components: {
    Rating: {
      defaultProps: { max: 10, color: 'success', size: 'lg' },
      styleOverrides: { icon: { opacity: 0.9 } },
    },
  } satisfies ThemeComponents,
}

// Through the theme: every rating's length, color and size, and any part's style.
export const Customized: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    render: () =>
      h(ThemeProvider, { theme: customized }, () =>
        h(Rating, { 'aria-label': 'Rating', defaultValue: 4 })
      ),
  }),
}
