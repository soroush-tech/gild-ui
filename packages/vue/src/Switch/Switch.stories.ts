import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { m } from '../testing/stories/storiesArgs'
import { switchColorTokens } from '../testing/stories/storiesOptions'
import { switchArgTypes, switchControls } from '@gild-ui/shared/stories/Switch'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { captionRow, sizeColumn } from '../testing/stories/formStories'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Switch } from './Switch'
import { Paper } from '../Paper'

const SunIcon = () =>
  h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: '0.6em',
      height: '0.6em',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.5',
      'stroke-linecap': 'round',
      'aria-hidden': 'true',
    },
    [
      h('circle', { cx: '12', cy: '12', r: '4' }),
      h('path', {
        d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
      }),
    ]
  )

const MoonIcon = () =>
  h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: '0.6em',
      height: '0.6em',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    [h('path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' })]
  )

const meta: Meta = {
  title: 'Theme/Switch',
  component: storyComponent(Switch),
  tags: ['autodocs'],
  render: renderChildren(Switch),
  parameters: {
    layout: 'padded',
    controls: { include: switchControls },
  },
  argTypes: {
    ...switchArgTypes,
    children: {
      control: 'text',
      description: 'Label text rendered next to the switch - the default slot.',
      table: { category: 'Content' },
    },
    m,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: { color: 'default', size: 'md', variant: 'outside', 'aria-label': 'Toggle' },
}

// The controls of `Colors`: every colour is drawn, so it has no `color` of its own.
const colorsControls = ['hasFixedThumb', 'hasFixedTrack', 'size', 'variant', 'disabled', 'bg']

// Each colour off and on, with the story's controls.
const colorRows = (args: Record<string, unknown>) =>
  h(Flex, { flexDirection: 'column', gap: 2 }, () =>
    switchColorTokens.map((color) =>
      captionRow(color, '6rem', 3, () => [
        h(Switch, { ...args, color, 'aria-label': `${color} off` }),
        h(Switch, { ...args, color, checked: true, 'aria-label': `${color} on` }),
      ])
    )
  )

// The same rows on the page and on a paper surface, side by side.
export const Colors: Story = {
  args: {
    hasFixedThumb: false,
    hasFixedTrack: false,
    size: 'md',
    variant: 'outside',
    disabled: false,
  },
  parameters: { controls: { include: colorsControls } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', flexWrap: 'wrap', gap: 4, alignItems: 'flex-start' }, () => [
        colorRows(args),
        h(Paper, { p: 3 }, () => colorRows(args)),
      ]),
  }),
}

// The three sizes of one variant, each captioned.
const variantSizes = (variant: 'outside' | 'inside') =>
  (['sm', 'md', 'lg'] as const).map((size) =>
    sizeColumn(size, () =>
      h(Switch, {
        variant,
        size,
        color: 'primary',
        checked: true,
        'aria-label': `${variant} ${size}`,
      })
    )
  )

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outside', 'inside'] as const).map((variant) =>
          captionRow(variant, '5rem', 4, () => variantSizes(variant))
        )
      ),
  }),
}

export const Disabled: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 2 }, () =>
        (
          [
            { label: 'Disabled off', props: { disabled: true } },
            { label: 'Disabled on', props: { disabled: true, checked: true } },
          ] as const
        ).map(({ label, props }) =>
          captionRow(label, '8rem', 2, () => [
            h(Switch, { color: 'primary', ...props, 'aria-label': label }),
          ])
        )
      ),
  }),
}

// Owns the checked state in a ref and binds it with v-model.
export const Controlled: Story = {
  render: () => ({
    setup() {
      const checked = ref(false)
      return () =>
        h(Flex, { flexDirection: 'column', gap: 2 }, () => [
          h(
            Switch,
            {
              color: 'primary',
              modelValue: checked.value,
              'onUpdate:modelValue': (next: boolean) => {
                checked.value = next
              },
            },
            () => `${checked.value ? 'On' : 'Off'} - click to toggle`
          ),
          h(
            Typography,
            { variant: 'caption', color: 'secondary', m: 0 },
            () => `State: ${String(checked.value)}`
          ),
        ])
    },
  }),
}

export const WithLabel: Story = {
  args: { children: 'Enable dark mode', color: 'primary' },
}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outside', 'inside'] as const).map((variant) =>
          captionRow(variant, '5rem', 3, () => [
            h(Switch, { variant, color: 'primary', 'aria-label': `${variant} off` }),
            h(Switch, {
              variant,
              color: 'primary',
              checked: true,
              'aria-label': `${variant} on`,
            }),
          ])
        )
      ),
  }),
}

export const Marked: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outside', 'inside'] as const).map((variant) =>
          captionRow(variant, '5rem', 3, () => [
            h(Switch, {
              variant,
              marked: true,
              color: 'primary',
              'aria-label': `${variant} marked off`,
            }),
            h(Switch, {
              variant,
              marked: true,
              color: 'primary',
              checked: true,
              'aria-label': `${variant} marked on`,
            }),
          ])
        )
      ),
  }),
}

// The moon when off, the sun when on.
const themeIcons = { icon: () => MoonIcon(), checkedIcon: () => SunIcon() }

// A row per size: the outside and the inside switch, each bound to the story's state by `model`.
const themeToggleRows = (args: object, model: () => object) =>
  (['sm', 'md', 'lg'] as const).map((size) =>
    captionRow(size, '3rem', 3, () => [
      h(
        Switch,
        {
          size,
          variant: 'outside',
          color: 'primary',
          ...args,
          ...model(),
          'aria-label': `outside ${size} theme toggle`,
        },
        themeIcons
      ),
      h(
        Switch,
        {
          variant: 'inside',
          size,
          color: 'primary',
          ...args,
          ...model(),
          'aria-label': `inside ${size} theme toggle`,
        },
        themeIcons
      ),
    ])
  )

// The checked state is owned in a ref and bound with v-model to every switch.
export const WithIcons: Story = {
  render: (args) => ({
    setup() {
      const checked = ref(false)
      const model = () => ({
        modelValue: checked.value,
        'onUpdate:modelValue': (next: boolean) => {
          checked.value = next
        },
      })
      return () =>
        h(Paper, { p: 2 }, () =>
          h(Flex, { flexDirection: 'column', gap: 3 }, () => themeToggleRows(args, model))
        )
    },
  }),
}
