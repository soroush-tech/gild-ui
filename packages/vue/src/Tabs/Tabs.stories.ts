import type { Args, Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type FunctionalComponent, type Ref, type VNode } from 'vue'
import { expect, userEvent, within } from 'storybook/test'
import { tabsCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet, type ThemeComponents } from '..'
import { tabsArgs, tabsArgTypes, tabsControls } from '@gild-ui/shared/stories/Tabs'
import { tabsVariantTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, exampleChildren, storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Icon, type IconName } from '../Icon'
import type { MenuItemData } from '../Menu'
import { Typography } from '../Typography'
import { Flex } from '../Flex'
import { View } from '../View'
import { WithComponents } from '../testing/stories/storiesTheme'
import { Tab } from './Tab'
import { TabContext } from './TabContext'
import { TabList } from './TabList'
import { TabPanel } from './TabPanel'
import { TabScrollButton } from './TabScrollButton'
import type { TabScrollButtonProps } from './TabScrollButton.types'
import type { TabsVariant, TabValue } from './Tabs.types'
import { Tabs } from './Tabs'

const resizable = StyleSheet.create({
  horizontal: { resize: 'horizontal' },
  vertical: { resize: 'vertical' },
})

const meta: Meta = {
  title: 'Theme/Tabs/Tabs',
  component: storyComponent(Tabs),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabsControls },
  },
  args: { ...exampleArgs(tabsCatalog.example), ...tabsArgs },
  argTypes: tabsArgTypes,
}

export default meta
type Story = StoryObj

/** The tabs of a story's args: the catalog's example, or the story's own. */
const tabsOf = (args: Args) => () => exampleChildren(args.children) as VNode[]

// The content area of the chosen tab, by its label.
const contentArea = (label: string) =>
  // Grows from nothing, so the tabs keep their own width and the content takes what is left.
  h(
    Flex,
    {
      role: 'region',
      'aria-label': 'Content',
      flexGrow: 1,
      flexBasis: 0,
      minWidth: 0,
      gap: 1,
      p: 2,
    },
    () => [
      h(Typography, { variant: 'h6' }, () => label),
      h(
        Typography,
        { color: 'secondary' },
        () => `The content of ${label}. Choose another tab and this changes with it.`
      ),
    ]
  )

/**
 * The tabs with a content area for the chosen one - under a row, beside a column - so a story
 * shows the content change as tabs are chosen. `extra` adds to the args as they are drawn, so the
 * controls still redraw the story; the row's `startContent` and `endContent` are slots, given as
 * functions.
 */
const withContent = (args: Args, tabs: () => VNode[] = tabsOf(args), extra: Args = {}) => ({
  setup() {
    const value = ref<TabValue>(args.value ?? args.defaultValue ?? 0)
    return () => {
      const { children: _children, startContent, endContent, ...props } = { ...args, ...extra }
      const isVertical = props.orientation === 'vertical'
      // The chosen tab's label, by its value; its position when it has no value of its own.
      const chosen = tabs().find((tab, index) => (tab.props?.value ?? index) === value.value)
      const label = String(chosen?.props?.label ?? value.value)
      return h(
        Flex,
        { flexDirection: isVertical ? 'row' : 'column', gap: 2, minHeight: 0, height: '100%' },
        () => [
          h(
            Tabs,
            {
              ...props,
              value: value.value,
              defaultValue: undefined,
              onChange: (next: TabValue) => {
                value.value = next
              },
            },
            { default: tabs, startContent, endContent }
          ),
          contentArea(label),
        ]
      )
    }
  },
})

export const Default: Story = {
  render: (args) => withContent(args),
}

export const Boxed: Story = {
  args: { variant: 'boxed', size: 'sm' },
  render: (args) => withContent(args),
}

// The tabs in a rounded container, the selected one a tinted pill - a segmented row.
export const Tonal: Story = {
  args: { variant: 'tonal', size: 'sm' },
  render: (args) => withContent(args),
}

const enclosedTabs = () => [
  h(Tab, { value: 'images', label: 'Images' }),
  h(Tab, { value: 'classic', label: 'Classic' }),
  h(Tab, { value: 'videos', label: 'Videos' }),
]

