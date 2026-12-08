import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type VNodeChild } from 'vue'
import {
  fabMenuAlignValues,
  fabMenuCatalog,
  fabMenuDirectionValues,
} from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { buttonColorTokens, textInputSizeTokens } from '../testing/stories/storiesOptions'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { View } from '../View'
import { FabMenu } from './FabMenu'
import { FabMenuItem } from './FabMenuItem'

const meta: Meta = {
  title: 'Theme/FabMenu',
  component: storyComponent(FabMenu),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['direction', 'align', 'color', 'size', 'isOpen', 'label'] },
  },
  args: { ...exampleArgs(fabMenuCatalog.example), children: undefined },
  argTypes: {
    direction: {
      control: { type: 'inline-radio' },
      options: fabMenuDirectionValues,
      description: 'Which way the actions go from the trigger.',
      table: { category: 'Layout', defaultValue: { summary: 'up' } },
    },
    align: {
      control: { type: 'inline-radio' },
      options: fabMenuAlignValues,
      description: 'The edge of the trigger the actions line up with.',
      table: { category: 'Layout', defaultValue: { summary: 'the side with more room' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: "The trigger's color, from `theme.palette`.",
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    size: {
      control: { type: 'select' },
      options: textInputSizeTokens,
      description: "The trigger's size, and the items'.",
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    isOpen: {
      control: 'boolean',
      description: 'Whether the actions are shown. Unset, it opens and closes itself.',
      table: { category: 'State' },
    },
    label: {
      control: 'text',
      description: 'Makes the trigger an extended fab with this label - the `label` slot.',
      table: { category: 'Content' },
    },
  },
}

export default meta
type Story = StoryObj

const add = () => h(Icon, { name: 'add', color: 'inherit' })
const actions = () => [
  h(FabMenuItem, null, { icon: add, default: () => 'New document' }),
  h(FabMenuItem, null, { icon: add, default: () => 'New folder' }),
  h(FabMenuItem, null, { icon: add, default: () => 'Upload a file' }),
]

/**
 * A `FabMenu` of the story's args: the `label` arg is its `label` slot, `children` is left out, and
 * `actions` is its default slot.
 */
const fabMenu = (args: Record<string, unknown>, items: () => VNodeChild) => {
  const { children: _children, label, ...props } = args
  return h(FabMenu, props, {
    default: items,
    ...(label !== undefined && { label: () => label as VNodeChild }),
  })
}

// Room above the trigger, as a corner of a page has: the actions stack upward.
const corner = (content: () => VNodeChild) =>
  h(
    Flex,
    {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'flex-end',
      width: '22rem',
      minHeight: '16rem',
    },
    content
  )

export const Default: Story = {
  render: (args) => ({
    render: () => corner(() => fabMenu(args, actions)),
  }),
}

export const Extended: Story = {
  args: { label: 'Create', 'aria-label': undefined },
  render: (args) => ({
    render: () => corner(() => fabMenu(args, actions)),
  }),
}

export const Down: Story = {
  args: { direction: 'down', align: 'start' },
  render: (args) => ({
    render: () =>
      h(
        Flex,
        { flexDirection: 'row', alignItems: 'flex-start', width: '22rem', minHeight: '16rem' },
        () => fabMenu(args, actions)
      ),
  }),
}

export const Open: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () => corner(() => fabMenu({ ...args, defaultOpen: true }, actions)),
  }),
}

export const Colors: Story = {
  args: { defaultOpen: true },
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      corner(() =>
        fabMenu(args, () => [
          h(FabMenuItem, null, { icon: add, default: () => 'Secondary' }),
          h(FabMenuItem, { color: 'success' }, { icon: add, default: () => 'Success' }),
          h(FabMenuItem, { color: 'error' }, { icon: add, default: () => 'Error' }),
          h(FabMenuItem, { disabled: true }, { icon: add, default: () => 'Off' }),
        ])
      ),
  }),
}

// One menu in each corner of the screen, each opening toward the middle of it - the way a floating
// action button sits on a page. Fixed to the window: open the story on its own to see it.
const corners = [
  { name: 'top left', place: { top: 2, left: 2 }, column: 'down', row: 'right', align: 'start' },
  { name: 'top right', place: { top: 2, right: 2 }, column: 'down', row: 'left', align: 'end' },
  {
    name: 'bottom left',
    place: { bottom: 2, left: 2 },
    column: 'up',
    row: 'right',
    align: 'start',
  },
  { name: 'bottom right', place: { bottom: 2, right: 2 }, column: 'up', row: 'left', align: 'end' },
] as const

const cornersDemo = (args: Record<string, unknown>, axis: 'column' | 'row') =>
  corners.map((place) =>
    h(View, { key: place.name, position: 'fixed', ...place.place }, () =>
      fabMenu(
        {
          ...args,
          'aria-label': `Create, ${place.name}`,
          direction: place[axis],
          align: place.align,
        },
        actions
      )
    )
  )

// Vertical: each corner opens a column, down from the top corners and up from the bottom ones.
export const Corners: Story = {
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['color', 'size'] },
    docs: { story: { inline: false, iframeHeight: 520 } },
  },
  render: (args) => ({
    render: () => cornersDemo(args, 'column'),
  }),
}

// Horizontal: each corner opens a row toward the middle of the screen.
export const CornersSideways: Story = {
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['color', 'size'] },
    docs: { story: { inline: false, iframeHeight: 520 } },
  },
  render: (args) => ({
    render: () => cornersDemo(args, 'row'),
  }),
}

// A row beside the trigger, to its start or its end.
export const Sideways: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 6, alignItems: 'center', width: '32rem' }, () => [
        h(Flex, { flexDirection: 'row', justifyContent: 'flex-end', width: '100%' }, () =>
          fabMenu({ ...args, direction: 'left', defaultOpen: true }, actions)
        ),
        h(Flex, { flexDirection: 'row', justifyContent: 'flex-start', width: '100%' }, () =>
          fabMenu({ ...args, direction: 'right', defaultOpen: true }, actions)
        ),
      ]),
  }),
}

// The open state held by the story: `isOpen`, with the `open` and `close` events.
const controlledDemo = (props: Record<string, unknown>) => ({
  setup() {
    const isOpen = ref(false)
    const chosen = ref('Nothing yet')
    return () =>
      h(Flex, { flexDirection: 'column', gap: 2, alignItems: 'flex-end', width: '22rem' }, () => [
        h('span', chosen.value),
        fabMenu(
          {
            ...props,
            isOpen: isOpen.value,
            onOpen: () => {
              isOpen.value = true
            },
            onClose: () => {
              isOpen.value = false
            },
          },
          () => [
            h(
              FabMenuItem,
              {
                onClick: () => {
                  chosen.value = 'Document'
                },
              },
              { icon: add, default: () => 'New document' }
            ),
            h(
              FabMenuItem,
              {
                onClick: () => {
                  chosen.value = 'Folder'
                },
              },
              { icon: add, default: () => 'New folder' }
            ),
          ]
        ),
      ])
  },
})

export const Controlled: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => controlledDemo(args),
}
