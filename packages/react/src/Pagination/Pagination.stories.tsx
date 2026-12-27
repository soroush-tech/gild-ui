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

// Several on one page are told apart by their names, as each `nav` is a landmark.
export const Outlined: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      <Pagination count={10} variant="outlined" aria-label="Outlined" />
      <Pagination
        count={10}
        variant="outlined"
        color="secondary"
        aria-label="Outlined, secondary"
      />
      <Pagination count={10} variant="outlined" disabled aria-label="Outlined, disabled" />
    </Flex>
  ),
}

export const Rounded: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      <Pagination count={10} shape="rounded" aria-label="Rounded" />
      <Pagination count={10} variant="outlined" shape="rounded" aria-label="Rounded, outlined" />
    </Flex>
  ),
}

export const Sizes: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Pagination key={size} count={10} size={size} aria-label={`Size ${size}`} />
      ))}
    </Flex>
  ),
}

export const Buttons: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      <Pagination
        count={10}
        shouldShowFirstButton
        shouldShowLastButton
        aria-label="With first and last"
      />
      <Pagination
        count={10}
        shouldHidePrevButton
        shouldHideNextButton
        aria-label="Without previous and next"
      />
    </Flex>
  ),
}

export const Ranges: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3}>
      <Pagination count={11} defaultPage={6} siblingCount={0} aria-label="No siblings" />
      <Pagination count={11} defaultPage={6} aria-label="One sibling" />
      <Pagination
        count={11}
        defaultPage={6}
        siblingCount={0}
        boundaryCount={2}
        aria-label="No siblings, two at each end"
      />
      <Pagination
        count={11}
        defaultPage={6}
        boundaryCount={2}
        aria-label="One sibling, two at each end"
      />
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
