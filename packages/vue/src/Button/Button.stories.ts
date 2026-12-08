import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { fn } from 'storybook/test'
import { darkTheme } from '@gild-ui/core/theme'
import { buttonCatalog } from '@gild-ui/core/catalog/entries'
import { keyframes, StyleSheet } from '..'
import { m, p } from '../testing/stories/storiesArgs'
import {
  borderRadiiTokens,
  buttonColorTokens,
  buttonLoadingPositionTokens,
  buttonShapeTokens,
  buttonSizeTokens,
  buttonVariantTokens,
} from '../testing/stories/storiesOptions'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Button } from './Button'

const meta: Meta = {
  title: 'Theme/Button',
  component: storyComponent(Button),
  tags: ['autodocs'],
  render: renderChildren(Button),
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'children',
        'variant',
        'color',
        'size',
        'shape',
        'borderRadius',
        'fullWidth',
        'disabled',
        'loading',
        'loadingPosition',
        'href',
        'm',
        'p',
      ],
    },
  },
  args: {
    ...exampleArgs(buttonCatalog.example),
    onClick: fn(),
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Button label text - the default slot.',
      table: { category: 'Content' },
    },
    variant: {
      control: { type: 'inline-radio' },
      options: buttonVariantTokens,
      description: 'Visual style - filled, stroked, or ghost.',
      table: { category: 'Visual', defaultValue: { summary: 'contained' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: 'Color palette - resolves from `theme.palette[color]`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    size: {
      control: { type: 'inline-radio' },
      options: buttonSizeTokens,
      description: 'Controls padding and font size.',
      table: { category: 'Visual', defaultValue: { summary: 'md' } },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Stretch button to full container width.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the button.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    loading: {
      control: 'boolean',
      description: 'Shows loading indicator and disables the button.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    shape: {
      control: { type: 'inline-radio' },
      options: buttonShapeTokens,
      description:
        'Corner shape - sets the default `borderRadius`. `borderRadius` prop always overrides.',
      table: { category: 'Visual', defaultValue: { summary: 'rounded' } },
    },
    borderRadius: {
      control: { type: 'inline-radio' },
      options: borderRadiiTokens,
      description:
        'Border radius token from `theme.radii`. Overrides `shape`. Only meaningful when `shape="rounded"`.',
      table: { category: 'Visual' },
    },
    loadingPosition: {
      control: { type: 'inline-radio' },
      options: buttonLoadingPositionTokens,
      description: 'Where the loading indicator appears relative to the label.',
      table: { category: 'Visual', defaultValue: { summary: 'center' } },
    },
    href: {
      control: 'text',
      description: 'URL to link to. If defined, the root renders as an `a` element.',
      table: { category: 'Content' },
    },
    m,
    p,
  },
}

export default meta
type Story = StoryObj

const span = (text: string) => () => h('span', text)

export const Default: Story = {
  args: {
    variant: 'contained',
    color: 'primary',
    size: 'md',
    children: 'Action',
  },
}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, flexWrap: 'wrap' }, () => [
        h(Button, { variant: 'contained' }, () => 'Contained'),
        h(Button, { variant: 'outlined' }, () => 'Outlined'),
        h(Button, { variant: 'text' }, () => 'Text'),
      ]),
  }),
}

export const Colors: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['primary', 'secondary', 'success', 'error', 'info', 'warning'] as const).map((color) =>
          h(
            Flex,
            { key: color, flexDirection: 'row', gap: 2, alignItems: 'center', flexWrap: 'wrap' },
            () => [
              h(
                Typography,
                { variant: 'caption', color: 'secondary', width: '6rem', flexShrink: 0, m: 0 },
                () => color
              ),
              h(Button, { variant: 'contained', color }, () => 'Contained'),
              h(Button, { variant: 'outlined', color }, () => 'Outlined'),
              h(Button, { variant: 'text', color }, () => 'Text'),
            ]
          )
        )
      ),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center', flexWrap: 'wrap' }, () => [
        h(Button, { size: 'sm' }, () => 'Small'),
        h(Button, { size: 'md' }, () => 'Medium'),
        h(Button, { size: 'lg' }, () => 'Large'),
      ]),
  }),
}

export const WithIcons: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () => [
        h(Flex, { flexDirection: 'row', gap: 2, flexWrap: 'wrap' }, () => [
          h(Button, null, { startIcon: span('▶'), default: () => 'Start Icon' }),
          h(Button, null, { endIcon: span('◀'), default: () => 'End Icon' }),
          h(Button, null, {
            startIcon: span('▶'),
            endIcon: span('◀'),
            default: () => 'Both Icons',
          }),
        ]),
        h(Flex, { flexDirection: 'row', gap: 2, flexWrap: 'wrap' }, () => [
          h(Button, { variant: 'outlined' }, { startIcon: span('+'), default: () => 'New Item' }),
          h(Button, { variant: 'text' }, { endIcon: span('→'), default: () => 'Learn More' }),
        ]),
      ]),
  }),
}

export const Loading: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['start', 'center', 'end'] as const).map((pos) =>
          h(Flex, { key: pos, flexDirection: 'row', gap: 2, alignItems: 'center' }, () => [
            h(
              Typography,
              { variant: 'caption', color: 'secondary', width: '4rem', flexShrink: 0, m: 0 },
              () => pos
            ),
            h(
              Button,
              { loading: true, loadingPosition: pos },
              { startIcon: span('▶'), default: () => 'Deploy' }
            ),
            h(Button, { loading: true, loadingPosition: pos, variant: 'outlined' }, () => 'Deploy'),
            h(Button, { loading: true, loadingPosition: pos, variant: 'text' }, () => 'Deploy'),
          ])
        )
      ),
  }),
}

