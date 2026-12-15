import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { expect, within } from 'storybook/test'
import { darkTheme, lightTheme, type ThemeDefaults } from '@gild-ui/core/theme'
import { storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import { ThemeProvider } from './ThemeProvider'

// `@gild-ui/react` has no stories of its provider: every story there is drawn under the one the
// preview's decorator gives. Here the provider shows what it does beside that: a provider inside
// another one, and the `defaults` a subtree's components fall back to.
const themes = { light: lightTheme, dark: darkTheme }

interface Args {
  theme: keyof typeof themes
  defaults?: ThemeDefaults
}

const meta: Meta<Args> = {
  title: 'Theme/ThemeProvider',
  component: storyComponent(ThemeProvider),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The theme of a subtree: `theme`, `defaults` and the content as the default slot. The outermost provider renders no element and declares its theme on `:root`; a provider inside another one renders a wrapper (`as`, `class`) that holds its theme.',
      },
    },
    controls: { include: ['theme', 'defaults'] },
  },
  argTypes: {
    theme: {
      control: { type: 'inline-radio' },
      options: Object.keys(themes),
      description: 'The theme of the subtree: `lightTheme` or `darkTheme`.',
      table: { category: 'Theme', defaultValue: { summary: 'darkTheme' } },
    },
    defaults: {
      control: 'object',
      description:
        "The defaults of the subtree's components - `size`, `color`, `borderRadius`, ... of `ThemeDefaults`.",
      table: { category: 'Theme' },
    },
  },
}

export default meta
type Story = StoryObj<Args>

const sample = () =>
  h(Paper, { p: 3 }, () =>
    h(Flex, { gap: 2, alignItems: 'flex-start' }, () => [
      h(Typography, { variant: 'h6', m: 0 }, () => 'A themed subtree'),
      h(
        Typography,
        { variant: 'body2', color: 'secondary', m: 0 },
        () => 'Its colours and its components come from the inner provider.'
      ),
      h(Flex, { flexDirection: 'row', gap: 2 }, () => [
        h(Button, null, () => 'Contained'),
        h(Button, { variant: 'outlined' }, () => 'Outlined'),
      ]),
    ])
  )

// A provider inside the preview's: its wrapper holds the light theme, whatever the toolbar's is.
export const Nested: Story = {
  args: { theme: 'light' },
  render: (args) => ({
    render: () => h(ThemeProvider, { theme: themes[args.theme], 'data-testid': 'nested' }, sample),
  }),
  play: async ({ canvasElement }) => {
    const wrapper = await within(canvasElement).findByTestId('nested')
    await expect(wrapper).toContainElement(within(canvasElement).getByText('A themed subtree'))
  },
}

// The subtree's components take their size, color and corners from `defaults`.
export const Defaults: Story = {
  args: { theme: 'dark', defaults: { size: 'lg', color: 'secondary', borderRadius: 'lg' } },
  render: (args) => ({
    render: () => h(ThemeProvider, { theme: themes[args.theme], defaults: args.defaults }, sample),
  }),
}
