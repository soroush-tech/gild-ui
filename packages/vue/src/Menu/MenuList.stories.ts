import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type Component, type VNodeChild } from 'vue'
import { menuListCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet } from '..'
import { m, p, width, maxHeight } from '../testing/stories/storiesArgs'
import {
  buttonColorTokens,
  menuItemRoleTokens,
  textColorTokens,
  textInputSizeTokens,
} from '../testing/stories/storiesOptions'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { MenuItem } from '../MenuItem'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import { MenuDivider } from './MenuDivider'
import { MenuList } from './MenuList'

const sheet = StyleSheet.create({ paper: { width: 260 } })

const meta: Meta = {
  title: 'Theme/Menu/MenuList',
  component: storyComponent(MenuList),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'aria-label',
        'shouldWrap',
        'shouldAutoFocus',
        'color',
        'textColor',
        'size',
        'dense',
        'p',
        'm',
        'width',
        'maxHeight',
      ],
    },
  },
  args: {
    ...exampleArgs(menuListCatalog.example),
    shouldWrap: true,
    shouldAutoFocus: false,
    color: 'primary',
    size: 'md',
  },
  argTypes: {
    'aria-label': {
      control: 'text',
      description: 'Names the menu.',
      table: { category: 'Content' },
    },
    shouldWrap: {
      control: 'boolean',
      description: 'Carry the arrow keys past the last row to the first, and back.',
      table: { category: 'Behavior', defaultValue: { summary: 'true' } },
    },
    shouldAutoFocus: {
      control: 'boolean',
      description: 'Focus the checked row, or the first enabled one, on mount.',
      table: { category: 'Focus', defaultValue: { summary: 'false' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: "Accent color for every row's focus shading - resolves to `theme.palette`.",
      table: { category: 'Visual' },
    },
    textColor: {
      control: { type: 'select' },
      options: textColorTokens,
      description: 'Base text color for every row - resolves against `theme.text`.',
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
    p,
    m,
    width,
    maxHeight,
  },
  decorators: [
    (story: () => Component) => ({
      render: () =>
        h(Paper, { elevation: 8, p: 0, borderRadius: 'sm', style: sheet.paper }, () => h(story())),
    }),
  ],
}

export default meta
type Story = StoryObj

type Args = Record<string, unknown>

// A list of the args with its own rows: they win over the args' `children` (the catalog example's).
const menuList = (args: Args, props: Args, rows: () => VNodeChild) => {
  const { children: _children, ...rest } = args
  return h(MenuList, { ...rest, ...props }, rows)
}

export const Default: Story = {
  render: renderChildren(MenuList),
}

export const IconsAndShortcuts: Story = {
  render: (args) => ({
    render: () =>
      menuList(args, { 'aria-label': 'File' }, () => [
        h(
          MenuItem,
          { shortcut: 'Control+O' },
          {
            startIcon: () => h(Icon, { name: 'folder', size: 'sm', color: 'inherit' }),
            default: () => 'Open...',
          }
        ),
        h(
          MenuItem,
          { shortcut: 'F5' },
          {
            startIcon: () => h(Icon, { name: 'refresh', size: 'sm', color: 'inherit' }),
            default: () => 'Reload',
          }
        ),
        h(MenuItem, { shortcut: 'Control+W' }, () => 'Close'),
        h(MenuDivider),
        h(MenuItem, null, {
          startIcon: () => h(Icon, { name: 'terminal', size: 'sm', color: 'inherit' }),
          default: () => 'Open terminal',
        }),
      ]),
  }),
}

export const RadioAndCheckboxRows: Story = {
  render: (args) => ({
    setup() {
      const branch = ref('main')
      const isWrapped = ref(true)
      return () =>
        menuList(
          args,
          {
            'aria-label': 'View',
            onSelect: (value: string | number) => {
              if (value === 'wrap') isWrapped.value = !isWrapped.value
              else branch.value = String(value)
            },
          },
          () => [
            ...['main', 'feat/menu', 'fix/tabs'].map((name) =>
              h(
                MenuItem,
                { key: name, value: name, role: 'menuitemradio', selected: branch.value === name },
                () => name
              )
            ),
            h(MenuDivider),
            h(
              MenuItem,
              { value: 'wrap', role: 'menuitemcheckbox', selected: isWrapped.value },
              () => 'Wrap lines'
            ),
          ]
        )
    },
  }),
}

export const TypeAhead: Story = {
  render: (args) => ({
    render: () => [
      h(
        Typography,
        { variant: 'caption', px: 2, pt: 1 },
        () => "Focus a row and type a label's first letters."
      ),
      menuList(args, { 'aria-label': 'Edit', shouldAutoFocus: true }, () =>
        ['Undo', 'Redo', 'Cut', 'Copy', 'Paste', 'Rename', 'Run'].map((label) =>
          h(MenuItem, { key: label }, () => label)
        )
      ),
    ],
  }),
}

export const LongList: Story = {
  args: { maxHeight: '200px' },
  render: (args) => ({
    render: () =>
      menuList(args, { 'aria-label': 'Remote branches', overflowY: 'auto' }, () =>
        Array.from({ length: 20 }, (_, index) =>
          h(MenuItem, { key: index, value: index }, () => `origin/feature-${index + 1}`)
        )
      ),
  }),
}

// A row's own control sits beside it, the pointer's - out of the arrow keys and hidden from
// assistive technology, as a menu owns rows alone. The keys' way to close a row is Delete.
export const RowActions: Story = {
  render: (args) => ({
    setup() {
      const files = ref(['README.md', 'Tabs.tsx', 'Menu.tsx', 'theme.ts'])
      const close = (file: string) => (files.value = files.value.filter((open) => open !== file))
      return () =>
        menuList(
          args,
          {
            'aria-label': 'Open files',
            onKeydown: (event: KeyboardEvent) => {
              const file = (event.target as HTMLElement).dataset.value
              if (event.key === 'Delete' && file) close(file)
            },
          },
          () =>
            files.value.map((file) =>
              h(
                MenuItem,
                { key: file, value: file },
                {
                  secondaryAction: () =>
                    h(
                      Button,
                      {
                        variant: 'text',
                        size: 'sm',
                        tabindex: -1,
                        title: `Close ${file}`,
                        onClick: () => close(file),
                      },
                      () => h(Icon, { name: 'close', size: 'sm', color: 'inherit' })
                    ),
                  default: () => file,
                }
              )
            )
        )
    },
  }),
}

export const RowRoles: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    render: () =>
      h(MenuList, { 'aria-label': 'Roles' }, () =>
        menuItemRoleTokens.map((role) =>
          h(MenuItem, { key: role, role, selected: true }, () => role)
        )
      ),
  }),
}
