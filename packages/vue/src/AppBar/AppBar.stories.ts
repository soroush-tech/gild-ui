import { placeholderAvatar } from '@gild-ui/core/catalog'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { border, m, p, position } from '../testing/stories/storiesArgs'
import { appBarSizeTokens, backgroundTokens } from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
import { ThemeProvider } from '../ThemeProvider'
import { Avatar } from '../Avatar'
import { Icon } from '../Icon'
import { Flex } from '../Flex'
import { Link } from '../Link'
import { Typography } from '../Typography'
import { Switch } from '../Switch'
import { View } from '../View'
import { AppBar } from './AppBar'

const statusStyles = StyleSheet.create({
  label: { fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase' },
  value: { fontFamily: 'monospace', fontSize: '12px' },
})

// Story-local copies of the app's sun/moon assets - the package has no svg loader.
const SunIcon = (props: Record<string, unknown>) =>
  h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: '0.6em',
      height: '0.6em',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2.5,
      'stroke-linecap': 'round',
      'aria-hidden': 'true',
      xmlns: 'http://www.w3.org/2000/svg',
      ...props,
    },
    [
      h('circle', { cx: 12, cy: 12, r: 4 }),
      h('path', {
        d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
      }),
    ]
  )
const MoonIcon = (props: Record<string, unknown>) =>
  h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: '0.6em',
      height: '0.6em',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2.5,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      xmlns: 'http://www.w3.org/2000/svg',
      ...props,
    },
    [h('path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' })]
  )
// A neutral person: the catalog's placeholder, shown with no file to serve.
const Logo = placeholderAvatar

const meta: Meta = {
  title: 'Theme/AppBar',
  component: storyComponent(AppBar),
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: {
      include: ['children', 'color', 'size', 'elevation', 'position', 'blur', 'border', 'm', 'p'],
    },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Content rendered inside the AppBar - the default slot.',
      table: { category: 'Content' },
    },
    color: {
      control: { type: 'select' },
      options: backgroundTokens,
      description: 'Background color - resolves from theme.background.',
      table: { category: 'Visual' },
    },
    size: {
      control: { type: 'select' },
      options: appBarSizeTokens,
      description: 'Padding preset - resolves from theme.sizes. Default: "md".',
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    elevation: {
      control: { type: 'number', min: 0, max: 24 },
      description: 'Box-shadow elevation - resolves from theme.shadows[n]. Omit for no shadow.',
      table: { category: 'Visual' },
    },
    position,
    blur: {
      control: 'boolean',
      description:
        'Applies `backdrop-filter: blur(theme.blur)` + `-webkit-` prefix. Use with `color="backdrop"` for a frosted-glass effect.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    border,
    m,
    p,
  },
}

export default meta
type Story = StoryObj

const APP_LINKS = ['Dashboard', 'Projects', 'Team', 'Reports'] as const

// An app's header as an app has one: its mark and name, the main menu, and the signed-in user.
export const Default: Story = {
  args: {
    color: 'paper',
  },
  parameters: {
    controls: { exclude: ['children'] },
  },
  render: (args) => ({
    render: () =>
      h(
        AppBar,
        {
          ...args,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 3,
          minHeight: 64,
        },
        () => [
          h(Flex, { flexDirection: 'row', alignItems: 'center', gap: 1 }, () => [
            h(Icon, { name: 'stacks', color: 'primary', size: '1.75rem' }),
            h(Typography, { variant: 'h6', m: 0 }, () => 'Product'),
          ]),
          h(
            Flex,
            { as: 'nav', 'aria-label': 'Main', flexDirection: 'row', alignItems: 'center', gap: 3 },
            () =>
              APP_LINKS.map((label, i) =>
                h(
                  Link,
                  {
                    key: label,
                    href: '#',
                    underline: 'hover',
                    color: i === 0 ? 'primary' : 'initial',
                    'aria-current': i === 0 ? 'page' : undefined,
                  },
                  () => label
                )
              )
          ),
          h(Avatar, { variant: 'circular', size: 'sm', bg: 'secondary', alt: 'User' }, () => 'U'),
        ]
      ),
  }),
}

export const Colors: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column' }, () =>
        (['paper', 'primary', 'secondary', 'modal'] as const).map((color) =>
          h(AppBar, { key: color, color, mb: 1 }, () =>
            h(Flex, { flexDirection: 'row', alignItems: 'center', px: 2, py: 1.5 }, () =>
              h(
                Typography,
                { variant: 'caption', color: 'secondary', m: 0 },
                () => `color="${color}"`
              )
            )
          )
        )
      ),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column' }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(AppBar, { key: size, size, color: 'paper', mb: 1 }, () =>
            h(Flex, { flexDirection: 'row', alignItems: 'center' }, () =>
              h(
                Typography,
                { variant: 'caption', color: 'secondary', m: 0 },
                () => `size="${size}"`
              )
            )
          )
        )
      ),
  }),
}

