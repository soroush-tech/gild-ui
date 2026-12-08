import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { m, p, width, minWidth, maxWidth } from '../testing/stories/storiesArgs'
import {
  textInputColorTokens,
  textInputVariantTokens,
  textInputSizeTokens,
  textColorTokens,
} from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { TextInput } from './TextInput'

const meta: Meta = {
  title: 'Theme/TextInput',
  component: storyComponent(TextInput),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'variant',
        'color',
        'textColor',
        'disabled',
        'error',
        'readOnly',
        'required',
        'fullWidth',
        'multiline',
        'resize',
        'type',
        'size',
        'inputSize',
        'autoComplete',
        'placeholder',
        'rows',
        'minRows',
        'maxRows',
        'inputProps',
        'p',
        'm',
        'width',
        'minWidth',
        'maxWidth',
      ],
    },
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: textInputVariantTokens,
      description:
        '`outlined`/`default` - full border box · `underline` - bottom border only · `text` - no border.',
      table: { category: 'Visual', defaultValue: { summary: 'default' } },
    },
    color: {
      control: { type: 'select' },
      options: textInputColorTokens,
      description:
        'Border color token. `palette[color].main` on focus · `palette[color].light` when disabled.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    textColor: {
      control: { type: 'select' },
      options: textColorTokens,
      description: 'Text color of the typed value - resolves against `theme.text`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the input. Border switches to `palette[color].light`.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    error: {
      control: 'boolean',
      description: 'Marks the field as invalid - border becomes `palette.error.main`.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    readOnly: {
      control: 'boolean',
      description: 'Prevents changing the value while keeping the field interactive.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    required: {
      control: 'boolean',
      description: 'Marks the field as required for form submission.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Stretches the root to fill its container.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    multiline: {
      control: 'boolean',
      description:
        'Renders a `<textarea>`. Combine with `resize` for auto-growing or `rows` for a fixed height.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    resize: {
      control: 'boolean',
      description: 'Auto-grows the textarea as content increases. Requires `multiline`.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    type: {
      control: { type: 'select' },
      options: ['text', 'email', 'password', 'number', 'tel', 'url', 'search'],
      description: 'HTML input type. Non-text types disable `multiline` and `resize`.',
      table: { category: 'Behavior', defaultValue: { summary: 'text' } },
    },
    size: {
      control: { type: 'select' },
      options: textInputSizeTokens,
      description: 'Controls padding and font size.',
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    placeholder: {
      control: 'text',
      description: 'Short hint displayed before the user enters a value.',
      table: { category: 'Content' },
    },
    rows: {
      control: 'number',
      description: 'Fixes the textarea height. Also enables multiline when > 1.',
      table: { category: 'Behavior' },
    },
    minRows: {
      control: 'number',
      description: 'Minimum rows for the auto-grow textarea. Requires `resize`.',
      table: { category: 'Behavior' },
    },
    maxRows: {
      control: 'number',
      description:
        'Maximum rows before the auto-grow textarea starts scrolling. Requires `resize`.',
      table: { category: 'Behavior' },
    },
    inputSize: {
      control: 'number',
      description:
        'Native HTML `size` attribute - visible width in character widths. Has no effect with `multiline` or `resize`.',
      table: { category: 'Behavior' },
    },
    autoComplete: {
      control: 'text',
      description: 'Hints the browser for autofill. Accepts any valid HTML `autocomplete` value.',
      table: { category: 'Content' },
    },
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
          h(Flex, { key: label, flexDirection: 'row', alignItems: 'center', gap: 3 }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '8rem', flexShrink: 0, m: 0 },
              () => label
            ),
            h(TextInput, { color: 'primary', fullWidth: true, ...props }),
          ])
        )
      ),
  }),
}

// --- Variants ---

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3, maxWidth: '560px' }, () => [
        h(Flex, { flexDirection: 'row', gap: 2, mb: 1 }, () =>
          (['Normal', 'Disabled', 'Error'] as const).map((heading) =>
            h(
              Typography,
              { key: heading, variant: 'caption', color: 'secondary', flex: 1, m: 0 },
              () => heading
            )
          )
        ),
        ...(['outlined', 'underline', 'text'] as const).map((variant) =>
          h(Flex, { key: variant, flexDirection: 'column', gap: 1 }, () => [
            h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => variant),
            h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () => [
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
            ]),
          ])
        ),
      ]),
  }),
}

// --- Colors ---

export const Colors: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3, maxWidth: '560px' }, () => [
        h(Flex, { flexDirection: 'row', gap: 2, mb: 1 }, () =>
          (['Default (click)', 'Disabled', 'Error'] as const).map((heading) =>
            h(
              Typography,
              { key: heading, variant: 'caption', color: 'secondary', flex: 1, m: 0 },
              () => heading
            )
          )
        ),
        ...(['primary', 'secondary', 'success', 'error', 'info', 'warning'] as const).map((color) =>
          h(Flex, { key: color, flexDirection: 'column', gap: 1 }, () => [
            h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => color),
            h(Flex, { flexDirection: 'row', gap: 2 }, () => [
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
            ]),
          ])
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
          h(Flex, { key: type, flexDirection: 'row', alignItems: 'center', gap: 3 }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '5rem', flexShrink: 0, m: 0 },
              () => type
            ),
            h(TextInput, { type, placeholder, fullWidth: true }),
          ])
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
