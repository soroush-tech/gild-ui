import type { Meta, StoryObj } from '@storybook/react-vite'
import { breadcrumbsArgTypes, breadcrumbsControls } from '@gild-ui/shared/stories/Breadcrumbs'
import { Link } from '../Link'
import { Typography } from '../Typography'
import { Breadcrumbs } from './Breadcrumbs'

const meta: Meta<typeof Breadcrumbs> = {
  title: 'Theme/Breadcrumbs',
  component: Breadcrumbs,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: breadcrumbsControls },
  },
  args: { 'aria-label': 'Breadcrumb', expandLabel: 'Show the path' },
  argTypes: breadcrumbsArgTypes,
}

export default meta
type Story = StoryObj<typeof Breadcrumbs>

const trail = ['Home', 'Docs', 'Components', 'Navigation', 'Breadcrumbs']

export const Default: Story = {
  render: (args) => (
    <Breadcrumbs {...args}>
      {trail.slice(0, -1).map((crumb) => (
        <Link key={crumb} href={`#${crumb.toLowerCase()}`}>
          {crumb}
        </Link>
      ))}
      <Typography aria-current="page">{trail.at(-1)}</Typography>
    </Breadcrumbs>
  ),
}

export const Collapsed: Story = {
  args: { maxItems: 3 },
  render: Default.render,
}
