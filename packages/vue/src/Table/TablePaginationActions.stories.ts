import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { tablePaginationActionsCatalog } from '@gild-ui/core/catalog/entries'
import type { TablePaginationActionType } from './TablePaginationActions.types'
import {
  paginationCount,
  shouldShowFirstButton,
  shouldShowLastButton,
} from '../testing/stories/storiesArgs'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { TablePaginationActions } from './TablePaginationActions'

const meta: Meta = {
  title: 'Theme/Table/TablePaginationActions',
  component: storyComponent(TablePaginationActions),
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: {
      include: [
        'count',
        'page',
        'rowsPerPage',
        'disabled',
        'shouldShowFirstButton',
        'shouldShowLastButton',
        'size',
      ],
    },
  },
  args: {
    ...exampleArgs(tablePaginationActionsCatalog.example),
    getItemAriaLabel: (type: TablePaginationActionType) => `Go to ${type} page`,
    onPageChange: () => {},
  },
  argTypes: {
    count: paginationCount,
    page: {
      control: { type: 'number', min: 0 },
      description: 'Zero-based current page.',
      table: { category: 'Behavior' },
    },
    rowsPerPage: {
      control: { type: 'number', min: -1 },
      description: 'Rows per page - used to derive the last page.',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all buttons.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    shouldShowFirstButton,
    shouldShowLastButton,
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'Button density - resolves against `theme.sizes`.',
      table: { category: 'Layout', defaultValue: { summary: 'sm' } },
    },
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Interactive: Story = {
  render: () => ({
    setup() {
      const page = ref(0)
      return () =>
        h(Flex, { flexDirection: 'column', gap: 2, alignItems: 'center' }, () => [
          h(
            Typography,
            { variant: 'caption', color: 'secondary' },
            () => `Page ${page.value + 1} of 10`
          ),
          h(TablePaginationActions, {
            count: 100,
            page: page.value,
            rowsPerPage: 10,
            onPageChange: (next: number) => {
              page.value = next
            },
            getItemAriaLabel: (type: TablePaginationActionType) => `Go to ${type} page`,
            shouldShowFirstButton: true,
            shouldShowLastButton: true,
          }),
        ])
    },
  }),
}
