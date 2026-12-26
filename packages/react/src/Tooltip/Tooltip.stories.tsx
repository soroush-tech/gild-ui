import { useId, useLayoutEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Flex } from '@gild-ui/react-core/Flex'
import { Icon } from '../Icon'
import { View } from '@gild-ui/react-core/View'
import { exampleArgs } from '../utils/test/renderExample'
import { tooltipCatalog, tooltipPlacementValues } from '@gild-ui/core/catalog/entries'
import { tooltipArgTypes, tooltipControls } from '@gild-ui/shared/stories/Tooltip'
import { Tooltip, type TooltipProps } from './Tooltip'
import { TooltipGroup } from './TooltipGroup'

const meta: Meta<typeof Tooltip> = {
  title: 'Theme/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tooltipControls },
  },
  args: exampleArgs(tooltipCatalog.example),
  decorators: [
    (Story) => (
      <View padding={8}>
        <Story />
      </View>
    ),
  ],
  argTypes: tooltipArgTypes,
}

export default meta
type Story = StoryObj<typeof Tooltip>

// A button with a text of its own keeps it as its name: the tooltip describes it.
export const Default: Story = {
  args: { shouldDescribeChild: true },
  render: (args) => (
    <Tooltip {...args}>
      <Button variant="outlined">Hover or focus me</Button>
    </Tooltip>
  ),
}

export const WithAnArrow: Story = {
  args: { hasArrow: true, placement: 'bottom', shouldDescribeChild: true },
  render: (args) => (
    <Tooltip {...args}>
      <Button variant="outlined">Arrow</Button>
    </Tooltip>
  ),
}

export const Placements: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex flexDirection="row" gap={2} flexWrap="wrap">
      {tooltipPlacementValues.map((placement) => (
        <Tooltip key={placement} {...args} placement={placement} title={placement}>
          <Button variant="outlined" size="sm">
            {placement}
          </Button>
        </Tooltip>
      ))}
    </Flex>
  ),
}

// An icon with no text: the title names it.
export const NamesAnIcon: Story = {
  render: (args) => (
    <Tooltip {...args} title="Star the page">
      <Button variant="text">
        <Icon name="star" size="1.25em" color="inherit" />
      </Button>
    </Tooltip>
  ),
}

// A disabled button: the tooltip still opens, and says why.
export const OverADisabledButton: Story = {
  args: {
    shouldDescribeChild: true,
    isDescriptionPersistent: true,
    title: 'Fill in the name first',
  },
  render: (args) => (
    <Tooltip {...args}>
      <Button variant="outlined" disabled>
        Save
      </Button>
    </Tooltip>
  ),
}

// A text hint over a neighbor: a click goes through it to the button it covers.
export const NotInteractive: Story = {
  args: { isInteractive: false, placement: 'right', title: 'Layers', shouldDescribeChild: true },
  render: (args) => (
    <Flex gap={1} alignItems="center">
      <Tooltip {...args}>
        <Button variant="outlined">Rail</Button>
      </Tooltip>
      <Button variant="outlined">Row</Button>
    </Flex>
  ),
}

// Hover the first until it opens, then move along: each next one opens at once.
export const InAGroup: Story = {
  args: { enterDelay: 500 },
  render: (args) => (
    <TooltipGroup skipDelayDuration={300}>
      <Flex gap={1}>
        {['Layers', 'Assets', 'Pages'].map((title) => (
          <Tooltip key={title} {...args} title={title}>
            <Button variant="outlined">{title}</Button>
          </Tooltip>
        ))}
      </Flex>
    </TooltipGroup>
  ),
}

// The point is in the window, so the demo measures where its own centre is - on a docs page, and as
// the page scrolls - and marks it with a dot: the tooltip stays inside the example.
function PointDemo(args: Readonly<TooltipProps>) {
  const boxId = useId()
  const [point, setPoint] = useState<{ top: number; left: number } | null>(null)
  useLayoutEffect(() => {
    const measure = () => {
      const rect = document.getElementById(boxId)!.getBoundingClientRect()
      setPoint({ top: rect.top + rect.height / 2, left: rect.left + rect.width / 2 })
    }
    measure()
    window.addEventListener('scroll', measure, true)
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', measure, true)
      window.removeEventListener('resize', measure)
    }
  }, [boxId])
  return (
    <Flex id={boxId} height="240px" alignItems="center" justifyContent="center">
      <View width="8px" height="8px" borderRadius="lg" bg="primary" aria-hidden />
      {point && <Tooltip {...args} anchorPosition={point} />}
    </Flex>
  )
}

// No child: the tooltip is at a point in the window, open when it is told to be.
export const AtAPoint: Story = {
  // The meta's example child is left out: there is none.
  args: {
    children: undefined,
    isOpen: true,
    title: 'Move the track',
  },
  render: (args) => <PointDemo {...args} />,
}

// A button with text: the tooltip adds to it.
export const DescribesAButton: Story = {
  args: { shouldDescribeChild: true, title: 'Writes the page to your drafts' },
  render: (args) => (
    <Tooltip {...args}>
      <Button variant="outlined">Save</Button>
    </Tooltip>
  ),
}

export const Open: Story = {
  parameters: { controls: { include: [] } },
  args: { shouldDescribeChild: true },
  // Room above and below the button, so the open tooltip stays inside the example.
  render: (args) => (
    <Flex height="200px" alignItems="center" justifyContent="center">
      <Tooltip {...args} defaultOpen>
        <Button variant="outlined">Always open</Button>
      </Tooltip>
    </Flex>
  ),
}
