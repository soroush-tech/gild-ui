import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { modalScrollTokens, zOrderTokens } from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Paper } from '../Paper'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { TextInput } from '../TextInput'
import { Modal } from './Modal'

const meta: Meta = {
  title: 'Theme/Modal',
  component: storyComponent(Modal),
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: {
      include: [
        'scroll',
        'layer',
        'hasBackdrop',
        'shouldUsePortal',
        'shouldKeepMounted',
        'shouldLockScroll',
        'shouldAutoFocus',
        'shouldTrapFocus',
        'shouldEnforceFocus',
        'shouldRestoreFocus',
      ],
    },
  },
  argTypes: {
    layer: {
      control: { type: 'select' },
      options: zOrderTokens,
      description: 'Stacking layer - resolves from `theme.zOrder`.',
      table: { category: 'Layout', defaultValue: { summary: 'modal' } },
    },
    scroll: {
      control: { type: 'inline-radio' },
      options: modalScrollTokens,
      description:
        'Whether long content scrolls within the surface (paper) or the whole root (body).',
      table: { category: 'Layout', defaultValue: { summary: 'paper' } },
    },
    hasBackdrop: {
      control: 'boolean',
      description: 'Render the dimmed backdrop behind the content.',
      table: { category: 'Visual', defaultValue: { summary: 'true' } },
    },
    shouldUsePortal: {
      control: 'boolean',
      description: 'Portal the modal into the document body.',
      table: { category: 'Visual', defaultValue: { summary: 'true' } },
    },
    shouldKeepMounted: {
      control: 'boolean',
      description: 'Keep the children mounted while the modal is closed.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    shouldLockScroll: {
      control: 'boolean',
      description: 'Lock body scroll while the modal is open.',
      table: { category: 'Behavior', defaultValue: { summary: 'true' } },
    },
    shouldAutoFocus: {
      control: 'boolean',
      description: 'Move focus into the modal on open.',
      table: { category: 'Focus', defaultValue: { summary: 'true' } },
    },
    shouldTrapFocus: {
      control: 'boolean',
      description: 'Trap Tab focus within the modal.',
      table: { category: 'Focus', defaultValue: { summary: 'true' } },
    },
    shouldEnforceFocus: {
      control: 'boolean',
      description: 'Pull focus back into the modal whenever it escapes.',
      table: { category: 'Focus', defaultValue: { summary: 'true' } },
    },
    shouldRestoreFocus: {
      control: 'boolean',
      description: 'Restore focus to the trigger on close.',
      table: { category: 'Focus', defaultValue: { summary: 'true' } },
    },
  },
}

export default meta
type Story = StoryObj

const defaultArgs = {
  scroll: 'paper',
  hasBackdrop: true,
  shouldUsePortal: true,
  shouldKeepMounted: false,
  shouldLockScroll: true,
  shouldAutoFocus: true,
  shouldTrapFocus: true,
  shouldEnforceFocus: true,
  shouldRestoreFocus: true,
}

export const Default: Story = {
  args: defaultArgs,
  render: (args) => ({
    setup() {
      const isOpen = ref(false)
      return () => [
        h(Button, { onClick: () => (isOpen.value = true) }, () => 'Open modal'),
        h(
          Modal,
          {
            ...args,
            isOpen: isOpen.value,
            'onUpdate:isOpen': (value: boolean) => (isOpen.value = value),
          },
          () =>
            h(
              Paper,
              {
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': 'Example dialog',
                p: 4,
                width: '320px',
              },
              () =>
                h(Flex, { flexDirection: 'column', gap: 3 }, () => [
                  h(Typography, { variant: 'h5', m: 0 }, () => 'Modal title'),
                  h(
                    Typography,
                    { variant: 'body2', color: 'secondary', m: 0 },
                    () => 'Press Escape, click the backdrop, or use the button to close.'
                  ),
                  h(Button, { onClick: () => (isOpen.value = false) }, () => 'Close'),
                ])
            )
        ),
      ]
    },
  }),
}

export const Nested: Story = {
  args: defaultArgs,
  render: (args) => ({
    setup() {
      const isOuterOpen = ref(false)
      const isInnerOpen = ref(false)
      return () => [
        h(Button, { onClick: () => (isOuterOpen.value = true) }, () => 'Open modal'),
        h(
          Modal,
          {
            ...args,
            isOpen: isInnerOpen.value,
            'onUpdate:isOpen': (value: boolean) => (isInnerOpen.value = value),
          },
          () =>
            h(
              Paper,
              {
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': 'Nested dialog',
                p: 4,
                width: '300px',
              },
              () =>
                h(Flex, { flexDirection: 'column', gap: 3 }, () => [
                  h(Typography, { variant: 'h5', m: 0 }, () => 'Nested modal'),
                  h(
                    Typography,
                    { variant: 'body2', color: 'secondary', m: 0 },
                    () => 'Layered above the outer modal, with its own backdrop and focus trap.'
                  ),
                  h(Button, { onClick: () => (isInnerOpen.value = false) }, () => 'Close'),
                ])
            )
        ),
        h(
          Modal,
          {
            ...args,
            isOpen: isOuterOpen.value,
            'onUpdate:isOpen': (value: boolean) => (isOuterOpen.value = value),
          },
          () =>
            h(
              Paper,
              {
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': 'Outer dialog',
                p: 4,
                width: '360px',
                borderRadius: 'lg',
              },
              () =>
                h(Flex, { flexDirection: 'column', gap: 3 }, () => [
                  h(Typography, { variant: 'h5', m: 0 }, () => 'Outer modal'),
                  h(
                    Typography,
                    { variant: 'body2', color: 'secondary', m: 0 },
                    () =>
                      'Open a second modal on top. The manager stacks it above and Escape closes the top one first.'
                  ),
                  h(
                    Button,
                    { onClick: () => (isInnerOpen.value = true) },
                    () => 'Open nested modal'
                  ),
                  h(Button, { onClick: () => (isOuterOpen.value = false) }, () => 'Close'),
                ])
            )
        ),
      ]
    },
  }),
}