const positionLabel = (pos: string) =>
  h(Flex, { flexDirection: 'row', alignItems: 'center', px: 2, py: 1.5 }, () =>
    h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => `position="${pos}"`)
  )

export const Positions: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column' }, () => [
        ...(['static', 'relative', 'sticky'] as const).map((pos) =>
          h(AppBar, { key: pos, position: pos, color: 'paper', mb: 1 }, () => positionLabel(pos))
        ),
        ...(['absolute', 'fixed'] as const).map((pos) =>
          h(Flex, { key: pos, position: 'relative', height: '48px', mb: 1 }, () =>
            h(AppBar, { position: pos, color: 'paper' }, () => positionLabel(pos))
          )
        ),
      ]),
  }),
}

export const Elevations: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column' }, () =>
        ([0, 4, 8, 12, 16, 24] as const).map((elevation) =>
          h(AppBar, { key: elevation, elevation, color: 'paper', mb: 1 }, () =>
            h(Flex, { flexDirection: 'row', alignItems: 'center', px: 2, py: 1.5 }, () =>
              h(
                Typography,
                { variant: 'caption', color: 'secondary', m: 0 },
                () => `elevation=${elevation}`
              )
            )
          )
        )
      ),
  }),
}

const NAV_LINKS = ['Home', 'Experience', 'Stack', 'Architecture', 'Contact'] as const

// The logo and the name of the site's headers.
const brand = () =>
  h(Flex, { flexDirection: 'row', alignItems: 'center', gap: 2 }, () => [
    h(Avatar, { variant: 'square', size: 'sm', src: Logo, alt: 'Masoud Soroush' }, () =>
      h(Typography, { variant: 'caption', color: 'primary', m: 0 }, () => 'M')
    ),
    h(
      Typography,
      { variant: 'h6', color: 'secondary', m: 0, fontFamily: 'monospace' },
      () => 'Masoud Soroush'
    ),
  ])

// The site's menu.
const nav = () =>
  h(Flex, { flexDirection: 'row', alignItems: 'center', gap: 3 }, () =>
    NAV_LINKS.map((label, i) =>
      h(
        Link,
        {
          key: label,
          underline: 'hover',
          color: i === 0 ? 'secondary' : 'initial',
          m: 0,
          fontFamily: 'monospace',
        },
        () => label
      )
    )
  )

export const SiteHeader: Story = {
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
  },
  render: () => ({
    render: () =>
      h(
        AppBar,
        {
          color: 'primary',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 3,
          elevation: 4,
          minHeight: 64,
        },
        () => [
          // Logo
          brand(),
          // Nav
          nav(),
          // Actions
          h(Flex, { flexDirection: 'row', alignItems: 'center', gap: 1 }, () => [
            h(View, { height: '32px', mx: 2, width: '2px', bg: 'grid' }),
            h(Flex, { flexDirection: 'column', alignItems: 'flex-end' }, () => [
              h(
                Typography,
                { variant: 'caption', color: 'secondary', m: 0, style: statusStyles.label },
                () => 'Status'
              ),
              h(
                Typography,
                { variant: 'caption', color: 'primary', m: 0, style: statusStyles.value },
                () => 'OPTIMIZED'
              ),
            ]),
          ]),
        ]
      ),
  }),
}

export const Frosted: Story = {
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
  },
  render: () => ({
    render: () =>
      h(
        AppBar,
        {
          color: 'backdrop',
          blur: true,
          borderBottom: '1px solid rgba(0,0,0,0.1)',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 3,
          elevation: 0,
          minHeight: 64,
        },
        () => [
          h(Typography, { variant: 'h6', color: 'secondary', m: 0 }, () => 'Frosted Glass Header'),
          h(
            Typography,
            { variant: 'caption', color: 'secondary', m: 0 },
            () => 'blur + color="backdrop"'
          ),
        ]
      ),
  }),
}

// Owns the theme-mode state and a ThemeProvider around the header, so the toggle Switch can stay
// inside the AppBar content.
export const DarkMode: Story = {
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
  },
  render: () => ({
    setup() {
      const isDark = ref(false)
      const onToggle = () => (isDark.value = !isDark.value)
      return () =>
        h(ThemeProvider, { theme: isDark.value ? darkTheme : lightTheme }, () =>
          h(
            AppBar,
            {
              color: 'secondary',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 3,
              elevation: 4,
              minHeight: 64,
            },
            () => [
              brand(),
              nav(),
              h(
                Switch,
                {
                  checked: isDark.value,
                  color: 'default',
                  onChange: onToggle,
                  'aria-label': 'Toggle dark mode',
                },
                {
                  icon: () => SunIcon({ 'aria-hidden': 'true', width: 14, height: 14 }),
                  checkedIcon: () => MoonIcon({ 'aria-hidden': 'true', width: 14, height: 14 }),
                }
              ),
            ]
          )
        )
    },
  }),
}