export const Disabled: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, flexWrap: 'wrap' }, () => [
        h(Button, { disabled: true, variant: 'contained' }, () => 'Contained'),
        h(Button, { disabled: true, variant: 'outlined' }, () => 'Outlined'),
        h(Button, { disabled: true, variant: 'text' }, () => 'Text'),
      ]),
  }),
}

export const AsLink: Story = {
  name: 'As Link (href)',
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, flexWrap: 'wrap', alignItems: 'center' }, () => [
        h(Button, { href: '#contained' }, () => 'Contained'),
        h(
          Button,
          { href: '#outlined', variant: 'outlined' },
          { endIcon: span('→'), default: () => 'Outlined' }
        ),
        h(Button, { href: '#text', variant: 'text' }, () => 'Text'),
      ]),
  }),
}

export const FullWidth: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2, maxWidth: '480px' }, () => [
        h(Button, { fullWidth: true }, () => 'Full Width Contained'),
        h(Button, { fullWidth: true, variant: 'outlined' }, () => 'Full Width Outlined'),
      ]),
  }),
}

export const Shapes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        ...(['square', 'rounded', 'pill'] as const).map((shape) =>
          h(
            Flex,
            { key: shape, flexDirection: 'row', gap: 2, alignItems: 'center', flexWrap: 'wrap' },
            () => [
              h(
                Typography,
                { variant: 'caption', color: 'secondary', width: '5rem', flexShrink: 0, m: 0 },
                () => shape
              ),
              h(Button, { shape }, () => 'Contained'),
              h(Button, { shape, variant: 'outlined' }, () => 'Outlined'),
              h(Button, { shape, variant: 'text' }, () => 'Text'),
            ]
          )
        ),
        h(Flex, { flexDirection: 'column', gap: 2 }, () => [
          h(
            Typography,
            { variant: 'caption', color: 'secondary', m: 0 },
            () => 'rounded - borderRadius override'
          ),
          h(Flex, { flexDirection: 'row', gap: 2, flexWrap: 'wrap' }, () => [
            h(Button, { shape: 'rounded', borderRadius: 'sm' }, () => 'sm (4px)'),
            h(Button, { shape: 'rounded', borderRadius: 'md' }, () => 'md (8px)'),
            h(Button, { shape: 'rounded', borderRadius: 'lg' }, () => 'lg (16px)'),
          ]),
        ]),
      ]),
  }),
}

// --- Custom styling showcase ---

const gradientShift = keyframes({
  to: { backgroundPosition: '200% center' },
})

const RAINBOW = [
  'hsl(0 100% 50%)',
  'hsl(270 100% 50%)',
  'hsl(210 100% 50%)',
  'hsl(195 100% 50%)',
  'hsl(90 100% 50%)',
  'hsl(0 100% 50%)',
]

// Returns a plain class name (a sheet entry used on its own) - no new component needed. Button props
// handle shape/typography; only the animated gradient border needs custom CSS.
// The `&&` selector doubles specificity to beat Button's own variant styles.
function rainbowBorder({
  speed = '2s',
  innerBg = darkTheme.background.paper,
  colors = RAINBOW,
}: { speed?: string; innerBg?: string; colors?: string[] } = {}) {
  return StyleSheet.create({
    rainbow: {
      '&&': {
        textTransform: 'initial',
        border: '1px solid transparent',
        borderBottomWidth: '2.5px',
        background: [
          `linear-gradient(${innerBg}, ${innerBg}) padding-box`,
          `linear-gradient(90deg, ${colors.join(', ')}) border-box`,
        ].join(', '),
        backgroundSize: '200% auto',
        animation: `${gradientShift} ${speed} linear infinite`,
        '&:hover:not(:disabled), &:active:not(:disabled)': {
          backgroundColor: 'transparent',
        },
      },
    },
  }).rainbow.className
}

const rainbowProps = {
  variant: 'text',
  shape: 'pill',
  letterSpacing: 'normal',
  fontWeight: 'medium',
} as const

export const RainbowBorder: Story = {
  name: 'Custom - Rainbow Border',
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 4 }, () => [
        h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'center' }, () => [
          h(Button, { ...rainbowProps, class: rainbowBorder() }, () => 'Get started'),
          h(Button, { ...rainbowProps, class: rainbowBorder({ speed: '4s' }) }, () => 'Slow (4s)'),
          h(Button, { ...rainbowProps, disabled: true, class: rainbowBorder() }, () => 'Disabled'),
        ]),
        h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'center' }, () => [
          h(
            Button,
            {
              ...rainbowProps,
              class: rainbowBorder({
                colors: [
                  darkTheme.palette.primary.main,
                  darkTheme.palette.secondary.main,
                  darkTheme.palette.primary.main,
                ],
              }),
            },
            () => 'Theme colors'
          ),
          h(
            Button,
            {
              ...rainbowProps,
              class: rainbowBorder({
                colors: [
                  darkTheme.palette.error.main,
                  darkTheme.palette.warning.main,
                  darkTheme.palette.error.main,
                ],
                speed: '1s',
              }),
            },
            () => 'Fast warm'
          ),
        ]),
      ]),
  }),
}
