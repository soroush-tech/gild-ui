import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { fabCatalog, fabVariantValues } from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { buttonColorTokens, textInputSizeTokens } from '../testing/stories/storiesOptions'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { Menu } from '../Menu'
import { MenuItem } from '../MenuItem'
import { View } from '../View'
import { Fab } from './Fab'

const meta: Meta = {
  title: 'Theme/Fab',
  component: storyComponent(Fab),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['variant', 'color', 'size', 'isCollapsed', 'disabled', 'aria-label'] },
  },
  args: exampleArgs(fabCatalog.example),
  argTypes: {
    variant: {
      control: { type: 'inline-radio' },
      options: fabVariantValues,
      description: 'A circle, or a pill with a label.',
      table: { category: 'Visual', defaultValue: { summary: 'circular' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: 'Resolves to `theme.palette`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    size: {
      control: { type: 'select' },
      options: textInputSizeTokens,
      description: "Its height - and a circle's width - are those of an avatar of it.",
      table: { category: 'Layout', defaultValue: { summary: 'md' } },
    },
    isCollapsed: {
      control: 'boolean',
      description: 'Draws an extended fab as its icon alone - a circle - and back.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Off.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    'aria-label': {
      control: 'text',
      description: 'Names a fab with no text - a circular one.',
      table: { category: 'Content' },
    },
  },
}

export default meta
type Story = StoryObj

const add = () => h(Icon, { name: 'add', size: '1.25em', color: 'inherit' })

// The args as the fab's props: the stories give it their own content, in place of `children`.
const fabProps = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props
}

export const Default: Story = {
  render: (args) => ({
    render: () => h(Fab, fabProps(args), add),
  }),
}

export const Extended: Story = {
  args: { variant: 'extended', 'aria-label': undefined },
  render: (args) => ({
    render: () => h(Fab, fabProps(args), { startIcon: add, default: () => 'Create' }),
  }),
}

const collapsingDemo = (args: Record<string, unknown>) => ({
  setup() {
    const isCollapsed = ref(false)
    return () =>
      h(Flex, { flexDirection: 'column', gap: 2, alignItems: 'flex-start' }, () => [
        h(
          Fab,
          { ...fabProps(args), isCollapsed: isCollapsed.value },
          { startIcon: add, default: () => 'Create' }
        ),
        h(
          Button,
          {
            variant: 'outlined',
            onClick: () => {
              isCollapsed.value = !isCollapsed.value
            },
          },
          () => (isCollapsed.value ? 'Extend' : 'Collapse')
        ),
      ])
  },
})

// Collapsed while a page is scrolled, extended again at the top: the app decides when.
export const Collapsing: Story = {
  args: { variant: 'extended', 'aria-label': undefined },
  render: (args) => collapsingDemo(args),
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () =>
        textInputSizeTokens.map((size) =>
          h(Fab, { key: size, ...fabProps(args), size, 'aria-label': `Add, ${size}` }, add)
        )
      ),
  }),
}

export const Colors: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () =>
        buttonColorTokens.map((color) =>
          h(Fab, { key: color, ...fabProps(args), color, 'aria-label': `Add, ${color}` }, add)
        )
      ),
  }),
}

const menuItems = () => [
  h(MenuItem, { value: 'document' }, () => 'New document'),
  h(MenuItem, { value: 'folder' }, () => 'New folder'),
  h(MenuItem, { value: 'upload' }, () => 'Upload a file'),
]

const menuFrame = {
  flexDirection: 'row',
  justifyContent: 'flex-end',
  alignItems: 'flex-start',
  width: '20rem',
  minHeight: '16rem',
} as const

// A fab is the trigger of a `Menu`: it names the menu, opens it on Enter, Space and a click, and the
// list lines up with its end edge, flipping above it where the window has no room below.
export const WithAMenu: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, menuFrame, () =>
        h(
          Menu,
          { align: 'end', 'aria-label': 'Create' },
          {
            trigger: () => h(Fab, { ...fabProps(args), 'aria-label': 'Create' }, add),
            default: menuItems,
          }
        )
      ),
  }),
}

export const ExtendedWithAMenu: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, menuFrame, () =>
        h(
          Menu,
          { align: 'end' },
          {
            trigger: () =>
              h(
                Fab,
                { ...fabProps(args), 'aria-label': undefined, variant: 'extended' },
                { startIcon: add, default: () => 'Create' }
              ),
            default: menuItems,
          }
        )
      ),
  }),
}

// The label stays on one line and is cut where the container ends.
export const ExtendedLongLabel: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(View, { width: '12rem' }, () =>
        h(
          Fab,
          { ...fabProps(args), variant: 'extended' },
          {
            startIcon: () => h(Icon, { name: 'add', color: 'inherit' }),
            default: () => 'A label that is far too long for its container',
          }
        )
      ),
  }),
}

// Margin and padding are theme space keys.
export const Spacing: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(
        Fab,
        { ...fabProps(args), variant: 'extended', m: 3, px: 5 },
        { startIcon: () => h(Icon, { name: 'add', color: 'inherit' }), default: () => 'Create' }
      ),
  }),
}

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => ({
    render: () => h(Fab, fabProps(args), add),
  }),
}
