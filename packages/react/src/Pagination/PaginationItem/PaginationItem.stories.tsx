import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  paginationItemArgTypes,
  paginationItemControls,
} from '@gild-ui/shared/stories/PaginationItem'
import { Flex } from '@gild-ui/react-core/Flex'
import { exampleArgs } from '#src/utils/test/renderExample'
import { PaginationItem } from './PaginationItem'
import { paginationItemCatalog } from '@gild-ui/core/catalog/entries'

const meta: Meta<typeof PaginationItem> = {
  title: 'Theme/Pagination/PaginationItem',
  component: PaginationItem,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { include: paginationItemControls },
  },
  args: exampleArgs(paginationItemCatalog.example),
  argTypes: paginationItemArgTypes,
}

export default meta
type Story = StoryObj<typeof PaginationItem>

export const Default: Story = {}

// An item drawn by an arrow is named as Pagination names it: on its own, the app names it.
export const AllTypes: Story = {
  render: () => (
    <Flex gap={2} alignItems="center">
      <PaginationItem type="first" aria-label="Go to first page" />
      <PaginationItem type="previous" aria-label="Go to previous page" />
      <PaginationItem page={1} />
      <PaginationItem page={2} isSelected />
      <PaginationItem type="start-ellipsis" />
      <PaginationItem page={9} />
      <PaginationItem type="next" aria-label="Go to next page" />
      <PaginationItem type="last" aria-label="Go to last page" />
    </Flex>
  ),
}
