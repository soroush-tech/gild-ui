import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type VNodeChild } from 'vue'
import { m, p, width, minWidth, maxWidth } from '../testing/stories/storiesArgs'
import { textInputArgTypes, textInputControls } from '@gild-ui/shared/stories/TextInput'
import { storyComponent } from '../testing/stories/renderExample'
import { captionRow } from '../testing/stories/formStories'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { TextInput } from './TextInput'
import type { TextInputColor } from './TextInput.types'

const meta: Meta = {
  title: 'Theme/TextInput',
  component: storyComponent(TextInput),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: textInputControls },
  },
  argTypes: {
    ...textInputArgTypes,
    inputProps: {
      control: 'object',
      description:
        'Extra attributes of the native element, in Vue form - e.g. `aria-label`, `cols`, `data-*`. Top-level props take priority.',
      table: { category: 'Behavior' },
    },
    p,
    m,
    width,
    minWidth,
    maxWidth,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: {
    placeholder: 'Enter a value...',
    resize: false,
  },
}

// --- States ---

export const States: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2, maxWidth: '360px' }, () =>
        (
          [
            { label: 'Default', props: { placeholder: 'Default' } },
            { label: 'Disabled', props: { placeholder: 'Disabled', disabled: true } },
            { label: 'Disabled + value', props: { modelValue: 'Cannot edit', disabled: true } },
            { label: 'Error', props: { placeholder: 'Invalid field', error: true } },
            { label: 'Error + value', props: { modelValue: 'bad@', error: true } },
          ] as const
        ).map(({ label, props }) =>
          captionRow(label, '8rem', 3, () => [
            h(TextInput, { color: 'primary', fullWidth: true, 'aria-label': label, ...props }),
          ])
        )
      ),
  }),
}

// --- Variants ---

// The captions over the columns of a grid story.
const headingRow = (headings: readonly string[]) =>
  h(Flex, { flexDirection: 'row', gap: 2, mb: 1 }, () =>
    headings.map((heading) =>
      h(
        Typography,
        { key: heading, variant: 'caption', color: 'secondary', flex: 1, m: 0 },
        () => heading
      )
    )
  )

// One row of a grid story, keyed by its caption: the caption, then its `fields` laid out by `row`.
const gridRow = (caption: string, row: object, fields: () => VNodeChild[]) =>
  h(Flex, { key: caption, flexDirection: 'column', gap: 1 }, () => [
    h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => caption),
    h(Flex, row, fields),
  ])

// The fields of one variant: normal, disabled, in error.
const variantFields = (variant: 'outlined' | 'underline' | 'text') => [
  h(TextInput, { variant, color: 'primary', placeholder: 'Normal', fullWidth: true }),
  h(TextInput, {
    variant,
    color: 'primary',
    placeholder: 'Disabled',
    disabled: true,
    fullWidth: true,
  }),
  h(TextInput, {
    variant,
    color: 'primary',
    placeholder: 'Error',
    error: true,
    fullWidth: true,
  }),
]

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3, maxWidth: '560px' }, () => [
        headingRow(['Normal', 'Disabled', 'Error']),
        ...(['outlined', 'underline', 'text'] as const).map((variant) =>
          gridRow(variant, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () =>
            variantFields(variant)
          )
        ),
      ]),
  }),
}

// --- Colors ---

// The fields of one color: focusable, disabled, in error.
const colorFields = (color: TextInputColor) => [
  h(TextInput, {
    variant: 'outlined',
    color,
    placeholder: 'Click to focus',
    fullWidth: true,
  }),
  h(TextInput, {
    variant: 'outlined',
    color,
    placeholder: 'Disabled',
    disabled: true,
    fullWidth: true,
  }),
  h(TextInput, {
    variant: 'outlined',
    color,
    placeholder: 'Error',
    error: true,
    fullWidth: true,
  }),
]

export const Colors: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3, maxWidth: '560px' }, () => [
        headingRow(['Default (click)', 'Disabled', 'Error']),
        ...(['primary', 'secondary', 'success', 'error', 'info', 'warning'] as const).map((color) =>
          gridRow(color, { flexDirection: 'row', gap: 2 }, () => colorFields(color))
        ),
      ]),
  }),
}

// --- Multiline ---

export const MultilineAutoGrow: Story = {
  name: 'Multiline - Auto-grow',
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 1, maxWidth: '480px' }, () => [
        h(
          Typography,
          { variant: 'caption', color: 'secondary', m: 0 },
          () => 'Grows with content - no fixed height'
        ),
        h(TextInput, {
          multiline: true,
          resize: true,
          fullWidth: true,
          placeholder: 'Start typing... the field expands as you write.',
        }),
      ]),
  }),
}

export const MultilineFixedRows: Story = {
  name: 'Multiline - Fixed rows',
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 1, maxWidth: '480px' }, () => [
        h(
          Typography,
          { variant: 'caption', color: 'secondary', m: 0 },
          () => 'Fixed to 4 rows - scrolls when content overflows'
        ),
        h(TextInput, { rows: 4, fullWidth: true, placeholder: 'Write something...' }),
      ]),
  }),
}

// --- Misc ---

export const FullWidth: Story = {
  render: (args) => ({
    render: () =>
      h(Flex, { width: '100%', maxWidth: '480px' }, () =>
        h(TextInput, { ...args, fullWidth: true, placeholder: 'Full-width input...' })
      ),
  }),
}

export const Types: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2, maxWidth: '360px' }, () =>
        (
          [
            { type: 'text', placeholder: 'Text' },
            { type: 'email', placeholder: 'email@example.com' },
            { type: 'password', placeholder: 'Password' },
            { type: 'number', placeholder: '0' },
            { type: 'search', placeholder: 'Search...' },
            { type: 'url', placeholder: 'https://' },
          ] as const
        ).map(({ type, placeholder }) =>
          captionRow(type, '5rem', 3, () => [h(TextInput, { type, placeholder, fullWidth: true })])
        )
      ),
  }),
}

// Owns the input value in a ref and binds it with v-model (`modelValue` + `update:modelValue`).
export const Controlled: Story = {
  render: () => ({
    setup() {
      const value = ref('')
      return () =>
        h(Flex, { flexDirection: 'column', gap: 2, maxWidth: '360px' }, () => [
          h(TextInput, {
            fullWidth: true,
            modelValue: value.value,
            'onUpdate:modelValue': (next: string) => {
              value.value = next
            },
            placeholder: 'Type something...',
          }),
          h(
            Typography,
            { variant: 'caption', color: 'secondary', m: 0 },
            () => `Value: ${value.value || '(empty)'}`
          ),
        ])
    },
  }),
}
