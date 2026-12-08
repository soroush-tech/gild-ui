import type { Args, Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type FunctionalComponent, type VNode } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { tabsCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet, type ThemeComponents } from '..'
import {
  p,
  tabsVariant,
  tabsOrientation,
  tabsColor,
  tabsTextColor,
  tabsSize,
  tabsFullWidth,
  tabsIsCentered,
  tabsShouldSelectOnFocus,
  tabsOverflowBehavior,
  tabsOverflowLabel,
  tabsScrollButtons,
  tabsShouldShowScrollButtonsOnMobile,
  tabsHasVisibleScrollbar,
  tabsBg,
  tabsSelectedBg,
  tabsHasDivider,
  tabsAriaLabel,
  tabsAs,
} from '../testing/stories/storiesArgs'
import { tabsVariantTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Icon, type IconName } from '../Icon'
import { Menu, MenuDivider } from '../Menu'
import { MenuItem } from '../MenuItem'
import { Typography } from '../Typography'
import { Flex } from '../Flex'
import { View } from '../View'
import { ThemeProvider } from '../ThemeProvider'
import { Tab } from './Tab'
import { TabContext } from './TabContext'
import { TabList } from './TabList'
import { TabPanel } from './TabPanel'
import { TabScrollButton } from './TabScrollButton'
import type { TabScrollButtonProps } from './TabScrollButton.types'
import type { TabValue } from './Tabs.types'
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
    controls: {
      include: [
        'variant',
        'orientation',
        'color',
        'textColor',
        'size',
        'fullWidth',
        'isCentered',
        'shouldSelectOnFocus',
        'overflowBehavior',
        'overflowLabel',
        'scrollButtons',
        'shouldShowScrollButtonsOnMobile',
        'hasVisibleScrollbar',
        'hasDivider',
        'bg',
        'selectedBg',
        'aria-label',
        'as',
        'p',
      ],
    },
  },
  args: {
    ...exampleArgs(tabsCatalog.example),
    variant: 'underline',
    orientation: 'horizontal',
    color: 'primary',
    size: 'md',
    fullWidth: false,
    isCentered: false,
    shouldSelectOnFocus: false,
  },
  argTypes: {
    variant: tabsVariant,
    orientation: tabsOrientation,
    color: tabsColor,
    textColor: tabsTextColor,
    size: tabsSize,
    fullWidth: tabsFullWidth,
    isCentered: tabsIsCentered,
    shouldSelectOnFocus: tabsShouldSelectOnFocus,
    overflowBehavior: tabsOverflowBehavior,
    overflowLabel: tabsOverflowLabel,
    scrollButtons: tabsScrollButtons,
    shouldShowScrollButtonsOnMobile: tabsShouldShowScrollButtonsOnMobile,
    hasVisibleScrollbar: tabsHasVisibleScrollbar,
    bg: tabsBg,
    selectedBg: tabsSelectedBg,
    hasDivider: tabsHasDivider,
    'aria-label': tabsAriaLabel,
    as: tabsAs,
    p,
  },
}

export default meta
type Story = StoryObj

/** The tabs of a story's args: the catalog's example, or the story's own. */
const tabsOf = (args: Args) => () => args.children as VNode[]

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
          ),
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

// The divider is the same switch in every look: a line under the row, round the selected tab
// when enclosed - or none.
export const Divider: Story = {
  render: (args: Args) => ({
    render: () => {
      const { children, ...props } = args
      return h(Flex, { flexDirection: 'column', gap: 4 }, () =>
        tabsVariantTokens.flatMap((variant) =>
          [true, false].map((hasDivider) =>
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
                default: () => children as VNode[],
                startContent: searchIcon,
                endContent: addButton('Add a view'),
              }
            )
          )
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
        h(TabList, props, () => children as VNode[]),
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

// A tab's own menu, opened from its secondary action.
const themeMenu = (name: string) => () =>
  h(
    Menu,
    { align: 'end' },
    {
      trigger: () =>
        h(
          Button,
          { size: 'sm', variant: 'text', 'aria-label': `${name} theme options` },
          () => '⋮'
        ),
      default: () => [
        h(MenuItem, { value: 'rename' }, () => 'Rename...'),
        h(MenuItem, { value: 'duplicate' }, () => 'Duplicate'),
        h(MenuDivider),
        h(MenuItem, { value: 'delete' }, () => 'Delete'),
      ],
    }
  )

export const SecondaryAction: Story = {
  args: { variant: 'boxed', size: 'sm', defaultValue: 'light' },
  render: (args: Args) => ({
    render: () => {
      const { children: _children, ...props } = args
      return h(Tabs, { ...props, 'aria-label': 'Themes' }, () => [
        h(Tab, { value: 'light', label: 'Light' }, { secondaryAction: themeMenu('Light') }),
        h(Tab, { value: 'dark', label: 'Dark' }, { secondaryAction: themeMenu('Dark') }),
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

// A row whose tabs don't fit: the ones that do are drawn whole, the rest are listed behind the
// button at its end - closable there too. Drag the box's corner to give it more or less room.
const overflowRow = (args: Args, extra: Args = {}) => ({
  setup() {
    const open = ref(Array.from({ length: 20 }, (_, index) => index))
    return () => {
      const { children: _children, endContent, ...props } = { ...args, ...extra }
      const isVertical = props.orientation === 'vertical'
      return h(
        View,
        {
          ...(isVertical ? { height: '16rem', display: 'flex' } : { width: '28rem' }),
          maxWidth: '100%',
          overflow: 'hidden',
          style: isVertical ? resizable.vertical : resizable.horizontal,
        },
        () =>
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
                  })
                ),
              endContent,
            }
          )
      )
    }
  },
})

export const OverflowMenu: Story = {
  args: { defaultValue: 0, overflowBehavior: 'menu', overflowLabel: 'More tabs' },
  render: (args) => overflowRow(args),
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
// Customization - every part of the row through the theme, and a scroll button of your own.

const customTheme = {
  ...darkTheme,
  components: {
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
  } satisfies ThemeComponents,
}

// A scroll button of your own - the Tabs hands it the same props as its own, and a `click` listener.
const ArrowButton: FunctionalComponent<TabScrollButtonProps> = (props, { attrs }) =>
  h(TabScrollButton, { ...attrs, ...props } as TabScrollButtonProps, () =>
    props.direction === 'start' ? '‹' : '›'
  )

export const Customized: Story = {
  render: () => ({
    render: () =>
      h(ThemeProvider, { theme: customTheme }, () =>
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
            () =>
              Array.from({ length: 10 }, (_, index) =>
                h(Tab, { key: index, value: index, label: `Item ${index + 1}` })
              )
          )
        )
      ),
  }),
}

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
        ...['images', 'classic', 'videos'].map((value) =>
          h(TabPanel, { key: value, value, bg: 'paper', p: 3 }, () =>
            h(Typography, null, () => `The ${value} view - its tab shares this ground.`)
          )
        ),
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
