import type { Meta, StoryObj } from '@storybook/react-vite'
import { nativeSelectArgTypes, nativeSelectControls } from '@gild-ui/shared/stories/NativeSelect'
import { Flex } from '../Flex'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { NativeSelect } from './NativeSelect'

const platforms = [
  { value: 'web', label: 'Web' },
  { value: 'android', label: 'Android' },
  { value: 'ios', label: 'iOS' },
]

const meta: Meta<typeof NativeSelect> = {
  title: 'Theme/NativeSelect',
  component: NativeSelect,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: nativeSelectControls },
  },
  args: { options: platforms, placeholder: 'Pick a platform', 'aria-label': 'Platform' },
  argTypes: nativeSelectArgTypes,
}

export default meta
type Story = StoryObj<typeof NativeSelect>

export const Default: Story = {}

export const Variants: Story = {
  render: (args) => (
    <Flex flexDirection="column" gap={3}>
      {(['outlined', 'default', 'underline', 'text'] as const).map((variant) => (
        <NativeSelect
          {...args}
          key={variant}
          variant={variant}
          placeholder={variant}
          aria-label={variant}
        />
      ))}
    </Flex>
  ),
}

// Named by its label and described by its helper text, in the field's state.
export const InFormControl: Story = {
  render: () => (
    <FormControl error>
      <FormLabel>Platform</FormLabel>
      <NativeSelect options={platforms} variant="outlined" placeholder="Pick a platform" />
      <FormHelperText>Pick the one you ship first.</FormHelperText>
    </FormControl>
  ),
}
