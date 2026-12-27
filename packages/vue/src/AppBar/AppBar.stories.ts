import { placeholderAvatar } from '@gild-ui/core/catalog'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref, type VNode } from 'vue'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { appBarArgTypes, appBarControls } from '@gild-ui/shared/stories/AppBar'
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
    controls: { include: appBarControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Content rendered inside the AppBar - the default slot.',
      table: { category: 'Content' },
    },
    ...appBarArgTypes,
  },
}

export default meta
type Story = StoryObj

const APP_LINKS = ['Dashboard', 'Projects', 'Team', 'Reports'] as const

// One link of the app's main menu; the first is the current page.
const appLink = (label: string, i: number) =>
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
            () => APP_LINKS.map(appLink)
          ),
          h(Avatar, { variant: 'circular', size: 'sm', bg: 'secondary', alt: 'User' }, () => 'U'),
        ]
      ),
  }),
}

// The caption on a bar of the stories below, and its padding unless it is given another.
const CAPTION_PADDING = { px: 2, py: 1.5 }
const barCaption = (text: string, padding: { px?: number; py?: number } = CAPTION_PADDING) =>
  h(Flex, { flexDirection: 'row', alignItems: 'center', ...padding }, () =>
    h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => text)
  )

// A page has one banner: each sample is a page of its own, an article, whose header is its own.
const sample = (key: string | number, bar: () => VNode) =>
  h(View, { as: 'article', key, mb: 1 }, bar)

// A sample of a bar given `props`, captioned by `caption`.
const barSample = (
  key: string | number,
  props: Record<string, unknown>,
  caption: string,
  padding?: { px?: number; py?: number }
) => sample(key, () => h(AppBar, props, () => barCaption(caption, padding)))

// The column the samples of a story stand in.
const column = (samples: () => VNode[]) => () => h(Flex, { flexDirection: 'column' }, samples)

export const Colors: Story = {
  render: () => ({
    render: column(() =>
      (['paper', 'primary', 'secondary', 'modal'] as const).map((color) =>
        barSample(color, { color }, `color="${color}"`)
      )
    ),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: column(() =>
      (['sm', 'md', 'lg'] as const).map((size) =>
        barSample(size, { size, color: 'paper' }, `size="${size}"`, {})
      )
    ),
  }),
}

const positionLabel = (pos: string) => barCaption(`position="${pos}"`)

// An absolute or fixed bar, in a box of its own so it stays in the story.
const positionedBar = (pos: 'absolute' | 'fixed') =>
  h(Flex, { as: 'article', key: pos, position: 'relative', height: '48px', mb: 1 }, () =>
    h(AppBar, { position: pos, color: 'paper' }, () => positionLabel(pos))
  )

export const Positions: Story = {
  render: () => ({
    render: column(() => [
      ...(['static', 'relative', 'sticky'] as const).map((pos) =>
        barSample(pos, { position: pos, color: 'paper' }, `position="${pos}"`)
      ),
      ...(['absolute', 'fixed'] as const).map((pos) => positionedBar(pos)),
    ]),
  }),
}

export const Elevations: Story = {
  render: () => ({
    render: column(() =>
      ([0, 4, 8, 12, 16, 24] as const).map((elevation) =>
        barSample(elevation, { elevation, color: 'paper' }, `elevation=${elevation}`)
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

// The status of the site, in the header's actions.
const status = () =>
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
  ])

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
            status(),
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
          // The app bar's own translucent surface: `backdrop` is a scrim, dark in every theme.
          color: 'appBar',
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
            () => 'blur + color="appBar"'
          ),
        ]
      ),
  }),
}

// The sun and the moon of the dark-mode Switch.
const themeIcons = {
  icon: () => SunIcon({ 'aria-hidden': 'true', width: 14, height: 14 }),
  checkedIcon: () => MoonIcon({ 'aria-hidden': 'true', width: 14, height: 14 }),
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
                themeIcons
              ),
            ]
          )
        )
    },
  }),
}
