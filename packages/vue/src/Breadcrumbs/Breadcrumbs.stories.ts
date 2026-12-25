import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type VNodeChild } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { breadcrumbsCatalog } from '@gild-ui/core/catalog/entries'
import type { ThemeComponents } from '..'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Icon, type IconName } from '../Icon'
import { Link } from '../Link'
import { Menu } from '../Menu'
import { MenuItem } from '../MenuItem'
import { Typography } from '../Typography'
import { View } from '../View'
import { ThemeProvider } from '../ThemeProvider'
import { breadcrumbsArgTypes, breadcrumbsControls } from '@gild-ui/shared/stories/Breadcrumbs'
import { breadcrumbsSeparatorTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, exampleChildren, storyComponent } from '../testing/stories/renderExample'
import { Breadcrumbs } from './Breadcrumbs'

// The separator control picks a character, or the chevron icon.
const chevron = () => h(Icon, { name: 'chevron_right', size: 'sm', color: 'inherit' })
const separatorMapping = {
  ...Object.fromEntries(breadcrumbsSeparatorTokens.map((token) => [token, token])),
  chevron,
}

// A trail from the args: a separator of text is the `separator` prop, the chevron - or its name,
// which a story's args hold as data - the `separator` slot. The crumbs are the default slot - the
// args' `children` unless the story gives its own.
const trail = (args: Record<string, unknown>, crumbs?: () => VNodeChild) => {
  const { children, separator: given, ...props } = args
  const separator = given === 'chevron' ? chevron : given
  return h(Breadcrumbs, typeof separator === 'string' ? { ...props, separator } : props, {
    default: crumbs ?? (() => exampleChildren(children)),
    ...(typeof separator === 'function' && { separator: separator as () => VNodeChild }),
  })
}

const meta: Meta = {
  title: 'Theme/Breadcrumbs',
  component: storyComponent(Breadcrumbs),
  tags: ['autodocs'],
  render: (args) => ({ render: () => trail(args) }),
  parameters: {
    layout: 'padded',
    controls: { include: breadcrumbsControls },
  },
  args: exampleArgs(breadcrumbsCatalog.example),
  argTypes: {
    separator: {
      control: { type: 'select' },
      options: Object.keys(separatorMapping),
      mapping: separatorMapping,
      description: 'Between two crumbs - a character, or an icon (which mirrors right to left).',
      table: { category: 'Content', defaultValue: { summary: '/' } },
    },
    ...breadcrumbsArgTypes,
  },
}

export default meta
type Story = StoryObj

const ancestor = (label: () => VNodeChild) =>
  h(Link, { href: '#', underline: 'hover', color: 'inherit' }, label)
const current = (label: () => VNodeChild) =>
  h(Typography, { color: 'primary', 'aria-current': 'page' }, label)
const text = (label: string) => () => label
const shop = ['Home', 'Catalog', 'Accessories', 'New collection']

export const Default: Story = {}

// The current page as a link too - still reachable, marked as the page you're on.
export const CurrentPageLink: Story = {
  render: (args) => ({
    render: () =>
      trail(args, () => [
        ancestor(text('Home')),
        ancestor(text('Catalog')),
        h(
          Link,
          { href: '#', underline: 'hover', color: 'primary', 'aria-current': 'page' },
          () => 'Accessories'
        ),
      ]),
  }),
}

export const CustomSeparators: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        Object.entries({ '›': '›', '-': '-', chevron }).map(([name, separator]) =>
          // Trails on one page are told apart by their names.
          trail(
            { ...args, key: name, separator, 'aria-label': `Breadcrumb, ${name} separator` },
            () => [ancestor(text('Home')), ancestor(text('Catalog')), current(text('Accessories'))]
          )
        )
      ),
  }),
}

// A span: the current page's crumb is a paragraph, which can't hold a div.
const withIcon = (name: IconName, label: string) => () =>
  h(Flex, { as: 'span', flexDirection: 'row', alignItems: 'center', gap: 0.5 }, () => [
    h(Icon, { name, size: 'sm', color: 'inherit' }),
    label,
  ])

export const WithIcons: Story = {
  render: (args) => ({
    render: () =>
      trail(args, () => [
        ancestor(withIcon('folder', 'Projects')),
        ancestor(withIcon('code', 'design-system')),
        current(withIcon('grid_view', 'Breadcrumbs')),
      ]),
  }),
}

// Past maxItems, a button stands for the crumbs between; pressing it shows them all.
export const Collapsed: Story = {
  args: { maxItems: 2 },
  render: (args) => ({
    render: () =>
      trail(args, () => [
        ...shop.map((label) =>
          h(Link, { key: label, href: '#', underline: 'hover', color: 'inherit' }, () => label)
        ),
        current(text('Belts')),
      ]),
  }),
}

const menuItem = (label: string) => h(MenuItem, { key: label }, () => label)

// Instead of showing them in the trail, the crumbs between open in a menu - its trigger named,
// so it isn't announced as a bare button.
export const CondensedWithMenu: Story = {
  render: (args) => ({
    render: () =>
      trail(args, () => [
        ancestor(text('Home')),
        h(
          Menu,
          { 'aria-label': 'Hidden crumbs' },
          {
            trigger: () =>
              h(
                Button,
                { variant: 'text', size: 'sm', 'aria-label': 'Show the hidden crumbs' },
                () => h(Icon, { name: 'more_horiz', size: 'sm', color: 'inherit' })
              ),
            default: () => ['Catalog', 'Accessories', 'New collection'].map(menuItem),
          }
        ),
        current(text('Belts')),
      ]),
  }),
}

const customized = {
  ...darkTheme,
  components: {
    Breadcrumbs: {
      defaultProps: { separator: '›', color: 'primary' },
      styleOverrides: {
        separator: ({ theme }) => ({ marginInline: theme.space[2] }),
        item: { fontWeight: 600 },
      },
    },
  } satisfies ThemeComponents,
}

// Through the theme: every trail's separator, color and spacing.
export const Customized: Story = {
  parameters: { controls: { include: [] } },
  render: (args: { 'aria-label'?: string }) => ({
    render: () =>
      h(ThemeProvider, { theme: customized }, () =>
        h(Breadcrumbs, { 'aria-label': args['aria-label'] }, () => [
          ancestor(text('Home')),
          ancestor(text('Catalog')),
          current(text('Accessories')),
        ])
      ),
  }),
}

// Right to left the trail reads the other way, and an icon separator points that way too.
export const RightToLeft: Story = {
  args: { separator: 'chevron' },
  render: (args) => ({
    render: () =>
      h(View, { dir: 'rtl' }, () =>
        trail(args, () => [
          ancestor(text('خانه')),
          ancestor(text('فروشگاه')),
          current(text('لوازم جانبی')),
        ])
      ),
  }),
}
