import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type VNodeChild } from 'vue'
import { contextMenuCatalog } from '@gild-ui/core/catalog/entries'
import {
  buttonColorTokens,
  spaceTokens,
  textColorTokens,
  textInputSizeTokens,
  zOrderTokens,
} from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import type { MenuItemData } from './MenuItems.types'
import { ContextMenu } from './ContextMenu'

const meta: Meta = {
  title: 'Theme/Menu/ContextMenu',
  component: storyComponent(ContextMenu),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'marginThreshold',
        'elevation',
        'layer',
        'emptyLabel',
        'color',
        'textColor',
        'size',
        'dense',
        'aria-label',
      ],
    },
  },
  args: {
    ...exampleArgs(contextMenuCatalog.example),
    marginThreshold: 2,
    elevation: 8,
    layer: 'modal',
    color: 'primary',
    size: 'md',
  },
  argTypes: {
    marginThreshold: {
      control: { type: 'select' },
      options: spaceTokens,
      description: "The least room between the list and the window's edge - a `theme.space` key.",
      table: { category: 'Layout', defaultValue: { summary: '2' } },
    },
    elevation: {
      control: { type: 'range', min: 0, max: 24, step: 1 },
      description: 'Shadow depth of the surface - resolves against `theme.shadows`.',
      table: { category: 'Visual', defaultValue: { summary: '8' } },
    },
    layer: {
      control: { type: 'select' },
      options: zOrderTokens,
      description: 'Stacking layer from `theme.zOrder`.',
      table: { category: 'Behavior', defaultValue: { summary: 'modal' } },
    },
    emptyLabel: {
      control: 'text',
      description: 'Shown as one disabled row when the menu has no rows.',
      table: { category: 'Content' },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: 'Accent color for every row - resolves to `theme.palette`.',
      table: { category: 'Visual' },
    },
    textColor: {
      control: { type: 'select' },
      options: textColorTokens,
      description: "Every row's text color - resolves against `theme.text`.",
      table: { category: 'Visual' },
    },
    size: {
      control: { type: 'select' },
      options: textInputSizeTokens,
      description: 'Density for every row - resolves against `theme.sizes`.',
      table: { category: 'Layout' },
    },
    dense: {
      control: 'boolean',
      description: 'Compact vertical padding for every row.',
      table: { category: 'Layout' },
    },
    'aria-label': {
      control: 'text',
      description: 'Names the list.',
      table: { category: 'Content' },
    },
  },
}

export default meta
type Story = StoryObj

type Args = Record<string, unknown>

const canvas = () =>
  h(
    Flex,
    {
      tabindex: 0,
      alignItems: 'center',
      justifyContent: 'center',
      height: '12rem',
      borderWidth: 'thin',
      borderStyle: 'dashed',
      borderColor: 'light',
      borderRadius: 'sm',
    },
    () =>
      h(Typography, { variant: 'body2' }, () => 'Right-click here, or focus and press Shift+F10')
  )

// A context menu of the args: their `children` (the catalog example's rows) are its default slot.
const contextMenu = (args: Args, slots: Record<string, () => VNodeChild> = {}) => {
  const { children, ...props } = args
  return h(ContextMenu, props, {
    ...(children === undefined ? {} : { default: () => children }),
    ...slots,
  })
}

export const Default: Story = {
  render: (args) => ({
    render: () => contextMenu(args, { target: canvas }),
  }),
}

const items: MenuItemData[] = [
  { value: 'rename', label: 'Rename...', shortcut: 'F2' },
  { value: 'duplicate', label: 'Duplicate', shortcut: 'Control+D' },
  { type: 'divider' },
  {
    label: 'Move to',
    submenu: [
      { value: 'page-1', label: 'Page 1' },
      { value: 'page-2', label: 'Page 2' },
    ],
  },
  { label: 'Share', submenu: [], emptyLabel: 'Coming soon' },
]

// No target: the app opens it at a point, from a hit test, a shortcut or a button.
export const OpenedFromCode: Story = {
  render: (args) => ({
    setup() {
      const isOpen = ref(false)
      return () =>
        h(Flex, { gap: 1, alignItems: 'center' }, () => [
          h('button', { type: 'button', onClick: () => (isOpen.value = true) }, 'Open at 240, 160'),
          contextMenu({
            ...args,
            isOpen: isOpen.value,
            anchorPosition: { top: 160, left: 240 },
            onClose: () => (isOpen.value = false),
            onSelect: () => (isOpen.value = false),
            'aria-label': 'Canvas',
            items: [
              { value: 'paste', label: 'Paste' },
              { value: 'select-all', label: 'Select all' },
            ],
          }),
        ])
    },
  }),
}

export const RowsFromData: Story = {
  render: (args) => ({
    setup() {
      const last = ref('nothing yet')
      return () => [
        h(Typography, { variant: 'caption', mb: 1 }, () => `Chosen: ${last.value}`),
        contextMenu(
          { ...args, items, onSelect: (value: string | number) => (last.value = String(value)) },
          { target: canvas }
        ),
      ]
    },
  }),
}
