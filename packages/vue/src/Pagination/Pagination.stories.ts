import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { paginationCatalog } from '@gild-ui/core/catalog/entries'
import { paginationArgTypes, paginationControls } from '@gild-ui/shared/stories/Pagination'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Pagination } from './Pagination'

const meta: Meta = {
  title: 'Theme/Pagination/Pagination',
  component: storyComponent(Pagination),
  tags: ['autodocs'],
  render: renderChildren(Pagination),
  parameters: {
    layout: 'padded',
    controls: { include: paginationControls },
  },
  args: exampleArgs(paginationCatalog.example),
  argTypes: paginationArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Outlined: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        h(Pagination, { count: 10, variant: 'outlined' }),
        h(Pagination, { count: 10, variant: 'outlined', color: 'secondary' }),
        h(Pagination, { count: 10, variant: 'outlined', disabled: true }),
      ]),
  }),
}

export const Rounded: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        h(Pagination, { count: 10, shape: 'rounded' }),
        h(Pagination, { count: 10, variant: 'outlined', shape: 'rounded' }),
      ]),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['sm', 'md', 'lg'] as const).map((size) => h(Pagination, { key: size, count: 10, size }))
      ),
  }),
}

export const Buttons: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        h(Pagination, { count: 10, shouldShowFirstButton: true, shouldShowLastButton: true }),
        h(Pagination, { count: 10, shouldHidePrevButton: true, shouldHideNextButton: true }),
      ]),
  }),
}

export const Ranges: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        h(Pagination, { count: 11, defaultPage: 6, siblingCount: 0 }),
        h(Pagination, { count: 11, defaultPage: 6 }),
        h(Pagination, { count: 11, defaultPage: 6, siblingCount: 0, boundaryCount: 2 }),
        h(Pagination, { count: 11, defaultPage: 6, boundaryCount: 2 }),
      ]),
  }),
}

// The page held by the story, through `v-model`.
export const Controlled: Story = {
  render: () => ({
    setup() {
      const page = ref(1)
      return () =>
        h(Flex, { flexDirection: 'column', gap: 2 }, () => [
          h(Typography, { variant: 'caption', color: 'secondary' }, () => [`Page: ${page.value}`]),
          h(Pagination, {
            count: 10,
            modelValue: page.value,
            'onUpdate:modelValue': (next: number) => {
              page.value = next
            },
          }),
        ])
    },
  }),
}
