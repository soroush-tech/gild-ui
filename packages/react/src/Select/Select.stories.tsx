import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
import { MenuItem } from '../MenuItem'
import { exampleArgs } from '../utils/test/renderExample'
import { Select, type SelectProps, type SelectValue } from './Select'
import { selectCatalog } from '@gild-ui/core/catalog/entries'
import { selectArgTypes, selectControls } from '@gild-ui/shared/stories/Select'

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
  // Named as a field is: a select of its own has no label of the catalog's.
  args: { ...exampleArgs(selectCatalog.example), 'aria-label': 'Platform' },
  argTypes: selectArgTypes,
}

export default meta
type Story = StoryObj<typeof Select>

export const Default: Story = {}

export const Native: Story = {
  args: { native: true },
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

export const ErrorState: Story = {
  args: { error: true },
}

export const WithDividers: Story = {
  args: {
    placeholder: 'Pick a platform',
    children: [
      <MenuItem key="web" value="web" divider>
        Web
      </MenuItem>,
      <MenuItem key="android" value="android" divider>
        Android
      </MenuItem>,
      <MenuItem key="ios" value="ios">
        iOS
      </MenuItem>,
    ],
  },
}

function ControlledSelect(props: Readonly<Partial<SelectProps>>) {
  const [value, setValue] = useState<SelectValue>('web')
  return (
    <Flex flexDirection="column" gap={2} maxWidth={240}>
      <Typography variant="caption" color="secondary">
        Selected: {String(value)}
      </Typography>
      <Select variant="outlined" value={value} onChange={setValue} aria-label="Platform" {...props}>
        {platformItems}
      </Select>
    </Flex>
  )
}

export const Controlled: Story = {
  render: () => <ControlledSelect />,
}

function MultiSelect() {
  const [value, setValue] = useState<SelectValue>(['web', 'ios'])
  return (
    <Flex flexDirection="column" gap={2}>
      <Typography variant="caption" color="secondary">
        Selected: {Array.isArray(value) ? value.join(', ') || 'none' : value}
      </Typography>
      <Select
        multiple
        variant="outlined"
        placeholder="Pick platforms"
        value={value}
        onChange={setValue}
        aria-label="Platforms"
      >
        {platformItems}
      </Select>
    </Flex>
  )
}

export const Multiple: Story = {
  render: () => <MultiSelect />,
}
