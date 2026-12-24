import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { paginationArgTypes, paginationControls } from '@gild-ui/shared/stories/Pagination'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
import { exampleArgs } from '../utils/test/renderExample'
import { Pagination } from './Pagination'
import { paginationCatalog } from '@gild-ui/core/catalog/entries'

const meta: Meta<typeof Pagination> = {
  title: 'Theme/Pagination/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: paginationControls },
  },
  args: exampleArgs(paginationCatalog.example),
  argTypes: paginationArgTypes,
}

export default meta
type Story = StoryObj<typeof Pagination>

export const Default: Story = {}

export const Outlined: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      <Pagination count={10} variant="outlined" />
      <Pagination count={10} variant="outlined" color="secondary" />
      <Pagination count={10} variant="outlined" disabled />
    </Flex>
  ),
}

export const Rounded: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      <Pagination count={10} shape="rounded" />
      <Pagination count={10} variant="outlined" shape="rounded" />
    </Flex>
  ),
}

export const Sizes: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Pagination key={size} count={10} size={size} />
      ))}
    </Flex>
  ),
}

export const Buttons: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      <Pagination count={10} shouldShowFirstButton shouldShowLastButton />
      <Pagination count={10} shouldHidePrevButton shouldHideNextButton />
    </Flex>
  ),
}

export const Ranges: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      <Pagination count={11} defaultPage={6} siblingCount={0} />
      <Pagination count={11} defaultPage={6} />
      <Pagination count={11} defaultPage={6} siblingCount={0} boundaryCount={2} />
      <Pagination count={11} defaultPage={6} boundaryCount={2} />
    </Flex>
  ),
}

function ControlledPagination() {
  const [page, setPage] = useState(1)
  return (
    <Flex flexDirection="column" gap={2}>
      <Typography variant="caption" color="secondary">
        Page: {page}
      </Typography>
      <Pagination count={10} page={page} onChange={setPage} />
    </Flex>
  )
}

export const Controlled: Story = {
  render: () => <ControlledPagination />,
}
