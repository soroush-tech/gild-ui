import type { Meta, StoryObj } from '@storybook/react-vite'
import { formArgTypes, formControls } from '@gild-ui/shared/stories/Form'
import { Flex } from '../Flex'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { TextInput } from '../TextInput'
import { Form } from './Form'

const meta: Meta<typeof Form> = {
  title: 'Theme/Form',
  component: Form,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: formControls },
  },
  argTypes: formArgTypes,
}

export default meta
type Story = StoryObj<typeof Form>

export const Default: Story = {
  args: { size: 'md', color: 'primary', fullWidth: true },
  render: (args) => (
    <Form {...args} onSubmit={(event) => event.preventDefault()}>
      <Flex flexDirection="column" gap={4} maxWidth="420px">
        <FormControl>
          <FormLabel>Name</FormLabel>
          <TextInput variant="outlined" placeholder="John Smith" />
        </FormControl>
        <FormControl>
          <FormLabel>Email</FormLabel>
          <TextInput variant="outlined" type="email" placeholder="me@example.com" />
          <FormHelperText>We'll never share it.</FormHelperText>
        </FormControl>
      </Flex>
    </Form>
  ),
}