// The selected tab outlined on its top and sides, open onto the line along the row's foot.
export const Enclosed: Story = {
  args: { variant: 'enclosed', defaultValue: 'classic' },
  render: (args) =>
    withContent(args, () => [
      ...enclosedTabs(),
      h(Tab, { value: 'stores', label: 'Stores' }),
      h(Tab, { value: 'settings', label: 'Settings' }),
      h(Tab, { value: 'tools', label: 'Tools' }),
    ]),
}

export const EnclosedVertical: Story = {
  args: { variant: 'enclosed', orientation: 'vertical', defaultValue: 'classic' },
  render: (args: Args) => ({
    render: () => h(View, { width: '28rem' }, () => h(withContent(args, enclosedTabs))),
  }),
}

const searchIcon = () => h(Icon, { name: 'zoom_in', size: 'sm' })
const addButton = (label: string) => () =>
  h(Button, { size: 'sm', variant: 'text', 'aria-label': label }, () => '+')

export const EnclosedWithContentBeforeAndAfter: Story = {
  args: { variant: 'enclosed', defaultValue: 'classic', 'aria-label': 'Search' },
  render: (args) =>
    withContent(args, enclosedTabs, {
      startContent: searchIcon,
      endContent: addButton('Add a view'),
    }),
}

// One row of Divider: the args' tabs in the `variant` look, with or without a divider.
const dividerRow = (props: Args, children: unknown, variant: TabsVariant, hasDivider: boolean) =>
  h(
    Tabs,
    {
      key: `${variant}-${hasDivider}`,
      ...props,
      'aria-label': `${variant}, ${hasDivider ? 'with' : 'without'} a divider`,
      variant,
      hasDivider,
    },
    {
      default: () => exampleChildren(children),
      startContent: searchIcon,
      endContent: addButton('Add a view'),
    }
  )

// The divider is the same switch in every look: a line under the row, round the selected tab
// when enclosed - or none.
export const Divider: Story = {
  render: (args: Args) => ({
    render: () => {
      const { children, ...props } = args
      return h(Flex, { flexDirection: 'column', gap: 4 }, () =>
        tabsVariantTokens.flatMap((variant) =>
          [true, false].map((hasDivider) => dividerRow(props, children, variant, hasDivider))
        )
      )
    },
  }),
}

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args: Args) => ({
    render: () => h(View, { width: '28rem' }, () => h(withContent(args))),
  }),
}

export const FullWidth: Story = {
  args: { fullWidth: true },
  render: (args) => withContent(args),
}

export const Centered: Story = {
  args: { isCentered: true },
  render: (args) => withContent(args),
}

const tabIcon = (name: IconName) => () => h(Icon, { name, size: 'sm', color: 'inherit' })

export const IconPosition: Story = {
  args: { defaultValue: 'top' },
  render: (args) =>
    withContent(
      args,
      () => [
        h(Tab, { value: 'top', label: 'Top' }, { icon: tabIcon('table') }),
        h(
          Tab,
          { value: 'start', label: 'Start', iconPosition: 'start' },
          { icon: tabIcon('folder') }
        ),
        h(Tab, { value: 'end', label: 'End', iconPosition: 'end' }, { icon: tabIcon('link') }),
        h(
          Tab,
          { value: 'bottom', label: 'Bottom', iconPosition: 'bottom' },
          { icon: tabIcon('code') }
        ),
      ],
      { 'aria-label': 'Icon by position' }
    ),
}

export const WrappedLabels: Story = {
  render: (args: Args) => ({
    render: () => {
      const { children: _children, ...props } = args
      return h(View, { width: '18rem' }, () =>
        h(Tabs, { ...props, fullWidth: true, 'aria-label': 'Wrapped' }, () => [
          h(Tab, { value: 'canvas', label: 'Canvas' }),
          h(Tab, { value: 'long', label: 'A label long enough to wrap', isWrapped: true }),
        ])
      )
    },
  }),
}

export const Disabled: Story = {
  render: (args) =>
    withContent(args, () => [
      h(Tab, { value: 'canvas', label: 'Canvas' }),
      h(Tab, { value: 'system', label: 'Design system', disabled: true }),
      h(Tab, { value: 'common', label: 'Common components' }),
    ]),
}

