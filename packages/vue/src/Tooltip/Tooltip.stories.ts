import type { Meta, StoryObj } from '@storybook/vue3-vite'
import {
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  type Component,
  type ComponentPublicInstance,
} from 'vue'
import { tooltipCatalog, tooltipPlacementValues } from '@gild-ui/core/catalog/entries'
import { tooltipArgTypes, tooltipControls } from '@gild-ui/shared/stories/Tooltip'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { View } from '../View'
import { Tooltip } from './Tooltip'
import { TooltipGroup } from './TooltipGroup'
import type { TooltipPlacement } from './Tooltip.types'

const meta: Meta = {
  title: 'Theme/Tooltip',
  component: storyComponent(Tooltip),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tooltipControls },
  },
  args: exampleArgs(tooltipCatalog.example),
  decorators: [
    (story: () => Component) => ({
      render: () => h(View, { padding: 8 }, () => h(story())),
    }),
  ],
  argTypes: tooltipArgTypes,
}

export default meta
type Story = StoryObj

// The props of the tooltip: the args but the example's child, which a story draws in the default slot
// itself (every other attribute would go on to the child).
const tooltipProps = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props
}

// A button with a text of its own keeps it as its name: the tooltip describes it.
export const Default: Story = {
  args: { shouldDescribeChild: true },
  render: (args) => ({
    render: () =>
      h(Tooltip, tooltipProps(args), () =>
        h(Button, { variant: 'outlined' }, () => 'Hover or focus me')
      ),
  }),
}

export const WithAnArrow: Story = {
  args: { hasArrow: true, placement: 'bottom', shouldDescribeChild: true },
  render: (args) => ({
    render: () =>
      h(Tooltip, tooltipProps(args), () => h(Button, { variant: 'outlined' }, () => 'Arrow')),
  }),
}

/** A tooltip on `placement` of a small button, as an item of the Placements row. */
const placementTooltip = (args: Record<string, unknown>, placement: TooltipPlacement) =>
  h(Tooltip, { key: placement, ...tooltipProps(args), placement, title: placement }, () =>
    h(Button, { variant: 'outlined', size: 'sm' }, () => placement)
  )

export const Placements: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, flexWrap: 'wrap' }, () =>
        tooltipPlacementValues.map((placement) => placementTooltip(args, placement))
      ),
  }),
}

// An icon with no text: the title names it.
export const NamesAnIcon: Story = {
  render: (args) => ({
    render: () =>
      h(Tooltip, { ...tooltipProps(args), title: 'Star the page' }, () =>
        h(Button, { variant: 'text' }, () =>
          h(Icon, { name: 'star', size: '1.25em', color: 'inherit' })
        )
      ),
  }),
}

// A disabled button: the tooltip still opens, and says why.
export const OverADisabledButton: Story = {
  args: {
    shouldDescribeChild: true,
    isDescriptionPersistent: true,
    title: 'Fill in the name first',
  },
  render: (args) => ({
    render: () =>
      h(Tooltip, tooltipProps(args), () =>
        h(Button, { variant: 'outlined', disabled: true }, () => 'Save')
      ),
  }),
}

// A text hint over a neighbor: a click goes through it to the button it covers.
export const NotInteractive: Story = {
  args: { isInteractive: false, placement: 'right', title: 'Layers', shouldDescribeChild: true },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 1, alignItems: 'center' }, () => [
        h(Tooltip, tooltipProps(args), () => h(Button, { variant: 'outlined' }, () => 'Rail')),
        h(Button, { variant: 'outlined' }, () => 'Row'),
      ]),
  }),
}

/** A tooltip saying `title` over a button that says it too, as an item of the group. */
const groupTooltip = (args: Record<string, unknown>, title: string) =>
  h(Tooltip, { key: title, ...tooltipProps(args), title }, () =>
    h(Button, { variant: 'outlined' }, () => title)
  )

// Hover the first until it opens, then move along: each next one opens at once.
export const InAGroup: Story = {
  args: { enterDelay: 500 },
  render: (args) => ({
    render: () =>
      h(TooltipGroup, { skipDelayDuration: 300 }, () =>
        h(Flex, { gap: 1 }, () =>
          ['Layers', 'Assets', 'Pages'].map((title) => groupTooltip(args, title))
        )
      ),
  }),
}

// No child: the tooltip is at a point in the window, open when it is told to be.
// The point is in the window, so the demo measures where its own centre is - on a docs page, and as
// the page scrolls - and marks it with a dot: the tooltip stays inside the example.
export const AtAPoint: Story = {
  // The meta's example child is left out: there is none.
  args: {
    children: undefined,
    isOpen: true,
    title: 'Move the track',
  },
  render: (args) => ({
    setup() {
      // The template ref of `Flex` is the component; its `$el` is the element.
      const box = shallowRef<ComponentPublicInstance | null>(null)
      const point = ref<{ top: number; left: number } | null>(null)
      const measure = () => {
        const rect = (box.value!.$el as HTMLElement).getBoundingClientRect()
        point.value = { top: rect.top + rect.height / 2, left: rect.left + rect.width / 2 }
      }
      onMounted(() => {
        measure()
        window.addEventListener('scroll', measure, true)
        window.addEventListener('resize', measure)
      })
      onBeforeUnmount(() => {
        window.removeEventListener('scroll', measure, true)
        window.removeEventListener('resize', measure)
      })
      return () =>
        h(
          Flex,
          { ref: box, height: '240px', alignItems: 'center', justifyContent: 'center' },
          () => [
            h(View, {
              width: '8px',
              height: '8px',
              borderRadius: 'lg',
              bg: 'primary',
              'aria-hidden': 'true',
            }),
            point.value ? h(Tooltip, { ...tooltipProps(args), anchorPosition: point.value }) : null,
          ]
        )
    },
  }),
}

// A button with text: the tooltip adds to it.
export const DescribesAButton: Story = {
  args: { shouldDescribeChild: true, title: 'Writes the page to your drafts' },
  render: (args) => ({
    render: () =>
      h(Tooltip, tooltipProps(args), () => h(Button, { variant: 'outlined' }, () => 'Save')),
  }),
}

export const Open: Story = {
  parameters: { controls: { include: [] } },
  args: { shouldDescribeChild: true },
  // Room above and below the button, so the open tooltip stays inside the example.
  render: (args) => ({
    render: () =>
      h(Flex, { height: '200px', alignItems: 'center', justifyContent: 'center' }, () =>
        h(Tooltip, { ...tooltipProps(args), defaultOpen: true }, () =>
          h(Button, { variant: 'outlined' }, () => 'Always open')
        )
      ),
  }),
}
