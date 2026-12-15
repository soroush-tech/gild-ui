import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type Ref, type VNodeChild } from 'vue'
import { modalArgTypes, modalControls } from '@gild-ui/shared/stories/Modal'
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
    controls: { include: modalControls },
  },
  argTypes: modalArgTypes,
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

/** A button that sets `state` to `value`. */
const stateButton = (state: Ref<boolean>, value: boolean, label: string) =>
  h(Button, { onClick: () => (state.value = value) }, () => label)

/** A line of secondary text. */
const note = (text: string, key?: string) =>
  h(Typography, { key, variant: 'body2', color: 'secondary', m: 0 }, () => text)

/** A story's modal, open while `isOpen` is, around a dialog surface with `paperProps`. */
const dialogModal = (
  args: Record<string, unknown>,
  isOpen: Ref<boolean>,
  paperProps: Record<string, unknown>,
  content: () => VNodeChild
) =>
  h(
    Modal,
    {
      ...args,
      isOpen: isOpen.value,
      'onUpdate:isOpen': (value: boolean) => (isOpen.value = value),
    },
    () => h(Paper, { role: 'dialog', 'aria-modal': 'true', ...paperProps }, content)
  )

/** A dialog's content: its title over `children`, in a column. */
const dialogColumn = (title: string, children: () => VNodeChild[]) => () =>
  h(Flex, { flexDirection: 'column', gap: 3 }, () => [
    h(Typography, { variant: 'h5', m: 0 }, () => title),
    ...children(),
  ])

export const Default: Story = {
  args: defaultArgs,
  render: (args) => ({
    setup() {
      const isOpen = ref(false)
      return () => [
        stateButton(isOpen, true, 'Open modal'),
        dialogModal(
          args,
          isOpen,
          { 'aria-label': 'Example dialog', p: 4, width: '320px' },
          dialogColumn('Modal title', () => [
            note('Press Escape, click the backdrop, or use the button to close.'),
            stateButton(isOpen, false, 'Close'),
          ])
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
        stateButton(isOuterOpen, true, 'Open modal'),
        dialogModal(
          args,
          isInnerOpen,
          { 'aria-label': 'Nested dialog', p: 4, width: '300px' },
          dialogColumn('Nested modal', () => [
            note('Layered above the outer modal, with its own backdrop and focus trap.'),
            stateButton(isInnerOpen, false, 'Close'),
          ])
        ),
        dialogModal(
          args,
          isOuterOpen,
          { 'aria-label': 'Outer dialog', p: 4, width: '360px', borderRadius: 'lg' },
          dialogColumn('Outer modal', () => [
            note(
              'Open a second modal on top. The manager stacks it above and Escape closes the top one first.'
            ),
            stateButton(isInnerOpen, true, 'Open nested modal'),
            stateButton(isOuterOpen, false, 'Close'),
          ])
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
          stateButton(isOpen, true, 'Open modal'),
          // Tall filler so the page scrolls; opening the modal locks body scroll.
          ...backgroundLines.map((line) =>
            note(`${line} - background scroll is locked while the modal is open.`, line)
          ),
        ]),
        dialogModal(
          args,
          isOpen,
          {
            'aria-label': 'Paper-scroll dialog',
            p: 4,
            width: '700px',
            maxWidth: '80vW',
            maxHeight: '70vh',
            overflow: 'auto',
          },
          dialogColumn('Paper-scroll modal', () => [
            ...paragraphs.map((paragraph) =>
              note(
                `${paragraph} - content scrolls within the surface while the page stays put.`,
                paragraph
              )
            ),
            stateButton(isOpen, false, 'Close'),
          ])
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
        stateButton(isOpen, true, 'Open modal'),
        // No height cap: the surface grows past the viewport and the whole root scrolls.
        dialogModal(
          args,
          isOpen,
          { 'aria-label': 'Body-scroll dialog', p: 4, m: 4, width: '600px', maxWidth: '80vW' },
          dialogColumn('Body-scroll modal', () => [
            ...paragraphs.map((paragraph) =>
              note(
                `${paragraph} - the surface and backdrop scroll together within the root.`,
                paragraph
              )
            ),
            stateButton(isOpen, false, 'Close'),
          ])
        ),
      ]
    },
  }),
}

/** The sign-in form of the Form story: Submit, or Cancel, closes the modal. */
const signInForm = (isOpen: Ref<boolean>) => () =>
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
        h(Button, { type: 'button', onClick: () => (isOpen.value = false) }, () => 'Cancel'),
        h(Button, { type: 'submit' }, () => 'Submit'),
      ]),
    ]
  )

export const Form: Story = {
  args: defaultArgs,
  render: (args) => ({
    setup() {
      const isOpen = ref(false)
      return () => [
        stateButton(isOpen, true, 'Open form'),
        dialogModal(
          args,
          isOpen,
          { 'aria-label': 'Sign in', p: 4, width: '360px' },
          signInForm(isOpen)
        ),
      ]
    },
  }),
}
