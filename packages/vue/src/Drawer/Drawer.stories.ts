import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { anchorTokens } from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Drawer } from './Drawer'
import { DrawerToggle } from './DrawerToggle'

const meta: Meta = {
  title: 'Theme/Drawer',
  component: storyComponent(Drawer),
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: {
      include: [
        'anchor',
        'elevation',
        'hasBackdrop',
        'transitionDuration',
        'shouldLockScroll',
        'shouldAutoFocus',
        'shouldTrapFocus',
        'shouldRestoreFocus',
      ],
    },
  },
  argTypes: {
    shouldLockScroll: {
      control: 'boolean',
      description: 'With JavaScript: lock body scroll while open.',
      table: { category: 'Behavior', defaultValue: { summary: 'true' } },
    },
    shouldAutoFocus: {
      control: 'boolean',
      description: 'With JavaScript: move focus into the drawer when it opens.',
      table: { category: 'Focus', defaultValue: { summary: 'true' } },
    },
    shouldTrapFocus: {
      control: 'boolean',
      description: 'With JavaScript: keep Tab cycling within the open drawer.',
      table: { category: 'Focus', defaultValue: { summary: 'true' } },
    },
    shouldRestoreFocus: {
      control: 'boolean',
      description: 'With JavaScript: return focus to where it was when it closes.',
      table: { category: 'Focus', defaultValue: { summary: 'true' } },
    },
    anchor: {
      control: { type: 'inline-radio' },
      options: anchorTokens,
      description: 'Edge the drawer slides in from.',
      table: { category: 'Layout', defaultValue: { summary: 'left' } },
    },
    elevation: {
      control: { type: 'range', min: 0, max: 24, step: 1 },
      description: 'Shadow depth of the panel (0-24), forwarded to Paper.',
      table: { category: 'Visual', defaultValue: { summary: '16' } },
    },
    hasBackdrop: {
      control: 'boolean',
      description: 'Render the dimmed backdrop behind the panel.',
      table: { category: 'Visual', defaultValue: { summary: 'true' } },
    },
    transitionDuration: {
      control: { type: 'number' },
      description: 'Slide duration in milliseconds.',
      table: { category: 'Visual', defaultValue: { summary: '225' } },
    },
  },
}

export default meta
type Story = StoryObj

const drawerBody = (args: Record<string, unknown>, onClose?: () => void) => {
  const isHorizontal = args.anchor === 'top' || args.anchor === 'bottom'
  return h(
    Flex,
    { flexDirection: 'column', gap: 3, p: 4, width: isHorizontal ? '100%' : '260px' },
    () => [
      h(Typography, { variant: 'h6', m: 0 }, () => 'Drawer'),
      h(
        Typography,
        { variant: 'body2', color: 'secondary', m: 0 },
        () => `Slides in from the "${args.anchor}" edge. Press Escape or click outside to close.`
      ),
      onClose
        ? h(Button, { onClick: onClose }, () => 'Close')
        : h(
            DrawerToggle,
            { drawer: (args.id as string | undefined) ?? 'drawer', action: 'hide' },
            () => 'Close'
          ),
    ]
  )
}

/** A `DrawerToggle` opens it and closes it - no state, and it works with JavaScript disabled. */
export const Default: Story = {
  args: {
    id: 'drawer',
    anchor: 'left',
    elevation: 16,
    hasBackdrop: true,
    transitionDuration: 225,
  },
  render: (args) => ({
    render: () => [
      h(DrawerToggle, { drawer: 'drawer' }, () => 'Open drawer'),
      h(Drawer, { ...args, id: 'drawer' }, () => drawerBody(args)),
    ],
  }),
}

/** With JavaScript, `isOpen` and the `close` emit (or `v-model:isOpen`) control it from state. */
export const Controlled: Story = {
  args: { anchor: 'right', elevation: 16, hasBackdrop: true, transitionDuration: 225 },
  render: (args) => ({
    setup() {
      const isOpen = ref(false)
      return () => [
        h(Button, { onClick: () => (isOpen.value = true) }, () => 'Open drawer'),
        h(
          Drawer,
          {
            ...args,
            id: 'controlled-drawer',
            isOpen: isOpen.value,
            'onUpdate:isOpen': (value: boolean) => (isOpen.value = value),
          },
          () => drawerBody(args, () => (isOpen.value = false))
        ),
      ]
    },
  }),
}
