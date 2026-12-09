import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { drawerArgTypes, drawerControls } from '@gild-ui/shared/stories/Drawer'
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
    controls: { include: drawerControls },
  },
  argTypes: drawerArgTypes,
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
