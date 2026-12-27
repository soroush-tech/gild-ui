import { useState, type ChangeEvent } from 'react'
import type { Meta, StoryObj, Decorator } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { m } from '../utils/test/storiesArgs'
import { switchColorTokens } from '../utils/test/storiesOptions'
import { switchArgTypes, switchControls } from '@gild-ui/shared/stories/Switch'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
import { Switch } from './Switch'
import type { SwitchColor, SwitchVariant } from '@gild-ui/shared/props/Switch'
import { Paper } from '../Paper'
import { Checkbox } from '../Checkbox'
import { Radio } from '../Radio'

const SunIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="0.6em"
    height="0.6em"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
)

const MoonIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="0.6em"
    height="0.6em"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
)

const meta: Meta<typeof Switch> = {
  title: 'Theme/Switch',
  component: Switch,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: switchControls },
  },
  argTypes: {
    ...switchArgTypes,
    children: {
      control: 'text',
      description: 'Label text rendered next to the switch.',
      table: { category: 'Content' },
    },
    m,
  },
}

export default meta
type Story = StoryObj<typeof Switch>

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
const ColorRows = (args: Story['args']) => (
  <Flex flexDirection="column" gap={2}>
    {switchColorTokens.map((color) => (
      <Flex key={color} flexDirection="row" alignItems="center" gap={3}>
        <Typography variant="caption" color="secondary" width="6rem" flexShrink={0} m={0}>
          {color}
        </Typography>
        <Switch {...args} color={color} aria-label={`${color} off`} />
        <Switch {...args} color={color} checked onChange={() => {}} aria-label={`${color} on`} />
      </Flex>
    ))}
  </Flex>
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
  render: (args) => (
    <Flex flexDirection="row" flexWrap="wrap" gap={4} alignItems="flex-start">
      <ColorRows {...args} />
      <Paper p={3}>
        <ColorRows {...args} />
      </Paper>
    </Flex>
  ),
}

// The four looks: each variant, a pill or rounded.
const looks = (['outside', 'inside'] as const).flatMap((variant) =>
  (['pill', 'rounded'] as const).map((shape) => ({ variant, shape, label: `${variant} ${shape}` }))
)

export const Sizes: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      {looks.map(({ variant, shape, label }) => (
        <Flex key={label} flexDirection="row" gap={4} alignItems="center">
          <Typography variant="caption" color="secondary" width="8rem" flexShrink={0} m={0}>
            {label}
          </Typography>
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <Flex key={size} flexDirection="column" alignItems="center" gap={1}>
              <Switch
                variant={variant}
                shape={shape}
                size={size}
                color="primary"
                checked
                onChange={() => {}}
                aria-label={`${label} ${size}`}
              />
              <Typography variant="caption" color="secondary" m={0}>
                {size}
              </Typography>
            </Flex>
          ))}
        </Flex>
      ))}
    </Flex>
  ),
}

export const Disabled: Story = {
  render: () => (
    <Flex flexDirection="column" gap={2}>
      {(
        [
          { label: 'Disabled off', props: { disabled: true } },
          { label: 'Disabled on', props: { disabled: true, checked: true, onChange: () => {} } },
        ] as const
      ).map(({ label, props }) => (
        <Flex key={label} flexDirection="row" alignItems="center" gap={2}>
          <Typography variant="caption" color="secondary" width="8rem" flexShrink={0} m={0}>
            {label}
          </Typography>
          <Switch color="primary" {...props} aria-label={label} />
        </Flex>
      ))}
    </Flex>
  ),
}

interface ControlledArgs {
  checked: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
}

// Owns the checked state in a decorator and injects checked + onChange via args.
const WithSwitchState: Decorator = (Story, ctx) => {
  const [checked, setChecked] = useState(false)
  return (
    <Story
      args={{
        ...ctx.args,
        checked,
        onChange: (e: ChangeEvent<HTMLInputElement>) => setChecked(e.target.checked),
      }}
    />
  )
}

export const Controlled: StoryObj<ControlledArgs> = {
  decorators: [WithSwitchState],
  render: ({ checked, onChange }) => (
    <Flex flexDirection="column" gap={2}>
      <Switch color="primary" checked={checked} onChange={onChange}>
        {checked ? 'On' : 'Off'} - click to toggle
      </Switch>
      <Typography variant="caption" color="secondary" m={0}>
        State: {String(checked)}
      </Typography>
    </Flex>
  ),
}

export const WithLabel: Story = {
  args: { children: 'Enable dark mode', color: 'primary' },
}

