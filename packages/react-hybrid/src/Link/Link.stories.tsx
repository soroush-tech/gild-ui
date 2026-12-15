import type { Meta, StoryObj } from '@storybook/react-vite'
import { linkArgTypes, linkControls, linkDefaultArgs } from '@gild-ui/shared/stories/Link'
import { linkUnderlineTokens } from '@gild-ui/shared/stories/storiesOptions'
import { Flex } from '../Flex'
import { Link } from './Link'

const meta: Meta<typeof Link> = {
  title: 'Theme/Link',
  component: Link,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: linkControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Link text content.',
      table: { category: 'Content' },
    },
    ...linkArgTypes,
  },
}

export default meta
type Story = StoryObj<typeof Link>

export const Default: Story = {
  args: linkDefaultArgs,
}

export const Underline: Story = {
  render: () => (
    <Flex gap={2}>
      {linkUnderlineTokens.map((underline) => (
        <Link key={underline} href="#" underline={underline}>
          underline={underline}
        </Link>
      ))}
    </Flex>
  ),
}