export const Navigation: Story = {
  args: { defaultValue: 'layers', variant: 'boxed', 'aria-label': 'Left panel' },
  render: (args: Args) => ({
    render: () => {
      const { children: _children, ...props } = args
      return h(Tabs, { ...props, as: 'nav' }, () => [
        h(Tab, { value: 'layers', label: 'Layers', href: '#layers' }),
        h(Tab, { value: 'assets', label: 'Assets', href: '#assets' }),
        h(Tab, { value: 'variables', label: 'Variables', href: '#variables' }),
      ])
    },
  }),
}

export const ContentBeforeAndAfter: Story = {
  args: { variant: 'boxed', size: 'sm', defaultValue: 'light' },
  render: (args) =>
    withContent(
      args,
      () => [h(Tab, { value: 'light', label: 'Light' }), h(Tab, { value: 'dark', label: 'Dark' })],
      {
        'aria-label': 'Themes',
        startContent: () => h(Icon, { name: 'groups', size: 'sm' }),
        endContent: addButton('Add a theme'),
      }
    ),
}

export const WithPanels: Story = {
  // A TabList is the Tabs of a TabContext - the context holds the value.
  render: (args: Args) => ({
    render: () => {
      const { value: _value, defaultValue: _defaultValue, children, ...props } = args
      return h(TabContext, { defaultValue: 'canvas' }, () => [
        h(TabList, props, () => exampleChildren(children)),
        h(TabPanel, { value: 'canvas', p: 2 }, () => h(Typography, null, () => 'The canvas.')),
        h(TabPanel, { value: 'system', p: 2 }, () =>
          h(Typography, null, () => 'The design system.')
        ),
        h(TabPanel, { value: 'common', p: 2 }, () =>
          h(Typography, null, () => 'Common components.')
        ),
      ])
    },
  }),
}

const editorTabs = (args: Args) => ({
  setup() {
    const open = ref(['Button', 'Card', 'Select'])
    const view = ref<TabValue>('canvas')
    const closeTab = (value: TabValue) => {
      open.value = open.value.filter((name) => name !== value)
      if (view.value === value) view.value = 'canvas'
    }
    return () => {
      const { children: _children, ...props } = args
      return h(
        Tabs,
        {
          ...props,
          'aria-label': 'Views',
          value: view.value,
          defaultValue: undefined,
          onChange: (next: TabValue) => {
            view.value = next
          },
          onTabClose: closeTab,
        },
        () => [
          h(Tab, { value: 'canvas', label: 'Canvas' }),
          ...open.value.map((name) =>
            h(Tab, { key: name, value: name, label: name, closeLabel: `Close ${name}` })
          ),
        ]
      )
    }
  },
})

export const Closable: Story = {
  args: { variant: 'boxed', size: 'sm' },
  render: (args) => editorTabs(args),
}

// With `shouldAnnounceClose` the close buttons stay the pointer's, and a closable tab's menu ends with a
// Close row named by its `closeLabel`: Shift+F10 on the focused tab, then Close.
export const ClosableAnnounced: Story = {
  args: { variant: 'boxed', size: 'sm', shouldAnnounceClose: true },
  render: (args) => editorTabs(args),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    page.getByRole('tab', { name: 'Card' }).focus()
    await userEvent.keyboard('{Shift>}{F10}{/Shift}')
    await expect(await page.findByRole('menuitem', { name: 'Close Card' })).toBeVisible()
  },
}

// Each tab's own menu, from its button or Shift+F10 on the focused tab, drawn by the row outside the
// tablist.
const themeActions: MenuItemData[] = [
  { value: 'rename', label: 'Rename...' },
  { value: 'duplicate', label: 'Duplicate' },
  { type: 'divider' },
  { value: 'delete', label: 'Delete' },
]

export const ContextMenu: Story = {
  args: { variant: 'boxed', size: 'sm', defaultValue: 'light' },
  render: (args: Args) => ({
    render: () => {
      const { children: _children, ...props } = args
      return h(Tabs, { ...props, 'aria-label': 'Themes' }, () => [
        h(Tab, {
          value: 'light',
          label: 'Light',
          contextMenuItems: themeActions,
          contextMenuLabel: 'Light theme actions',
        }),
        h(Tab, {
          value: 'dark',
          label: 'Dark',
          contextMenuItems: themeActions,
          contextMenuLabel: 'Dark theme actions',
        }),
      ])
    },
  }),
}

const manyTabs = () =>
  Array.from({ length: 20 }, (_, index) =>
    h(Tab, { key: index, value: index, label: `Component ${index + 1}` })
  )

