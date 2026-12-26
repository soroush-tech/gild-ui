import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { selectArgTypes, selectControls } from '@gild-ui/shared/stories/Select'
import { Flex } from '../Flex'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { MenuItem } from '../MenuItem'
import { Select } from './Select'
import type { SelectValue } from '@gild-ui/react-core/Select/Select.types'

const platformItems = [
  <MenuItem key="web" value="web">
    Web
  </MenuItem>,
  <MenuItem key="android" value="android">
    Android
  </MenuItem>,
  <MenuItem key="ios" value="ios">
    iOS
  </MenuItem>,
  <MenuItem key="desktop" value="desktop" disabled>
    Desktop (soon)
  </MenuItem>,
]

const meta: Meta<typeof Select> = {
  title: 'Theme/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: selectControls },
  },
  args: { placeholder: 'Pick a platform', 'aria-label': 'Platform', children: platformItems },
  argTypes: selectArgTypes,
}

export default meta
type Story = StoryObj<typeof Select>

export const Default: Story = {}

// The browser's own select on the web; this list on a phone.
export const Native: Story = {
  args: { native: true },
}

// The list stays open: a press toggles an option.
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ['web', 'ios'] },
}

export const Variants: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      {(['outlined', 'default', 'underline', 'text'] as const).map((variant) => (
        <Select key={variant} variant={variant} placeholder={variant} aria-label={variant}>
          {platformItems}
        </Select>
      ))}
    </Flex>
  ),
}

export const Sizes: Story = {
  render: () => (
    <Flex gap={3} alignItems="center">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Select key={size} size={size} variant="outlined" placeholder={size} aria-label={size}>
          {platformItems}
        </Select>
      ))}
    </Flex>
  ),
}

// Named by its label and described by its helper text, in the field's state.
export const InFormControl: Story = {
  render: () => (
    <FormControl error>
      <FormLabel>Platform</FormLabel>
      <Select variant="outlined" placeholder="Pick a platform">
        {platformItems}
      </Select>
      <FormHelperText>Pick the one you ship first.</FormHelperText>
    </FormControl>
  ),
}

function ControlledSelect() {
  const [value, setValue] = useState<SelectValue>('android')
  return (
    <Select value={value} onChange={setValue} aria-label="Platform" variant="outlined">
      {platformItems}
    </Select>
  )
}

export const Controlled: Story = {
  render: () => <ControlledSelect />,
}
