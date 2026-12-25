import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { linkArgTypes, linkControls, linkDefaultArgs } from '@gild-ui/shared/stories/Link'
import {
  linkUnderlineTokens,
  textColorTokens,
  typographyVariantTokens,
} from '../testing/stories/storiesOptions'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Link } from './Link'

const meta: Meta = {
  title: 'Theme/Link',
  component: storyComponent(Link),
  tags: ['autodocs'],
  render: renderChildren(Link),
  parameters: {
    layout: 'padded',
    controls: { include: linkControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Link text content - the default slot.',
      table: { category: 'Content' },
    },
    ...linkArgTypes,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: linkDefaultArgs,
}

// One way to underline: its name, then a link drawn that way.
const underlineRow = (u: (typeof linkUnderlineTokens)[number]) =>
  h(Flex, { key: u, flexDirection: 'row', alignItems: 'center', mb: 2 }, () => [
    h(
      Typography,
      { variant: 'caption', color: 'secondary', width: '4rem', flexShrink: 0, m: 0 },
      () => u
    ),
    h(Link, { href: '#', underline: u }, () =>
      u === 'hover' ? 'Hover to see underline' : `underline="${u}"`
    ),
  ])

export const Underline: Story = {
  render: () => ({
    render: () => h(Flex, null, () => linkUnderlineTokens.map(underlineRow)),
  }),
}

// One color: its name, then a link of that color with the story's args.
const colorRow = (c: (typeof textColorTokens)[number], props: Record<string, unknown>) =>
  h(Flex, { key: c, flexDirection: 'row', alignItems: 'center', mb: 1 }, () => [
    h(
      Typography,
      { variant: 'caption', width: '6rem', flexShrink: 0, m: 0, color: 'secondary' },
      () => c
    ),
    // The disabled color is the text of a control that is off (WCAG 1.4.3 exempts it), and says so.
    h(
      Link,
      { href: '#', ...props, color: c, 'aria-disabled': c === 'disabled' || undefined },
      () => c
    ),
  ])

export const Colors: Story = {
  render: (props) => ({
    render: () => h(Flex, null, () => textColorTokens.map((c) => colorRow(c, props))),
  }),
}

// One variant: its name, then a link of that variant.
const variantRow = (v: (typeof typographyVariantTokens)[number]) =>
  h(Flex, { key: v, flexDirection: 'row', alignItems: 'center', mb: 1 }, () => [
    h(
      Typography,
      { variant: 'caption', color: 'secondary', width: '6rem', flexShrink: 0, m: 0 },
      () => v
    ),
    h(Link, { href: '#', variant: v, m: 0 }, () => `${v} link`),
  ])

export const Variants: Story = {
  render: () => ({
    render: () => h(Flex, null, () => typographyVariantTokens.map(variantRow)),
  }),
}

export const InlineProse: Story = {
  render: () => ({
    render: () =>
      h(Typography, { variant: 'body1', maxWidth: '480px' }, () => [
        'The design system is built on UmberStyle and ',
        h(
          Link,
          { href: 'https://github.com/soroush-tech/gild-ui/tree/main/packages/styled-system' },
          () => 'styled-system'
        ),
        '. All components resolve color, spacing, and typography from theme tokens - see the ',
        h(Link, { href: '#', underline: 'hover', color: 'secondary' }, () => 'design-system docs'),
        ' for details.',
      ]),
  }),
}