export const Scrolling: Story = {
  args: { defaultValue: 0, overflowBehavior: 'scroll', scrollButtons: 'auto' },
  render: (args: Args) => ({
    render: () =>
      h(View, { width: '28rem', maxWidth: '100%' }, () =>
        h(withContent(args, manyTabs, { 'aria-label': 'Components' }))
      ),
  }),
}

export const ScrollButtonsAlways: Story = {
  args: { defaultValue: 0, overflowBehavior: 'scroll', scrollButtons: 'always' },
  render: (args: Args) => ({
    render: () =>
      h(View, { width: '28rem', maxWidth: '100%' }, () =>
        h(withContent(args, manyTabs, { 'aria-label': 'Components' }))
      ),
  }),
}

export const VisibleScrollbar: Story = {
  args: {
    defaultValue: 0,
    overflowBehavior: 'scroll',
    scrollButtons: 'never',
    hasVisibleScrollbar: true,
  },
  render: (args: Args) => ({
    render: () =>
      h(View, { width: '28rem', maxWidth: '100%' }, () =>
        h(withContent(args, manyTabs, { 'aria-label': 'Components' }))
      ),
  }),
}

// The tabs of overflowRow: the `open` ones, each closable, with their own menus as `tabMenu` gives them.
const overflowTabs = (
  open: Ref<number[]>,
  props: Args,
  endContent: unknown,
  tabMenu?: readonly MenuItemData[]
) =>
  h(
    Tabs,
    {
      ...props,
      'aria-label': 'Components',
      onTabClose: (value: TabValue) => {
        open.value = open.value.filter((index) => index !== value)
      },
    },
    {
      default: () =>
        open.value.map((index) =>
          h(Tab, {
            key: index,
            value: index,
            label: `Component ${index + 1}`,
            closeLabel: `Close Component ${index + 1}`,
            contextMenuItems: tabMenu,
            contextMenuLabel: tabMenu && `Component ${index + 1} actions`,
          })
        ),
      endContent,
    }
  )

// A row whose tabs don't fit: the ones that do are drawn whole, the rest are listed behind the
// button at its end - closable there too. Drag the box's corner to give it more or less room.
const overflowRow = (args: Args, extra: Args = {}) => ({
  setup() {
    const open = ref(Array.from({ length: 20 }, (_, index) => index))
    return () => {
      const { children: _children, endContent, tabMenu, ...props } = { ...args, ...extra }
      const isVertical = props.orientation === 'vertical'
      return h(
        View,
        {
          ...(isVertical ? { height: '16rem', display: 'flex' } : { width: '28rem' }),
          maxWidth: '100%',
          overflow: 'hidden',
          style: isVertical ? resizable.vertical : resizable.horizontal,
        },
        () => overflowTabs(open, props, endContent, tabMenu)
      )
    }
  },
})

export const OverflowMenu: Story = {
  args: { defaultValue: 0, overflowBehavior: 'menu', overflowLabel: 'More tabs' },
  render: (args) => overflowRow(args),
}

// A tab with a menu of its own keeps it in the overflow menu, as the submenu of its row: Right, Enter
// or the pointer opens it, its first row chooses the tab and the tab's actions follow.
export const OverflowMenuWithTabMenus: Story = {
  args: { defaultValue: 0, overflowBehavior: 'menu', overflowLabel: 'More tabs' },
  render: (args) => overflowRow(args, { tabMenu: themeActions }),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    await userEvent.click(await page.findByRole('button', { name: 'More tabs' }))
    const [row] = await page.findAllByRole('menuitem', { name: 'Component 20' })
    row?.focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(await page.findByRole('menu', { name: 'Component 20' })).toBeVisible()
  },
}

// Down a column: the tabs that fit its height are drawn, the rest are behind the button below.
export const OverflowMenuVertical: Story = {
  args: {
    defaultValue: 0,
    overflowBehavior: 'menu',
    overflowLabel: 'More tabs',
    orientation: 'vertical',
  },
  render: (args) => overflowRow(args),
}

// The enclosed look with content after the tabs: the button draws its stretch of the divider,
// and the content takes its room before the tabs are fitted.
export const OverflowMenuEnclosed: Story = {
  args: {
    defaultValue: 0,
    overflowBehavior: 'menu',
    overflowLabel: 'More tabs',
    variant: 'enclosed',
  },
  render: (args) => overflowRow(args, { endContent: addButton('New tab') }),
}

