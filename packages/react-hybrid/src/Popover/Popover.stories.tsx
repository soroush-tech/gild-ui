import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { popoverArgTypes, popoverArgs, popoverControls } from '@gild-ui/shared/stories/Popover'
import { Button } from '../Button'
import { Typography } from '../Typography'
import { View } from '../View'
import { Popover } from './Popover'
import type { PopoverOrigin, PopoverProps } from '@gild-ui/react-core/Popover/Popover.types'

/** Story-only args: the object origins are split into one select a side. */
interface PopoverStoryArgs extends PopoverProps {
  anchorOriginVertical: PopoverOrigin['vertical']
  anchorOriginHorizontal: PopoverOrigin['horizontal']
  transformOriginVertical: PopoverOrigin['vertical']
  transformOriginHorizontal: PopoverOrigin['horizontal']
}

function PopoverDemo({
  anchorOriginVertical,
  anchorOriginHorizontal,
  transformOriginVertical,
  transformOriginHorizontal,
  ...props
}: Readonly<Partial<PopoverStoryArgs>>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  return (
    <>
      <Button onClick={(event) => setAnchor(event.currentTarget as HTMLElement)}>
        Open popover
      </Button>
      <Popover
        {...props}
        anchorOrigin={{ vertical: anchorOriginVertical!, horizontal: anchorOriginHorizontal! }}
        transformOrigin={{
          vertical: transformOriginVertical!,
          horizontal: transformOriginHorizontal!,
        }}
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
      >
        <View p={3} maxWidth={240}>
          <Typography variant="body2">
            Placed against the button, closed on Escape (the back button) or a press outside.
          </Typography>
        </View>
      </Popover>
    </>
  )
}

const meta: Meta<PopoverStoryArgs> = {
  title: 'Overlay/Popover',
  component: Popover as never,
  tags: ['autodocs'],
  parameters: { layout: 'centered', controls: { include: popoverControls } },
  args: popoverArgs as Partial<PopoverStoryArgs>,
  argTypes: popoverArgTypes,
}

export default meta
type Story = StoryObj<PopoverStoryArgs>

export const Default: Story = { render: (args) => <PopoverDemo {...args} /> }
