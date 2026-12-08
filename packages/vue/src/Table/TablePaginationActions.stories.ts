import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { tablePaginationActionsCatalog } from '@gild-ui/core/catalog/entries'
import type { TablePaginationActionType } from './TablePaginationActions.types'
import {
  tablePaginationActionsArgTypes,
  tablePaginationActionsControls,
} from '@gild-ui/shared/stories/Table'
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
    controls: { include: tablePaginationActionsControls },
  },
  args: {
    ...exampleArgs(tablePaginationActionsCatalog.example),
    getItemAriaLabel: (type: TablePaginationActionType) => `Go to ${type} page`,
    onPageChange: () => {},
  },
  argTypes: tablePaginationActionsArgTypes,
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
