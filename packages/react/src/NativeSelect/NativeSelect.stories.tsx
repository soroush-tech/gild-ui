import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
import { exampleArgs } from '../utils/test/renderExample'
import { NativeSelect, type NativeSelectProps } from './NativeSelect'
import { nativeSelectCatalog } from '@gild-ui/core/catalog/entries'
import { nativeSelectArgTypes, nativeSelectControls } from '@gild-ui/shared/stories/NativeSelect'

const platformOptions = [
  { label: 'Web', value: 'web' },
  { label: 'Android', value: 'android' },
  { label: 'iOS', value: 'ios' },
]

const rowsOptions = [
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: '50', value: 50 },
  { label: '100', value: 100 },
]

const meta: Meta<typeof NativeSelect> = {
  title: 'Theme/NativeSelect',
  component: NativeSelect,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: nativeSelectControls },
  },
  // Named as a field is: a select of its own has no label of the catalog's.
  args: { ...exampleArgs(nativeSelectCatalog.example), 'aria-label': 'Platform' },
  argTypes: nativeSelectArgTypes,
}

export default meta
type Story = StoryObj<typeof NativeSelect>

export const Default: Story = {}

export const Variants: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      {(['outlined', 'default', 'underline', 'text'] as const).map((variant) => (
        <NativeSelect
          key={variant}
          variant={variant}
          options={platformOptions}
          placeholder={variant}
          aria-label={variant}
        />
      ))}
    </Flex>
  ),
}

export const Sizes: Story = {
  render: () => (
    <Flex gap={3} alignItems="center">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <NativeSelect
          key={size}
          size={size}
          variant="outlined"
          options={platformOptions}
          placeholder={size}
          aria-label={size}
        />
      ))}
    </Flex>
  ),
}

export const ErrorState: Story = {
  args: { error: true },
}

function ControlledNativeSelect(props: Readonly<Partial<NativeSelectProps>>) {
  const [rowsPerPage, setRowsPerPage] = useState<string | number>(25)
  return (
    <Flex flexDirection="column" gap={2}>
      <Typography variant="caption" color="secondary">
        Rows per page: {rowsPerPage}
      </Typography>
      <NativeSelect
        variant="outlined"
        options={rowsOptions}
        value={rowsPerPage}
        onChange={setRowsPerPage}
        aria-label="Rows per page"
        {...props}
      />
    </Flex>
  )
}

export const Controlled: Story = {
  render: () => <ControlledNativeSelect />,
}
