import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { h, ref, watch } from 'vue'
import { m } from '../testing/stories/storiesArgs'
import { switchColorTokens } from '../testing/stories/storiesOptions'
import { switchArgTypes, switchControls } from '@gild-ui/shared/stories/Switch'
import { renderChildren, storyComponent } from '../testing/stories/renderExample'
import { captionRow, sizeColumn } from '../testing/stories/formStories'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Switch } from './Switch'
import { Paper } from '../Paper'
import { Checkbox } from '../Checkbox'
import { Radio } from '../Radio'
import type { SwitchColor, SwitchVariant } from '@gild-ui/shared/props/Switch'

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
const colorsControls = [
  'hasFixedThumb',
  'hasFixedTrack',
  'size',
  'variant',
  'shape',
  'disabled',
  'bg',
]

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
    shape: 'pill',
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

// The four looks: each variant, a pill or rounded.
const looks = (['outside', 'inside'] as const).flatMap((variant) =>
  (['pill', 'rounded'] as const).map((shape) => ({ variant, shape, label: `${variant} ${shape}` }))
)

// The three sizes of one look, each captioned.
const lookSizes = ({ variant, shape, label }: (typeof looks)[number]) =>
  (['sm', 'md', 'lg'] as const).map((size) =>
    sizeColumn(size, () =>
      h(Switch, {
        variant,
        shape,
        size,
        color: 'primary',
        checked: true,
        'aria-label': `${label} ${size}`,
      })
    )
  )

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        looks.map((look) => captionRow(look.label, '8rem', 4, () => lookSizes(look)))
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

// Each variant, a pill or rounded: off and on.
export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['outside', 'inside'] as const).map((variant) =>
          captionRow(variant, '5rem', 4, () =>
            (['pill', 'rounded'] as const).map((shape) =>
              captionRow(shape, '4rem', 2, () => [
                h(Switch, {
                  variant,
                  shape,
                  color: 'primary',
                  'aria-label': `${variant} ${shape} off`,
                }),
                h(Switch, {
                  variant,
                  shape,
                  color: 'primary',
                  checked: true,
                  'aria-label': `${variant} ${shape} on`,
                }),
              ])
            )
          )
        )
      ),
  }),
}

export const Marked: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        looks.map(({ variant, shape, label }) =>
          captionRow(label, '8rem', 3, () => [
            h(Switch, {
              variant,
              shape,
              marked: true,
              color: 'primary',
              'aria-label': `${label} marked off`,
            }),
            h(Switch, {
              variant,
              shape,
              marked: true,
              color: 'primary',
              checked: true,
              'aria-label': `${label} marked on`,
            }),
          ])
        )
      ),
  }),
}

// The moon when off, the sun when on.
const themeIcons = { icon: () => MoonIcon(), checkedIcon: () => SunIcon() }

// The four looks at each size, off and on, with icons in the thumb.
export const WithIcons: Story = {
  render: () => ({
    render: () =>
      h(Paper, { p: 2 }, () =>
        h(Flex, { flexDirection: 'column', gap: 3 }, () =>
          looks.map(({ variant, shape, label }) =>
            captionRow(label, '8rem', 3, () =>
              (['sm', 'md', 'lg'] as const).map((size) =>
                h(Flex, { key: size, flexDirection: 'row', alignItems: 'center', gap: 2 }, () =>
                  [false, true].map((isOn) =>
                    h(
                      Switch,
                      {
                        key: String(isOn),
                        variant,
                        shape,
                        size,
                        color: 'primary',
                        checked: isOn,
                        'aria-label': `${label} ${size} theme toggle ${isOn ? 'on' : 'off'}`,
                      },
                      themeIcons
                    )
                  )
                )
              )
            )
          )
        )
      ),
  }),
}

interface CompareArgs {
  checked: boolean
  color: SwitchColor
  disabled: boolean
}