export const ScrollPaper: Story = {
  args: defaultArgs,
  render: (args) => ({
    setup() {
      const isOpen = ref(false)
      const backgroundLines = Array.from({ length: 30 }, (_, i) => `Background line ${i + 1}`)
      const paragraphs = Array.from({ length: 20 }, (_, i) => `Paragraph ${i + 1}`)
      return () => [
        h(Flex, { flexDirection: 'column', gap: 2 }, () => [
          h(Button, { onClick: () => (isOpen.value = true) }, () => 'Open modal'),
          // Tall filler so the page scrolls; opening the modal locks body scroll.
          ...backgroundLines.map((line) =>
            h(
              Typography,
              { key: line, variant: 'body2', color: 'secondary', m: 0 },
              () => `${line} - background scroll is locked while the modal is open.`
            )
          ),
        ]),
        h(
          Modal,
          {
            ...args,
            isOpen: isOpen.value,
            'onUpdate:isOpen': (value: boolean) => (isOpen.value = value),
          },
          () =>
            h(
              Paper,
              {
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': 'Paper-scroll dialog',
                p: 4,
                width: '700px',
                maxWidth: '80vW',
                maxHeight: '70vh',
                overflow: 'auto',
              },
              () =>
                h(Flex, { flexDirection: 'column', gap: 3 }, () => [
                  h(Typography, { variant: 'h5', m: 0 }, () => 'Paper-scroll modal'),
                  ...paragraphs.map((paragraph) =>
                    h(
                      Typography,
                      { key: paragraph, variant: 'body2', color: 'secondary', m: 0 },
                      () =>
                        `${paragraph} - content scrolls within the surface while the page stays put.`
                    )
                  ),
                  h(Button, { onClick: () => (isOpen.value = false) }, () => 'Close'),
                ])
            )
        ),
      ]
    },
  }),
}

export const ScrollBody: Story = {
  args: { ...defaultArgs, scroll: 'body' },
  render: (args) => ({
    setup() {
      const isOpen = ref(false)
      const paragraphs = Array.from({ length: 40 }, (_, i) => `Paragraph ${i + 1}`)
      return () => [
        h(Button, { onClick: () => (isOpen.value = true) }, () => 'Open modal'),
        h(
          Modal,
          {
            ...args,
            isOpen: isOpen.value,
            'onUpdate:isOpen': (value: boolean) => (isOpen.value = value),
          },
          // No height cap: the surface grows past the viewport and the whole root scrolls.
          () =>
            h(
              Paper,
              {
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': 'Body-scroll dialog',
                p: 4,
                m: 4,
                width: '600px',
                maxWidth: '80vW',
              },
              () =>
                h(Flex, { flexDirection: 'column', gap: 3 }, () => [
                  h(Typography, { variant: 'h5', m: 0 }, () => 'Body-scroll modal'),
                  ...paragraphs.map((paragraph) =>
                    h(
                      Typography,
                      { key: paragraph, variant: 'body2', color: 'secondary', m: 0 },
                      () =>
                        `${paragraph} - the surface and backdrop scroll together within the root.`
                    )
                  ),
                  h(Button, { onClick: () => (isOpen.value = false) }, () => 'Close'),
                ])
            )
        ),
      ]
    },
  }),
}

export const Form: Story = {
  args: defaultArgs,
  render: (args) => ({
    setup() {
      const isOpen = ref(false)
      return () => [
        h(Button, { onClick: () => (isOpen.value = true) }, () => 'Open form'),
        h(
          Modal,
          {
            ...args,
            isOpen: isOpen.value,
            'onUpdate:isOpen': (value: boolean) => (isOpen.value = value),
          },
          () =>
            h(
              Paper,
              {
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': 'Sign in',
                p: 4,
                width: '360px',
              },
              () =>
                h(
                  Flex,
                  {
                    as: 'form',
                    flexDirection: 'column',
                    gap: 3,
                    onSubmit: (event: Event) => {
                      event.preventDefault()
                      isOpen.value = false
                    },
                  },
                  () => [
                    h(Typography, { variant: 'h5', m: 0 }, () => 'Sign in'),
                    h(TextInput, {
                      fullWidth: true,
                      autoFocus: true,
                      inputProps: { placeholder: 'Email' },
                    }),
                    h(TextInput, {
                      fullWidth: true,
                      inputProps: { type: 'password', placeholder: 'Password' },
                    }),
                    h(Flex, { gap: 2, justifyContent: 'flex-end' }, () => [
                      h(
                        Button,
                        { type: 'button', onClick: () => (isOpen.value = false) },
                        () => 'Cancel'
                      ),
                      h(Button, { type: 'submit' }, () => 'Submit'),
                    ]),
                  ]
                )
            )
        ),
      ]
    },
  }),
}
