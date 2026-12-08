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
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { View } from '../View'
import { Tooltip } from './Tooltip'
import { TooltipGroup } from './TooltipGroup'

const meta: Meta = {
  title: 'Theme/Tooltip',
  component: storyComponent(Tooltip),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'title',
        'placement',
        'hasArrow',
        'enterDelay',
        'leaveDelay',
        'shouldDescribeChild',
        'isDescriptionPersistent',
        'isInteractive',
        'shouldOpenOnHover',
        'shouldOpenOnFocus',
        'shouldOpenOnTouch',
        'layer',
      ],
    },
  },
  args: exampleArgs(tooltipCatalog.example),
  decorators: [
    (story: () => Component) => ({
      render: () => h(View, { padding: 8 }, () => h(story())),
    }),
  ],
  argTypes: {
    title: {
      control: 'text',
      description: 'What it says. Nothing says no tooltip.',
      table: { category: 'Content' },
    },
    placement: {
      control: { type: 'select' },
      options: tooltipPlacementValues,
      description: 'The side of the child, and the end it lines up with. Flips for want of room.',
      table: { category: 'Layout', defaultValue: { summary: 'top' } },
    },
    hasArrow: {
      control: 'boolean',
      description: 'An arrow towards the middle of the child.',
      table: { category: 'Visual', defaultValue: { summary: 'false' } },
    },
    enterDelay: {
      control: 'number',
      description: 'Before it opens, in milliseconds.',
      table: { category: 'Behavior', defaultValue: { summary: '100' } },
    },
    leaveDelay: {
      control: 'number',
      description: 'After the pointer or focus has left, in milliseconds.',
      table: { category: 'Behavior', defaultValue: { summary: '0' } },
    },
    shouldDescribeChild: {
      control: 'boolean',
      description: 'Describes the child instead of naming it.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    isDescriptionPersistent: {
      control: 'boolean',
      description: 'With shouldDescribeChild: describes the child while the tooltip is closed too.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    isInteractive: {
      control: 'boolean',
      description:
        'Whether the pointer can move onto the tooltip. False: it takes no pointer events, so a click goes to what is under it.',
      table: { category: 'Behavior', defaultValue: { summary: 'true' } },
    },
    shouldOpenOnHover: {
      control: 'boolean',
      description: 'Opens on hover.',
      table: { category: 'Behavior', defaultValue: { summary: 'true' } },
    },
    shouldOpenOnFocus: {
      control: 'boolean',
      description: 'Opens on keyboard focus.',
      table: { category: 'Behavior', defaultValue: { summary: 'true' } },
    },
    shouldOpenOnTouch: {
      control: 'boolean',
      description: 'Opens on a long touch.',
      table: { category: 'Behavior', defaultValue: { summary: 'true' } },
    },
    layer: {
      control: { type: 'select' },
      options: ['appBar', 'drawer', 'modal', 'snackbar', 'tooltip'],
      description: 'Stacking layer from `theme.zOrder`.',
      table: { category: 'Layout', defaultValue: { summary: 'tooltip' } },
    },
  },
}

export default meta
type Story = StoryObj

// The props of the tooltip: the args but the example's child, which a story draws in the default slot
// itself (every other attribute would go on to the child).
const tooltipProps = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props
}

export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(Tooltip, tooltipProps(args), () =>
        h(Button, { variant: 'outlined' }, () => 'Hover or focus me')
      ),
  }),
}

export const WithAnArrow: Story = {
  args: { hasArrow: true, placement: 'bottom' },
  render: (args) => ({
    render: () =>
      h(Tooltip, tooltipProps(args), () => h(Button, { variant: 'outlined' }, () => 'Arrow')),
  }),
}

export const Placements: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, flexWrap: 'wrap' }, () =>
        tooltipPlacementValues.map((placement) =>
          h(Tooltip, { key: placement, ...tooltipProps(args), placement, title: placement }, () =>
            h(Button, { variant: 'outlined', size: 'sm' }, () => placement)
          )
        )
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
  args: { isInteractive: false, placement: 'right', title: 'Layers' },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 1, alignItems: 'center' }, () => [
        h(Tooltip, tooltipProps(args), () => h(Button, { variant: 'outlined' }, () => 'Rail')),
        h(Button, { variant: 'outlined' }, () => 'Row'),
      ]),
  }),
}

// Hover the first until it opens, then move along: each next one opens at once.
export const InAGroup: Story = {
  args: { enterDelay: 500 },
  render: (args) => ({
    render: () =>
      h(TooltipGroup, { skipDelayDuration: 300 }, () =>
        h(Flex, { gap: 1 }, () =>
          ['Layers', 'Assets', 'Pages'].map((title) =>
            h(Tooltip, { key: title, ...tooltipProps(args), title }, () =>
              h(Button, { variant: 'outlined' }, () => title)
            )
          )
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
