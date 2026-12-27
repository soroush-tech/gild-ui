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

// Several on one page are told apart by their names, as each `nav` is a landmark.
export const Outlined: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        h(Pagination, { count: 10, variant: 'outlined', 'aria-label': 'Outlined' }),
        h(Pagination, {
          count: 10,
          variant: 'outlined',
          color: 'secondary',
          'aria-label': 'Outlined, secondary',
        }),
        h(Pagination, {
          count: 10,
          variant: 'outlined',
          disabled: true,
          'aria-label': 'Outlined, disabled',
        }),
      ]),
  }),
}

export const Rounded: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        h(Pagination, { count: 10, shape: 'rounded', 'aria-label': 'Rounded' }),
        h(Pagination, {
          count: 10,
          variant: 'outlined',
          shape: 'rounded',
          'aria-label': 'Rounded, outlined',
        }),
      ]),
  }),
}

export const Sizes: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () =>
        (['sm', 'md', 'lg'] as const).map((size) =>
          h(Pagination, { key: size, count: 10, size, 'aria-label': `Size ${size}` })
        )
      ),
  }),
}

export const Buttons: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        h(Pagination, {
          count: 10,
          shouldShowFirstButton: true,
          shouldShowLastButton: true,
          'aria-label': 'With first and last',
        }),
        h(Pagination, {
          count: 10,
          shouldHidePrevButton: true,
          shouldHideNextButton: true,
          'aria-label': 'Without previous and next',
        }),
      ]),
  }),
}

export const Ranges: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'column', gap: 3 }, () => [
        h(Pagination, { count: 11, defaultPage: 6, siblingCount: 0, 'aria-label': 'No siblings' }),
        h(Pagination, { count: 11, defaultPage: 6, 'aria-label': 'One sibling' }),
        h(Pagination, {
          count: 11,
          defaultPage: 6,
          siblingCount: 0,
          boundaryCount: 2,
          'aria-label': 'No siblings, two at each end',
        }),
        h(Pagination, {
          count: 11,
          defaultPage: 6,
          boundaryCount: 2,
          'aria-label': 'One sibling, two at each end',
        }),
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
