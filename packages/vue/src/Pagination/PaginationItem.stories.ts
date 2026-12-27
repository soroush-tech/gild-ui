import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { paginationItemCatalog } from '@gild-ui/core/catalog/entries'
import {
  paginationItemArgTypes,
  paginationItemControls,
} from '@gild-ui/shared/stories/PaginationItem'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { PaginationItem } from './PaginationItem'

/** A page item of the story's args: the `page` arg is its `page` slot, as the web's `page` prop. */
const pageItem = (args: { page?: number | null } & Record<string, unknown>) => {
  const { page, ...props } = args
  return h(
    PaginationItem,
    props,
    page === undefined || page === null ? undefined : { page: () => String(page) }
  )
}

const meta: Meta = {
  title: 'Theme/Pagination/PaginationItem',
  component: storyComponent(PaginationItem),
  tags: ['autodocs'],
  render: (args) => ({ render: () => pageItem(args) }),
  parameters: {
    layout: 'centered',
    controls: { include: paginationItemControls },
  },
  args: exampleArgs(paginationItemCatalog.example),
  argTypes: {
    ...paginationItemArgTypes,
    page: {
      ...paginationItemArgTypes.page,
      description: 'The page number/content for `type="page"` - the `page` slot.',
    },
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {}

// An item drawn by an arrow is named as Pagination names it: on its own, the app names it.
export const AllTypes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { gap: 2, alignItems: 'center' }, () => [
        h(PaginationItem, { type: 'first', 'aria-label': 'Go to first page' }),
        h(PaginationItem, { type: 'previous', 'aria-label': 'Go to previous page' }),
        h(PaginationItem, null, { page: () => '1' }),
        h(PaginationItem, { isSelected: true }, { page: () => '2' }),
        h(PaginationItem, { type: 'start-ellipsis' }),
        h(PaginationItem, null, { page: () => '9' }),
        h(PaginationItem, { type: 'next', 'aria-label': 'Go to next page' }),
        h(PaginationItem, { type: 'last', 'aria-label': 'Go to last page' }),
      ]),
  }),
}
