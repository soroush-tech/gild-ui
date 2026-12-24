import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  tablePaginationActionsArgTypes,
  tablePaginationActionsControls,
} from '@gild-ui/shared/stories/Table'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
import { exampleArgs } from '#src/utils/test/renderExample'
import { TablePaginationActions } from './TablePaginationActions'
import { tablePaginationActionsCatalog } from '@gild-ui/core/catalog/entries'

const meta: Meta<typeof TablePaginationActions> = {
  title: 'Theme/Table/TablePaginationActions',
  component: TablePaginationActions,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { include: tablePaginationActionsControls },
  },
  args: {
    ...exampleArgs(tablePaginationActionsCatalog.example),
    getItemAriaLabel: (type) => `Go to ${type} page`,
    onPageChange: () => {},
  },
  argTypes: tablePaginationActionsArgTypes,
}

export default meta
type Story = StoryObj<typeof TablePaginationActions>

export const Default: Story = {}

function InteractiveActions() {
  const [page, setPage] = useState(0)
  return (
    <Flex flexDirection="column" gap={2} alignItems="center">
      <Typography variant="caption" color="secondary">
        Page {page + 1} of 10
      </Typography>
      <TablePaginationActions
        count={100}
        page={page}
        rowsPerPage={10}
        onPageChange={setPage}
        getItemAriaLabel={(type) => `Go to ${type} page`}
        shouldShowFirstButton
        shouldShowLastButton
      />
    </Flex>
  )
}

export const Interactive: Story = {
  render: () => <InteractiveActions />,
}
