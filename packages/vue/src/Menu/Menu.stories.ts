import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { defineComponent, h, ref, type VNodeChild } from 'vue'
import {
  buttonColorTokens,
  menuAlignTokens,
  spaceTokens,
  textColorTokens,
  textInputSizeTokens,
  zOrderTokens,
} from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { MenuItem } from '../MenuItem'
import { Typography } from '../Typography'
import { View } from '../View'
import { menuCatalog } from '@gild-ui/core/catalog/entries'
import { MenuDivider } from './MenuDivider'
import { Menu } from './Menu'
import type { MenuStep } from './Menu.types'

const meta: Meta = {
  title: 'Theme/Menu/Menu',
  component: storyComponent(Menu),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'align',
        'defaultOpen',
        'marginThreshold',
        'elevation',
        'borderRadius',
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
    ...exampleArgs(menuCatalog.example),
    align: 'start',
    defaultOpen: false,
    marginThreshold: 2,
    elevation: 8,
    layer: 'modal',
    color: 'primary',
    size: 'md',
  },
  argTypes: {
    align: {
      control: { type: 'select' },
      options: menuAlignTokens,
      description: 'Which edge of the trigger the list lines up with.',
      table: { category: 'Layout', defaultValue: { summary: 'start' } },
    },
    defaultOpen: {
      control: 'boolean',
      description: 'Uncontrolled initial open state.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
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
    borderRadius: {
      control: { type: 'select' },
      options: ['sq', 'sm', 'md', 'lg'],
      description: 'Corner radius of the list - resolves against `theme.radii`.',
      table: { category: 'Visual' },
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
      description: 'Names the list. Without it the trigger names it.',
      table: { category: 'Content' },
    },
  },
}

export default meta
type Story = StoryObj

type Args = Record<string, unknown>

/**
 * A menu of the args: `trigger` its trigger slot, and `rows` its rows - or, with none, the args'
 * `children` (the catalog example's rows), as a story's own children win over the args' on the web.
 */
const menu = (args: Args, trigger: () => VNodeChild, rows?: () => VNodeChild) => {
  const { children, ...props } = args
  return h(Menu, props, {
    trigger,
    ...(rows ? { default: rows } : children === undefined ? {} : { default: () => children }),
  })
}

const branchRows = () => [
  h(MenuItem, { value: 'new' }, () => 'New branch...'),
  h(
    MenuItem,
    { value: 'checkout', disabled: true, note: 'Coming later' },
    () => 'Checkout tag or revision...'
  ),
  h(MenuDivider),
  h(MenuItem, { value: 'rename' }, () => 'Rename...'),
  h(MenuItem, { value: 'delete' }, () => 'Delete'),
]

export const Default: Story = {
  render: (args) => ({
    render: () => menu(args, () => h(Button, { variant: 'outlined' }, () => 'main')),
  }),
}

export const CurrentChoice: Story = {
  render: (args) => ({
    setup() {
      const branch = ref('main')
      return () =>
        menu(
          { ...args, onSelect: (value: string | number) => (branch.value = String(value)) },
          () => h(Button, { variant: 'outlined' }, () => branch.value),
          () =>
            ['main', 'feat/menu', 'fix/tabs'].map((name) =>
              h(
                MenuItem,
                { key: name, value: name, role: 'menuitemradio', selected: branch.value === name },
                () => name
              )
            )
        )
    },
  }),
}

export const Aligned: Story = {
  render: (args) => ({
    render: () =>
      h(Flex, { justifyContent: 'space-between', width: '100%' }, () => [
        menu(
          { ...args, align: 'start' },
          () => h(Button, { variant: 'outlined' }, () => 'Start'),
          branchRows
        ),
        menu(
          { ...args, align: 'end' },
          () => h(Button, { variant: 'outlined' }, () => 'End'),
          branchRows
        ),
      ]),
  }),
}

export const IconsAndShortcuts: Story = {
  render: (args) => ({
    render: () =>
      menu(
        args,
        () => h(Button, { variant: 'text' }, () => 'File'),
        () => [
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
          h(MenuDivider),
          h(MenuItem, { shortcut: 'Control+W' }, () => 'Close'),
        ]
      ),
  }),
}

