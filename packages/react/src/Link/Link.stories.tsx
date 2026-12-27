import type { Meta, StoryObj } from '@storybook/react-vite'
import { linkArgTypes, linkControls, linkDefaultArgs } from '@gild-ui/shared/stories/Link'
import {
  linkUnderlineTokens,
  textColorTokens,
  typographyVariantTokens,
} from '../utils/test/storiesOptions'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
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
    <Flex>
      {linkUnderlineTokens.map((u) => (
        <Flex key={u} flexDirection="row" alignItems="center" mb={2}>
          <Typography variant="caption" color="secondary" width="4rem" flexShrink={0} m={0}>
            {u}
          </Typography>
          <Link href="#" underline={u}>
            {u === 'hover' ? 'Hover to see underline' : `underline="${u}"`}
          </Link>
        </Flex>
      ))}
    </Flex>
  ),
}

export const Colors: Story = {
  render: (props) => (
    <Flex>
      {textColorTokens.map((c) => (
        <Flex key={c} flexDirection="row" alignItems="center" mb={1}>
          <Typography variant="caption" width="6rem" flexShrink={0} m={0} color="secondary">
            {c}
          </Typography>
          {/* The disabled color is the text of a control that is off (WCAG 1.4.3 exempts it), and says so. */}
          <Link href="#" {...props} color={c} aria-disabled={c === 'disabled' || undefined}>
            {c}
          </Link>
        </Flex>
      ))}
    </Flex>
  ),
}

export const Variants: Story = {
  render: () => (
    <Flex>
      {typographyVariantTokens.map((v) => (
        <Flex key={v} flexDirection="row" alignItems="center" mb={1}>
          <Typography variant="caption" color="secondary" width="6rem" flexShrink={0} m={0}>
            {v}
          </Typography>
          <Link href="#" variant={v} m={0}>
            {v} link
          </Link>
        </Flex>
      ))}
    </Flex>
  ),
}

export const InlineProse: Story = {
  render: () => (
    <Typography variant="body1" maxWidth="480px">
      The design system is built on UmberStyle and{' '}
      <Link href="https://github.com/soroush-tech/gild-ui/tree/main/packages/styled-system">
        styled-system
      </Link>
      . All components resolve color, spacing, and typography from theme tokens - see the{' '}
      <Link href="#" underline="hover" color="secondary">
        design-system docs
      </Link>{' '}
      for details.
    </Typography>
  ),
}
