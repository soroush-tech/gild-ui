import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { navTreeCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet } from '..'
import { Sidebar, SidebarItem } from '../Sidebar'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { buttonColorTokens } from '../testing/stories/storiesOptions'
import { NavGroup } from './NavGroup'
import { NavLink } from './NavLink'
import { NavTree } from './NavTree'

const styles = StyleSheet.create({
  nav: { width: '18rem' },
})

// The args without the example's `children`: each story gives the tree its own groups.
const propsOf = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props
}

const meta: Meta = {
  title: 'Theme/NavTree',
  component: storyComponent(NavTree),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['color'] },
  },
  args: exampleArgs(navTreeCatalog.example),
  argTypes: {
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description:
        "Color of the current page's pill, a hovered link and the focus ring - resolves to `theme.palette`.",
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
  },
  render: (args) => ({
    render: () =>
      h('nav', { 'aria-label': 'Documentation', class: styles.nav.className }, [
        h(NavTree, propsOf(args), () => [
          h(NavGroup, null, {
            label: () => 'Get started',
            default: () => [
              h(NavLink, { href: '#installation' }, () => 'Installation'),
              h(NavLink, { href: '#usage', isCurrent: true }, () => 'Usage'),
            ],
          }),
          h(
            NavGroup,
            { isCollapsible: true, isOpen: true },
            {
              label: () => 'Components',
              default: () => [
                h(NavLink, { href: '#button' }, () => 'Button'),
                h(NavLink, { href: '#tabs' }, () => 'Tabs'),
              ],
            }
          ),
          h(NavGroup, null, {
            label: () => 'Packages',
            default: () => [
              h(
                NavLink,
                { href: '#markdown' },
                { note: () => 'v1.2.3', default: () => 'Markdown' }
              ),
              h(
                NavLink,
                { href: 'https://github.com/soroush-tech/gild-ui', isExternal: true },
                { note: () => 'v0.1.1', default: () => 'MCP server' }
              ),
            ],
          }),
        ]),
      ]),
  }),
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Secondary: Story = { args: { color: 'secondary' } }

// A group that folds is a native `details`: closed it shows its name alone.
export const Folding: Story = {
  render: (args) => ({
    render: () =>
      h('nav', { 'aria-label': 'Components', class: styles.nav.className }, [
        h(NavTree, propsOf(args), () => [
          h(
            NavGroup,
            { isCollapsible: true },
            {
              label: () => 'Layout',
              default: () => [
                h(NavLink, { href: '#view' }, () => 'View'),
                h(NavLink, { href: '#flex' }, () => 'Flex'),
              ],
            }
          ),
          h(
            NavGroup,
            { isCollapsible: true, isOpen: true },
            {
              label: () => 'Inputs',
              default: () => [
                h(NavLink, { href: '#button' }, () => 'Button'),
                h(NavLink, { href: '#text-input', isCurrent: true }, () => 'TextInput'),
              ],
            }
          ),
          h(
            NavGroup,
            { isCollapsible: true },
            {
              label: () => 'Feedback',
              default: () => h(NavLink, { href: '#alert' }, () => 'Alert'),
            }
          ),
        ]),
      ]),
  }),
}

/**
 * The tree in the panel of a navigation rail: a `Sidebar` with `layout="stacked"` and a `panel` slot -
 * rendered in place, so it is in the server-rendered page.
 */
export const InANavigationRail: Story = {
  render: (args) => ({
    render: () =>
      h(
        Sidebar,
        {
          'aria-label': 'Documentation',
          layout: 'stacked',
          bg: 'paper',
          panelProps: { 'aria-label': 'Components', bg: 'secondary', p: 2 },
        },
        {
          panel: () =>
            h(NavTree, propsOf(args), () =>
              h(NavGroup, null, {
                label: () => 'Components',
                default: () => [
                  h(NavLink, { href: '#button', isCurrent: true }, () => 'Button'),
                  h(NavLink, { href: '#tabs' }, () => 'Tabs'),
                ],
              })
            ),
          default: () => [
            h(SidebarItem, {
              icon: 'home',
              label: 'Home',
              href: '#home',
              'aria-pressed': undefined,
            }),
            h(SidebarItem, {
              icon: 'add_circle',
              label: 'Components',
              href: '#components',
              isSelected: true,
              'aria-current': 'page',
              'aria-pressed': undefined,
            }),
            h(SidebarItem, {
              icon: 'palette',
              label: 'Styles',
              href: '#styles',
              'aria-pressed': undefined,
            }),
          ],
        }
      ),
  }),
}