export const Empty: Story = {
  // No rows: the catalog example's children are left out, so the empty label shows.
  args: { emptyLabel: 'Coming soon', children: undefined },
  render: (args) => ({
    render: () => menu(args, () => h(Button, { variant: 'outlined' }, () => 'Remote branches')),
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Remote branches' }))
    const label = await within(document.body).findByRole('menuitem', { name: 'Coming soon' })
    await expect(label).toHaveAttribute('aria-disabled', 'true')
  },
}

const barMenus = ['File', 'Edit', 'View']

const MenuBar = defineComponent({
  name: 'MenuBar',
  inheritAttrs: false,
  setup(_, { attrs }) {
    const openIndex = ref<number | null>(null)
    const step = (index: number) => (direction: MenuStep) =>
      (openIndex.value = (index + direction + barMenus.length) % barMenus.length)
    return () =>
      h(Flex, { role: 'menubar', 'aria-label': 'Main', gap: 1 }, () =>
        barMenus.map((name, index) =>
          menu(
            {
              ...attrs,
              key: name,
              isOpen: openIndex.value === index,
              onOpen: () => (openIndex.value = index),
              onClose: () => (openIndex.value = null),
              onStep: step(index),
            },
            () => h(Button, { variant: 'text' }, () => name),
            () => [h(MenuItem, null, () => `${name} one`), h(MenuItem, null, () => `${name} two`)]
          )
        )
      )
  },
})

export const ControlledMenuBar: Story = {
  render: (args) => ({
    render: () => [
      h(
        Typography,
        { variant: 'caption', mb: 1 },
        () => 'Open a menu, then step to its neighbours with Left and Right.'
      ),
      h(MenuBar, args),
    ],
  }),
}

export const Submenus: Story = {
  render: (args) => ({
    setup() {
      const branch = ref('main')
      const local = ['main', 'feat/menu', 'fix/tabs']
      return () =>
        menu(
          {
            ...args,
            'aria-label': 'Branch',
            onSelect: (value: string | number) => {
              if (local.includes(String(value))) branch.value = String(value)
            },
          },
          () => h(Button, { variant: 'outlined' }, () => branch.value),
          () => [
            h(MenuItem, { value: 'new' }, () => 'New branch...'),
            h(
              MenuItem,
              { value: 'checkout', disabled: true, note: 'Coming later' },
              () => 'Checkout tag or revision...'
            ),
            h(MenuDivider),
            h(MenuItem, null, {
              submenu: () =>
                local.map((name) =>
                  h(
                    MenuItem,
                    {
                      key: name,
                      value: name,
                      role: 'menuitemradio',
                      selected: branch.value === name,
                    },
                    () => name
                  )
                ),
              default: () => 'Local branches',
            }),
            // A submenu slot that renders nothing is an empty one.
            h(
              MenuItem,
              { emptyLabel: 'Coming soon' },
              { submenu: () => null, default: () => 'Remote branches' }
            ),
          ]
        )
    },
  }),
}

export const NestedSubmenus: Story = {
  render: (args) => ({
    render: () =>
      menu(
        args,
        () => h(Button, { variant: 'text' }, () => 'Insert'),
        () => [
          h(MenuItem, null, {
            submenu: () => [
              h(
                MenuItem,
                { key: 'text' },
                {
                  submenu: () => [
                    h(MenuItem, { key: 'h1' }, () => 'Heading'),
                    h(MenuItem, { key: 'p' }, () => 'Paragraph'),
                  ],
                  default: () => 'Text',
                }
              ),
              h(
                MenuItem,
                { key: 'media' },
                {
                  submenu: () => [
                    h(MenuItem, { key: 'img' }, () => 'Image'),
                    h(MenuItem, { key: 'vid' }, () => 'Video'),
                  ],
                  default: () => 'Media',
                }
              ),
            ],
            default: () => 'Element',
          }),
          h(MenuItem, null, () => 'Component...'),
        ]
      ),
  }),
}

// Branches two deep, under a row named `label`.
const twoDeepRows = (label: string) => () => [
  h(MenuItem, null, () => 'New branch...'),
  h(MenuItem, null, {
    submenu: () => [
      h(MenuItem, { key: 'main' }, () => 'main'),
      h(
        MenuItem,
        { key: 'feat' },
        {
          submenu: () => [
            h(MenuItem, { key: 'menu' }, () => 'feat/menu'),
            h(MenuItem, { key: 'tabs' }, () => 'feat/tabs'),
          ],
          default: () => 'feat',
        }
      ),
    ],
    default: () => label,
  }),
  h(MenuItem, null, () => 'Rename...'),
]

const edgeRows = twoDeepRows('Local branches')

const corners = [
  { name: 'Top start', top: 0, left: 0 },
  { name: 'Top end', top: 0, right: 0 },
  { name: 'Bottom start', bottom: 0, left: 0 },
  { name: 'Bottom end', bottom: 0, right: 0 },
]

// Short labels keep every list at its 10rem least width, so the room is easy to set.
const roomForOneRows = twoDeepRows('Branches')

// Both take the whole window, so they stay out of the docs pages' demo frames.
export const RoomForOneSubmenu: Story = {
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    render: () =>
      h(
        Flex,
        {
          position: 'relative',
          height: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2,
        },
        () => [
          h(
            Typography,
            { variant: 'caption', textAlign: 'center' },
            () =>
              "Past the menu's end edge there is room for one submenu, and no more. Open Branches, then feat."
          ),
          ...[
            { name: 'Top', top: 16 },
            { name: 'Bottom', bottom: 16 },
          ].map(({ name, ...place }) =>
            h(
              View,
              { key: name, position: 'absolute', left: 'calc(100% - 20rem - 24px)', ...place },
              () =>
                menu(
                  { ...args, align: 'start' },
                  () => h(Button, { variant: 'outlined' }, () => name),
                  roomForOneRows
                )
            )
          ),
        ]
      ),
  }),
}

export const AtTheEdges: Story = {
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    render: () =>
      h(
        Flex,
        {
          position: 'relative',
          height: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2,
        },
        () => [
          h(
            Typography,
            { variant: 'caption', textAlign: 'center' },
            () =>
              'A menu in each corner of the window, with submenus two deep. At phone width a submenu with no room beside its row opens under it.'
          ),
          ...corners.map(({ name, ...place }) =>
            h(View, { key: name, position: 'absolute', p: 2, ...place }, () =>
              menu(args, () => h(Button, { variant: 'outlined' }, () => name), edgeRows)
            )
          ),
        ]
      ),
  }),
}
