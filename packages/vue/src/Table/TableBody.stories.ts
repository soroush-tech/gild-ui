import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { tableSectionArgTypes, tableSectionControls } from '@gild-ui/shared/stories/Table'
import { storyComponent } from '../testing/stories/renderExample'
import { deploymentRows, deploymentsHeadRow } from '../testing/stories/tableStories'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'

const meta: Meta = {
  title: 'Theme/Table/TableBody',
  component: storyComponent(TableBody),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableSectionControls },
  },
  argTypes: tableSectionArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(Table, null, () => [
        h(TableHead, null, () => deploymentsHeadRow()),
        h(TableBody, args, () => deploymentRows({ isHoverable: true })),
      ]),
  }),
}
