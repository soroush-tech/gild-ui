import type { Meta, StoryObj } from '@storybook/react-vite'
import { gridArgTypes, gridControls, gridDocs } from '@gild-ui/shared/stories/Grid'
import { View } from '../View'
import { Grid } from './Grid'

const Cell = ({ label }: { label: string }) => (
  <View p={2} bg="secondary" borderRadius="sm">
    {label}
  </View>
)

const meta: Meta<typeof Grid> = {
  title: 'Theme/Grid',
  component: Grid,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: gridDocs,
    controls: { include: gridControls },
  },
  argTypes: gridArgTypes,
}

export default meta
type Story = StoryObj<typeof Grid>

export const Default: Story = {
  args: { gridTemplateColumns: '1fr 1fr', gap: 2 },
  render: (args) => (
    <Grid {...args}>
      <Cell label="A" />
      <Cell label="B" />
      <Cell label="C" />
      <Cell label="D" />
    </Grid>
  ),
}

/** The theme's columns and gutter, per breakpoint, with items that span them. */
export const Layout: Story = {
  render: () => (
    <Grid layout>
      <View span={{ xs: 'full', md: 8 }} p={2} bg="secondary" borderRadius="sm">
        Main
      </View>
      <View span={{ xs: 'full', md: 4 }} p={2} bg="secondary" borderRadius="sm">
        Aside
      </View>
    </Grid>
  ),
}