// Each variant, a pill or rounded: off and on.
export const Variants: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      {(['outside', 'inside'] as const).map((variant) => (
        <Flex key={variant} flexDirection="row" alignItems="center" gap={4}>
          <Typography variant="caption" color="secondary" width="5rem" flexShrink={0} m={0}>
            {variant}
          </Typography>
          {(['pill', 'rounded'] as const).map((shape) => (
            <Flex key={shape} flexDirection="row" alignItems="center" gap={2}>
              <Typography variant="caption" color="secondary" width="4rem" flexShrink={0} m={0}>
                {shape}
              </Typography>
              <Switch
                variant={variant}
                shape={shape}
                color="primary"
                aria-label={`${variant} ${shape} off`}
              />
              <Switch
                variant={variant}
                shape={shape}
                color="primary"
                checked
                onChange={() => {}}
                aria-label={`${variant} ${shape} on`}
              />
            </Flex>
          ))}
        </Flex>
      ))}
    </Flex>
  ),
}

export const Marked: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      {looks.map(({ variant, shape, label }) => (
        <Flex key={label} flexDirection="row" alignItems="center" gap={3}>
          <Typography variant="caption" color="secondary" width="8rem" flexShrink={0} m={0}>
            {label}
          </Typography>
          <Switch
            variant={variant}
            shape={shape}
            marked
            color="primary"
            aria-label={`${label} marked off`}
          />
          <Switch
            variant={variant}
            shape={shape}
            marked
            color="primary"
            checked
            onChange={() => {}}
            aria-label={`${label} marked on`}
          />
        </Flex>
      ))}
    </Flex>
  ),
}

// The four looks at each size, off and on, with icons in the thumb.
export const WithIcons: Story = {
  render: () => (
    <Paper p={2}>
      <Flex flexDirection="column" gap={3}>
        {looks.map(({ variant, shape, label }) => (
          <Flex key={label} flexDirection="row" alignItems="center" gap={3}>
            <Typography variant="caption" color="secondary" width="8rem" flexShrink={0} m={0}>
              {label}
            </Typography>
            {(['sm', 'md', 'lg'] as const).map((size) => (
              <Flex key={size} flexDirection="row" alignItems="center" gap={2}>
                {[false, true].map((isOn) => (
                  <Switch
                    key={String(isOn)}
                    variant={variant}
                    shape={shape}
                    size={size}
                    color="primary"
                    checked={isOn}
                    onChange={() => {}}
                    icon={<MoonIcon />}
                    checkedIcon={<SunIcon />}
                    aria-label={`${label} ${size} theme toggle ${isOn ? 'on' : 'off'}`}
                  />
                ))}
              </Flex>
            ))}
          </Flex>
        ))}
      </Flex>
    </Paper>
  ),
}

interface CompareArgs {
  checked: boolean
  color: SwitchColor
  disabled: boolean
}

// One value for every control of every row: a click on any of them turns them all, the Radio too,
// which a click cannot uncheck on its own. Each row's controls sit on its middle line, 16px apart.
const ComparedControls = ({ checked: initial, color, disabled }: CompareArgs) => {
  const [checked, setChecked] = useState(initial)
  const toggle = () => setChecked((isOn) => !isOn)
  return (
    <Flex flexDirection="column" gap={3}>
      {(['sm', 'md', 'lg'] as const).map((size) => {
        const look = { checked, size, color, disabled }
        const switches = (variant: SwitchVariant) =>
          looks
            .filter((item) => item.variant === variant)
            .map(({ shape, label }) => (
              <Switch
                key={label}
                {...look}
                variant={variant}
                shape={shape}
                // An outside switch pads its sides by 8px for its thumb: pulled back, so every control
                // stands 16px from the next.
                mx={variant === 'outside' ? -1 : 0}
                onChange={toggle}
                aria-label={`${label} ${size}`}
              />
            ))
        // The inside switches, then the Checkbox and the Radio, then the outside switches.
        return (
          <Flex key={size} flexDirection="row" alignItems="center" gap={2}>
            <Typography variant="caption" color="secondary" width="2rem" flexShrink={0} m={0}>
              {size}
            </Typography>
            {switches('inside')}
            <Checkbox {...look} onChange={toggle} aria-label={`checkbox ${size}`} />
            <Radio
              {...look}
              onChange={() => {}}
              inputProps={{ onClick: toggle }}
              name={`compare-${size}`}
              aria-label={`radio ${size}`}
            />
            {switches('outside')}
          </Flex>
        )
      })}
    </Flex>
  )
}

// One Checkbox, one Radio and a Switch of each look at each size, sharing one value: a click on any
// turns them all. `checked` is where they start; `color` and `disabled` apply to them all.
export const ControlsCompare: StoryObj<CompareArgs> = {
  name: 'Switch vs Checkbox vs Radio',
  args: { checked: false, color: 'default', disabled: false },
  argTypes: {
    checked: { control: 'boolean' },
    color: { control: { type: 'select' }, options: switchColorTokens },
    disabled: { control: 'boolean' },
  },
  parameters: { controls: { include: ['checked', 'color', 'disabled'] } },
  // A new starting value starts them over.
  render: (args) => <ComparedControls key={String(args.checked)} {...args} />,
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