// One Checkbox, one Radio and a Switch of each look at each size, sharing one value: a click on any
// turns them all, the Radio too, which a click cannot uncheck on its own. `checked` is where they start;
// `color` and `disabled` apply to them all.
export const ControlsCompare: StoryObj<CompareArgs> = {
  name: 'Switch vs Checkbox vs Radio',
  args: { checked: false, color: 'default', disabled: false },
  argTypes: {
    checked: { control: 'boolean' },
    color: { control: { type: 'select' }, options: switchColorTokens },
    disabled: { control: 'boolean' },
  },
  parameters: { controls: { include: ['checked', 'color', 'disabled'] } },
  render: (args) => ({
    setup() {
      const checked = ref(args.checked)
      // A new starting value starts them over.
      watch(
        () => args.checked,
        (next) => {
          checked.value = next
        }
      )
      const toggle = () => {
        checked.value = !checked.value
      }
      // Each row's controls sit on its middle line, 16px apart.
      return () =>
        h(Flex, { flexDirection: 'column', gap: 3 }, () =>
          (['sm', 'md', 'lg'] as const).map((size) => {
            const look = {
              checked: checked.value,
              size,
              color: args.color,
              disabled: args.disabled,
            }
            const switches = (variant: SwitchVariant) =>
              looks
                .filter((item) => item.variant === variant)
                .map(({ shape, label }) =>
                  h(Switch, {
                    key: label,
                    ...look,
                    variant,
                    shape,
                    // An outside switch pads its sides by 8px for its thumb: pulled back, so every
                    // control stands 16px from the next.
                    mx: variant === 'outside' ? -1 : 0,
                    'onUpdate:modelValue': toggle,
                    'aria-label': `${label} ${size}`,
                  })
                )
            // The inside switches, then the Checkbox and the Radio, then the outside switches.
            return h(
              Flex,
              { key: size, flexDirection: 'row', alignItems: 'center', gap: 2 },
              () => [
                h(
                  Typography,
                  { variant: 'caption', color: 'secondary', width: '2rem', flexShrink: 0, m: 0 },
                  () => size
                ),
                ...switches('inside'),
                h(Checkbox, {
                  ...look,
                  'onUpdate:modelValue': toggle,
                  'aria-label': `checkbox ${size}`,
                }),
                h(Radio, {
                  ...look,
                  onClick: toggle,
                  name: `compare-${size}`,
                  'aria-label': `radio ${size}`,
                }),
                ...switches('outside'),
              ]
            )
          })
        )
    },
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const controls = () => [
      ...canvas.getAllByRole('checkbox'),
      ...canvas.getAllByRole('radio'),
      ...canvas.getAllByRole('switch'),
    ]
    // A press lands on the control a person sees: the label around the hidden input.
    const press = (input: HTMLElement) => userEvent.click(input.closest('label') ?? input)
    // From unchecked, whatever `checked` the story starts at.
    const first = canvas.getByRole('checkbox', { name: 'checkbox sm' })
    if (first instanceof HTMLInputElement && first.checked) await press(first)
    await expect(controls()).toHaveLength(18)
    await press(canvas.getByRole('switch', { name: 'inside rounded md' }))
    for (const control of controls()) await expect(control).toBeChecked()
    await press(canvas.getByRole('checkbox', { name: 'checkbox lg' }))
    for (const control of controls()) await expect(control).not.toBeChecked()
    const radio = canvas.getByRole('radio', { name: 'radio sm' })
    await press(radio)
    for (const control of controls()) await expect(control).toBeChecked()
    await press(radio)
    for (const control of controls()) await expect(control).not.toBeChecked()
    // Checked, each is drawn in the story's color: the Checkbox's box in its main.
    await press(radio)
    const box = canvas.getByRole('checkbox', { name: 'checkbox md' }).closest('label')
    // The box drawn now: the checked one, which is laid out.
    const mark = [...(box?.querySelectorAll('svg') ?? [])].find(
      (svg) => svg.getBoundingClientRect().width > 0
    )
    if (!box || !mark) throw new Error('the checkbox draws no box')
    const probe = document.createElement('span')
    probe.style.color = `var(--gild-palette-${args.color}-main)`
    box.append(probe)
    await expect(getComputedStyle(mark).color).toBe(getComputedStyle(probe).color)
    probe.remove()
  },
}

// The same in a color of its own, for its test: checked, each is drawn in `error`. Kept off the sidebar.
export const ControlsCompareInError: StoryObj<CompareArgs> = {
  ...ControlsCompare,
  name: 'Switch vs Checkbox vs Radio, in error',
  args: { checked: false, color: 'error', disabled: false },
  tags: ['!dev', '!autodocs'],
}
