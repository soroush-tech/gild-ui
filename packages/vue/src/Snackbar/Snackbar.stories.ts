import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { defineComponent, h, ref } from 'vue'
import {
  snackbarCatalog,
  snackbarHorizontalValues,
  snackbarVerticalValues,
} from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Alert } from '../Alert'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Slide } from '../Slide'
import { Snackbar } from './Snackbar'
import type { SnackbarCloseReason } from './Snackbar.types'

const meta: Meta = {
  title: 'Theme/Snackbar',
  component: storyComponent(Snackbar),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'message',
        'autoHideDuration',
        'resumeHideDuration',
        'shape',
        'borderRadius',
        'layer',
      ],
    },
  },
  args: exampleArgs(snackbarCatalog.example),
  argTypes: {
    message: {
      control: 'text',
      description: 'The message - the `message` slot.',
      table: { category: 'Content' },
    },
    autoHideDuration: {
      control: 'number',
      description: 'How long it stays, in milliseconds. Empty: until it is closed.',
      table: { category: 'Behavior' },
    },
    resumeHideDuration: {
      control: 'number',
      description: 'How long it stays once the pointer or focus has left it.',
      table: { category: 'Behavior', defaultValue: { summary: 'half of autoHideDuration' } },
    },
    shape: {
      control: { type: 'inline-radio' },
      options: ['square', 'rounded', 'pill'],
      description: 'The corners: none, the radius of `borderRadius`, or a full round.',
      table: { category: 'Visual', defaultValue: { summary: 'rounded' } },
    },
    borderRadius: {
      control: { type: 'select' },
      options: ['sq', 'sm', 'md', 'lg'],
      description: "The radius of a 'rounded' snackbar, from `theme.radii`.",
      table: { category: 'Visual' },
    },
    layer: {
      control: { type: 'select' },
      options: ['appBar', 'drawer', 'modal', 'snackbar', 'tooltip'],
      description: 'Stacking layer from `theme.zOrder`.',
      table: { category: 'Layout', defaultValue: { summary: 'snackbar' } },
    },
  },
}

export default meta
type Story = StoryObj

// Opened by a button; the owner takes it away - and ignores a click away, which would close it
// the moment the button that opened it is pressed again. Its attributes are the snackbar's props,
// `message` its slot; its slots (`action`, or the default in their place) go on to the snackbar.
const Demo = defineComponent({
  name: 'SnackbarDemo',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const isOpen = ref(false)
    return () => {
      const { message, isOpen: _isOpen, ...props }: Record<string, unknown> = attrs
      return [
        h(
          Button,
          { variant: 'outlined', onClick: () => (isOpen.value = true) },
          () => 'Show a snackbar'
        ),
        h(
          Snackbar,
          {
            ...props,
            isOpen: isOpen.value,
            onClose: (_event: Event, reason: SnackbarCloseReason) => {
              if (reason !== 'clickaway') isOpen.value = false
            },
          },
          message === undefined ? { ...slots } : { message: () => message as string, ...slots }
        ),
      ]
    }
  },
})

export const Default: Story = {
  args: { isOpen: undefined, message: 'Saved', autoHideDuration: 4000 },
  render: (args) => ({ render: () => h(Demo, args) }),
}

export const WithAnAction: Story = {
  args: { isOpen: undefined, message: 'Message archived', autoHideDuration: 6000 },
  render: (args) => ({
    render: () =>
      h(Demo, args, { action: () => h(Button, { variant: 'text', size: 'sm' }, () => 'Undo') }),
  }),
}

export const StaysUntilClosed: Story = {
  args: { isOpen: undefined, message: 'Connection lost.', autoHideDuration: undefined },
  render: (args) => ({
    render: () =>
      h(Demo, args, { action: () => h(Button, { variant: 'text', size: 'sm' }, () => 'Retry') }),
  }),
}

export const Corners: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 1 }, () =>
        snackbarVerticalValues.flatMap((vertical) =>
          snackbarHorizontalValues.map((horizontal) =>
            h(Demo, {
              key: `${vertical}-${horizontal}`,
              ...args,
              isOpen: undefined,
              autoHideDuration: 3000,
              message: `${vertical} ${horizontal}`,
              anchorOrigin: {
                vertical: vertical as 'top' | 'bottom',
                horizontal: horizontal as 'start' | 'center' | 'end',
              },
            })
          )
        )
      ),
  }),
}

export const WithAnAlert: Story = {
  args: { isOpen: undefined, autoHideDuration: 5000 },
  render: (args) => ({
    render: () =>
      h(Demo, { ...args, message: undefined }, () =>
        h(Alert, { severity: 'success' }, () => 'Your changes were saved.')
      ),
  }),
}

// A transition is a component: it is made once, not on every render.
const SlideUp = defineComponent({
  name: 'SlideUp',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () => h(Slide, { ...attrs, direction: 'up' }, slots)
  },
})

export const SlidingIn: Story = {
  args: { isOpen: undefined, message: 'Sliding in', autoHideDuration: 4000 },
  render: (args) => ({ render: () => h(Demo, { ...args, transition: SlideUp }) }),
}
