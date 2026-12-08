import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { paginationItemCatalog } from '@gild-ui/core/catalog/entries'
import {
  paginationColor,
  paginationVariant,
  paginationShape,
  paginationSize,
} from '../testing/stories/storiesArgs'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { PaginationItem } from './PaginationItem'

/** A page item of the story's args: the `page` arg is its `page` slot, as the web's `page` prop. */
const pageItem = (args: Record<string, unknown>) => {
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
    controls: {
      include: [
        'type',
        'page',
        'isSelected',
        'color',
        'variant',
        'shape',
        'size',
        'disabled',
        'as',
      ],
    },
  },
  args: exampleArgs(paginationItemCatalog.example),
  argTypes: {
    as: {
      control: { type: 'select' },
      options: ['button', 'a'],
      description: "Overrides the root element - `'a'` for an item that is a link.",
      table: { category: 'Layout', defaultValue: { summary: 'button' } },
    },
    type: {
      control: { type: 'select' },
      options: ['page', 'first', 'previous', 'next', 'last', 'start-ellipsis', 'end-ellipsis'],
      description: 'What the item renders - page number, nav control, or ellipsis.',
      table: { category: 'Content', defaultValue: { summary: 'page' } },
    },
    page: {
      control: { type: 'number', min: 1 },
      description: 'The page number/content for `type="page"` - the `page` slot.',
      table: { category: 'Content' },
    },
    isSelected: {
      control: 'boolean',
      description: 'Active styling for the current page - also sets `aria-current="page"`.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    color: paginationColor,
    variant: paginationVariant,
    shape: paginationShape,
    size: paginationSize,
    disabled: {
      control: 'boolean',
      description: 'Disables the item.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const AllTypes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { gap: 2, alignItems: 'center' }, () => [
        h(PaginationItem, { type: 'first' }),
        h(PaginationItem, { type: 'previous' }),
        h(PaginationItem, null, { page: () => '1' }),
        h(PaginationItem, { isSelected: true }, { page: () => '2' }),
        h(PaginationItem, { type: 'start-ellipsis' }),
        h(PaginationItem, null, { page: () => '9' }),
        h(PaginationItem, { type: 'next' }),
        h(PaginationItem, { type: 'last' }),
      ]),
  }),
}