export const VerticalScrolling: Story = {
  args: { defaultValue: 0, overflowBehavior: 'scroll', orientation: 'vertical' },
  render: (args: Args) => ({
    render: () =>
      h(View, { width: '28rem', height: '16rem', display: 'flex' }, () =>
        h(withContent(args, manyTabs, { 'aria-label': 'Components' }))
      ),
  }),
}

// ---------------------------------------------------------------------------------------------
// Customization - every part of the row through the theme of the page, and a scroll button of your
// own.

const customComponents = {
  Tabs: {
    defaultProps: { color: 'secondary' },
    styleOverrides: {
      // A short bar centred under the selected tab, in place of the full-width indicator.
      indicator: ({ theme }) => ({
        backgroundColor: 'transparent',
        '&::after': {
          content: '""',
          display: 'block',
          width: theme.space[5],
          height: '100%',
          marginInline: 'auto',
          backgroundColor: theme.palette.secondary.main,
          borderRadius: theme.radii.sm,
        },
      }),
    },
  },
  Tab: {
    styleOverrides: {
      label: ({ theme }) => ({
        fontWeight: theme.fontWeights.normal,
        '&[aria-selected="true"]': { fontWeight: theme.fontWeights.bold },
        '&:hover': { color: theme.palette.secondary.light },
      }),
    },
  },
} satisfies ThemeComponents

// A scroll button of your own - the Tabs hands it the same props as its own, and a `click` listener.
const ArrowButton: FunctionalComponent<TabScrollButtonProps> = (props, { attrs }) =>
  h(TabScrollButton, { ...attrs, ...props } as TabScrollButtonProps, () =>
    props.direction === 'start' ? '‹' : '›'
  )

const customizedTabs = () =>
  Array.from({ length: 10 }, (_, index) =>
    h(Tab, { key: index, value: index, label: `Item ${index + 1}` })
  )

export const Customized: Story = {
  render: () => ({
    render: () =>
      h(WithComponents, { components: customComponents }, () =>
        h(View, { width: '30rem', maxWidth: '100%' }, () =>
          h(
            Tabs,
            {
              'aria-label': 'Customized',
              defaultValue: 0,
              overflowBehavior: 'scroll',
              shouldShowScrollButtonsOnMobile: true,
              slots: { scrollButton: ArrowButton },
            },
            customizedTabs
          )
        )
      ),
  }),
}

const enclosedPanel = (value: string) =>
  h(TabPanel, { key: value, value, bg: 'paper', p: 3 }, () =>
    h(Typography, null, () => `The ${value} view - its tab shares this ground.`)
  )

// No divider, no border: the strip is one ground, the selected tab another - its panel's.
export const EnclosedWithoutDivider: Story = {
  render: () => ({
    render: () =>
      h(TabContext, { defaultValue: 'classic' }, () => [
        h(
          TabList,
          {
            'aria-label': 'Views',
            variant: 'enclosed',
            hasDivider: false,
            bg: 'default',
            selectedBg: 'paper',
          },
          enclosedTabs
        ),
        ...['images', 'classic', 'videos'].map((value) => enclosedPanel(value)),
      ]),
  }),
}

// The reference structure: the TabContext holds the value, the TabList shows it.
const controlledTabContext = {
  setup() {
    const value = ref<TabValue>('1')
    return () =>
      h(TabContext, { value: value.value }, () => [
        h(
          TabList,
          {
            'aria-label': 'Item tabs',
            onChange: (next: TabValue) => {
              value.value = next
            },
          },
          () => [
            h(Tab, { label: 'Item One', value: '1' }),
            h(Tab, { label: 'Item Two', value: '2' }),
            h(Tab, { label: 'Item Three', value: '3' }),
          ]
        ),
        h(TabPanel, { value: '1', p: 2, shouldKeepMounted: true }, () =>
          h(Typography, null, () => 'Item One')
        ),
        h(TabPanel, { value: '2', p: 2, shouldKeepMounted: true }, () =>
          h(Typography, null, () => 'Item Two')
        ),
        h(TabPanel, { value: '3', p: 2, shouldKeepMounted: true }, () =>
          h(Typography, null, () => 'Item Three')
        ),
      ])
  },
}

export const ReferenceStructure: Story = {
  render: () => controlledTabContext,
}
