import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { m, p } from '../testing/stories/storiesArgs'
import {
  linkUnderlineTokens,
  linkTargetTokens,
  linkRelTokens,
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
    controls: {
      include: ['children', 'href', 'underline', 'variant', 'color', 'target', 'rel', 'm', 'p'],
    },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Link text content - the default slot.',
      table: { category: 'Content' },
    },
    href: {
      control: 'text',
      description: 'URL the link points to.',
      table: { category: 'Content' },
    },
    target: {
      control: { type: 'select' },
      options: linkTargetTokens,
      description:
        'Specifies where to open the linked URL. Setting `"_blank"` auto-injects `rel="noopener noreferrer"` unless `rel` is already provided.',
      table: { category: 'Content', defaultValue: { summary: '_self' } },
    },
    rel: {
      control: { type: 'select' },
      options: linkRelTokens,
      description:
        'Relationship between the document and the linked resource. Only values valid for `<a>` are listed; space-separate multiple values manually.',
      table: { category: 'Content' },
    },
    underline: {
      control: { type: 'inline-radio' },
      options: linkUnderlineTokens,
      description:
        'Controls `text-decoration`. `"hover"` shows the underline only on pointer hover.',
      table: { category: 'Visual', defaultValue: { summary: 'always' } },
    },
    color: {
      control: { type: 'select' },
      options: textColorTokens,
      description: 'Semantic text color - resolves from `theme.text`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    variant: {
      control: { type: 'select' },
      options: typographyVariantTokens,
      description: 'Typographic scale. Inherits surrounding text size by default (`"inherit"`).',
      table: { category: 'Typography', defaultValue: { summary: 'inherit' } },
    },
    m,
    p,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: {
    href: '#',
    children: 'Visit the design system docs',
  },
}

export const Underline: Story = {
  render: () => ({
    render: () =>
      h(Flex, null, () =>
        linkUnderlineTokens.map((u) =>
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
        )
      ),
  }),
}

export const Colors: Story = {
  render: (props) => ({
    render: () =>
      h(Flex, null, () =>
        textColorTokens.map((c) =>
          h(Flex, { key: c, flexDirection: 'row', alignItems: 'center', mb: 1 }, () => [
            h(
              Typography,
              { variant: 'caption', width: '6rem', flexShrink: 0, m: 0, color: 'secondary' },
              () => c
            ),
            h(Link, { href: '#', ...props, color: c }, () => c),
          ])
        )
      ),
  }),
}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, null, () =>
        typographyVariantTokens.map((v) =>
          h(Flex, { key: v, flexDirection: 'row', alignItems: 'center', mb: 1 }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '6rem', flexShrink: 0, m: 0 },
              () => v
            ),
            h(Link, { href: '#', variant: v, m: 0 }, () => `${v} link`),
          ])
        )
      ),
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
