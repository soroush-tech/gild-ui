import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flex } from '@gild-ui/react-core/Flex'
import { Icon } from '../Icon'
import { Typography } from '@gild-ui/react-core/Typography'
import { exampleArgs } from '../utils/test/renderExample'
import { Pressable } from './Pressable'
import { pressableCatalog } from '@gild-ui/core/catalog/entries'
import { pressableArgTypes, pressableControls } from '@gild-ui/shared/stories/Pressable'

const meta: Meta<typeof Pressable> = {
  title: 'Theme/Pressable',
  component: Pressable,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: pressableControls },
  },
  args: exampleArgs(pressableCatalog.example),
  argTypes: pressableArgTypes,
}

export default meta
type Story = StoryObj<typeof Pressable>

export const Default: Story = {}

export const Opacity: Story = {
  args: { feedback: 'opacity', children: 'Hold to dim' },
}

export const Highlight: Story = {
  args: { feedback: 'highlight', children: 'Hold to tint', p: 2, borderRadius: 'md' },
}

/** Wrapping arbitrary content: the surface adds semantics, not layout. */
export const WrappingContent: Story = {
  render: () => (
    <Pressable feedback="highlight" p={2} borderRadius="md" width="16rem">
      <Flex flexDirection="row" alignItems="center" gap={2} width="100%">
        <Icon name="folder" size="1.25rem" color="inherit" />
        <Typography as="span" variant="inherit" m={0}>
          Documents
        </Typography>
      </Flex>
    </Pressable>
  ),
}
