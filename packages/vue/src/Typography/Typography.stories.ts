import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import {
  typographyArgTypes,
  typographyControls,
  typographyDefaultArgs,
} from '@gild-ui/shared/stories/Typography'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { View } from '../View'
import { Typography } from './Typography'
import type { TextColorToken, TypographyVariant } from './Typography.types'

const meta: Meta = {
  title: 'Theme/Typography',
  component: storyComponent(Typography),
  tags: ['autodocs'],
  render: renderChildren(Typography),
  parameters: {
    layout: 'padded',
    controls: { include: typographyControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Text content rendered inside the element - the default slot.',
      table: { category: 'Content' },
    },
    ...typographyArgTypes,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: typographyDefaultArgs,
}

// One variant: its name, then a line in it.
const variantRow = (v: TypographyVariant) =>
  h(Flex, { key: v, flexDirection: 'row', alignItems: 'center', mb: 1 }, () => [
    h(
      Typography,
      { variant: 'caption', color: 'secondary', width: '6rem', flexShrink: 0, m: 0 },
      () => v
    ),
    h(Typography, { variant: v, m: 0 }, () => 'The quick brown fox'),
  ])

export const AllVariants: Story = {
  render: () => ({
    render: () =>
      h(Flex, null, () =>
        (
          [
            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
            'h6',
            'subtitle1',
            'subtitle2',
            'body1',
            'body2',
            'caption',
            'overline',
            'button',
          ] as const
        ).map(variantRow)
      ),
  }),
}

const ALIGN_TEXT: Record<string, string> = {
  left: 'The quick brown fox jumps over the lazy dog.',
  center: 'The quick brown fox jumps over the lazy dog.',
  right: 'The quick brown fox jumps over the lazy dog.',
  justify:
    'Justify only stretches lines that wrap - the last line stays left. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump.',
}

// One alignment: its name over a paragraph set that way.
const alignBlock = (align: 'left' | 'center' | 'right' | 'justify') =>
  h(View, { key: align, mb: 3 }, () => [
    h(Typography, { variant: 'caption', color: 'secondary', mb: 0.5, m: 0 }, () => align),
    h(Typography, { variant: 'body1', align, m: 0 }, () => ALIGN_TEXT[align]),
  ])

export const Alignment: Story = {
  render: () => ({
    render: () =>
      h(Flex, { width: '360px' }, () =>
        (['left', 'center', 'right', 'justify'] as const).map(alignBlock)
      ),
  }),
}

// One color: its name, then a line in it.
const colorRow = (c: TextColorToken) =>
  h(Flex, { key: c, flexDirection: 'row', alignItems: 'center', mb: 1 }, () => [
    h(
      Typography,
      { variant: 'caption', color: 'secondary', width: '6rem', flexShrink: 0, m: 0 },
      () => c
    ),
    // The disabled color is the text of a control that is off (WCAG 1.4.3 exempts it), and says so.
    h(
      Typography,
      { variant: 'body1', color: c, m: 0, 'aria-disabled': c === 'disabled' || undefined },
      () => 'The quick brown fox'
    ),
  ])

export const Colors: Story = {
  render: () => ({
    render: () =>
      h(Flex, { p: 3 }, () =>
        (
          [
            'inherit',
            'initial',
            'primary',
            'secondary',
            'disabled',
            'error',
            'success',
            'info',
            'warning',
          ] as const
        ).map(colorRow)
      ),
  }),
}

// One letter spacing: its name, then a line set with it.
const spacingRow = (ls: 'tighter' | 'tight' | 'normal' | 'wide' | 'wider' | 'widest') =>
  h(Flex, { key: ls, flexDirection: 'row', alignItems: 'baseline', mb: 1 }, () => [
    h(
      Typography,
      { variant: 'caption', color: 'secondary', width: '5rem', flexShrink: 0, m: 0 },
      () => ls
    ),
    h(Typography, { variant: 'body1', letterSpacing: ls, m: 0 }, () => 'The quick brown fox'),
  ])

export const LetterSpacing: Story = {
  render: () => ({
    render: () =>
      h(Flex, null, () =>
        (['tighter', 'tight', 'normal', 'wide', 'wider', 'widest'] as const).map(spacingRow)
      ),
  }),
}

// One line height: its name, then a paragraph set with it.
const lineHeightRow = (lh: 'none' | 'tight' | 'snug' | 'base' | 'relaxed' | 'loose') =>
  h(Flex, { key: lh, flexDirection: 'row', alignItems: 'flex-start', mb: 2 }, () => [
    h(
      Typography,
      {
        variant: 'caption',
        color: 'secondary',
        width: '5rem',
        flexShrink: 0,
        mt: 0,
        mb: 0,
      },
      () => lh
    ),
    h(
      Typography,
      { variant: 'body2', lineHeight: lh, m: 0, maxWidth: '320px' },
      () => 'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.'
    ),
  ])

export const LineHeights: Story = {
  render: () => ({
    render: () =>
      h(Flex, null, () =>
        (['none', 'tight', 'snug', 'base', 'relaxed', 'loose'] as const).map(lineHeightRow)
      ),
  }),
}

export const NoWrap: Story = {
  render: () => ({
    render: () =>
      h(View, { width: '240px', border: '1px dashed', borderColor: 'light', p: 1.5 }, () => [
        h(
          Typography,
          { variant: 'body1', noWrap: true, m: 0 },
          () =>
            'This very long text will be truncated with an ellipsis when it overflows its container.'
        ),
        h(
          Typography,
          { variant: 'caption', color: 'secondary', mt: 1, mb: 0 },
          () => '↑ noWrap (240px container)'
        ),
      ]),
  }),
}

export const GutterBottom: Story = {
  render: () => ({
    render: () =>
      h(View, { border: '1px dashed', borderColor: 'light', p: 1.5, maxWidth: '480px' }, () => [
        h(Typography, { variant: 'h4', gutterBottom: true }, () => 'Heading with gutterBottom'),
        h(
          Typography,
          { variant: 'body1', m: 0 },
          () =>
            'This paragraph follows directly after the heading. The gutter (0.5em) creates breathing room between them without extra margin props.'
        ),
      ]),
  }),
}

export const Composed: Story = {
  render: () => ({
    render: () =>
      h(Flex, { as: 'article', maxWidth: '480px' }, () => [
        h(Typography, { variant: 'overline', color: 'secondary', m: 0 }, () => 'Design system'),
        h(Typography, { variant: 'h2', gutterBottom: true, mt: 0 }, () => 'Typography component'),
        // The look of a subtitle, a paragraph under the heading: no heading of a lower level.
        h(
          Typography,
          { variant: 'subtitle1', as: 'p', color: 'secondary', m: 0 },
          () =>
            'A flexible text primitive with variant, alignment, truncation, and full styled-system support.'
        ),
        h(Typography, { variant: 'body2', mt: 2, mb: 0 }, () => [
          'Variants map to semantic HTML elements via ',
          h(Typography, { as: 'code', variant: 'inherit' }, () => 'variantMapping'),
          '. Pass ',
          h(Typography, { as: 'code', variant: 'inherit' }, () => 'as'),
          ' to override the element while keeping variant styles.',
        ]),
        h(
          Typography,
          { variant: 'caption', color: 'secondary', mt: 1, mb: 0 },
          () => 'Last updated: 2026'
        ),
      ]),
  }),
}
