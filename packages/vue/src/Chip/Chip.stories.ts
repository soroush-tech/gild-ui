import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { chipCatalog, chipVariantValues } from '@gild-ui/core/catalog/entries'
import { chipArgTypes, chipControls } from '@gild-ui/shared/stories/Chip'
import { buttonColorTokens, textInputSizeTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Avatar } from '../Avatar'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { Chip } from './Chip'
import type { ChipVariant } from './Chip.types'

const meta: Meta = {
  title: 'Theme/Chip',
  component: storyComponent(Chip),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: chipControls },
  },
  args: exampleArgs(chipCatalog.example),
  argTypes: chipArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Variants: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () =>
        chipVariantValues.map((variant) =>
          h(Chip, { key: variant, ...args, variant, label: variant })
        )
      ),
  }),
}

// A row of every color, in one variant.
const colorRow = (args: Record<string, unknown>, variant: ChipVariant) =>
  h(Flex, { key: variant, flexDirection: 'row', gap: 1, alignItems: 'center' }, () =>
    buttonColorTokens.map((color) => h(Chip, { key: color, ...args, variant, color, label: color }))
  )

export const Colors: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        (['contained', 'outlined'] as const).map((variant) => colorRow(args, variant))
      ),
  }),
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () =>
        textInputSizeTokens.map((size) => h(Chip, { key: size, ...args, size, label: size }))
      ),
  }),
}

export const Shapes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () =>
        (['square', 'rounded', 'pill'] as const).map((shape) =>
          h(Chip, { key: shape, ...args, shape, label: shape })
        )
      ),
  }),
}

export const WithIconAndAvatar: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 2, alignItems: 'center' }, () => [
        h(
          Chip,
          { ...args, label: 'Starred' },
          { icon: () => h(Icon, { name: 'star', size: '1em', color: 'inherit' }) }
        ),
        h(
          Chip,
          { ...args, label: 'Masoud', variant: 'outlined' },
          { avatar: () => h(Avatar, { size: 'sm' }, () => 'M') }
        ),
      ]),
  }),
}

export const Clickable: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const count = ref(0)
      return () =>
        h(Chip, {
          ...args,
          label: `Clicked ${count.value}`,
          onClick: () => {
            count.value += 1
          },
        })
    },
  }),
}

// A chip of the list that its delete control takes out of it.
const deletableChip = (args: Record<string, unknown>, tag: string, remove: (tag: string) => void) =>
  h(Chip, {
    key: tag,
    ...args,
    label: tag,
    deleteLabel: `Remove ${tag}`,
    onDelete: () => remove(tag),
  })

// Deleting: through the control, or Backspace and Delete on the focused chip.
// Chips that delete themselves: the state is the list of tags.
export const Deletable: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    setup() {
      const tags = ref(['Design', 'Code', 'Ship'])
      const remove = (tag: string) => {
        tags.value = tags.value.filter((entry) => entry !== tag)
      }
      return () =>
        h(Flex, { flexDirection: 'row', gap: 1 }, () =>
          tags.value.map((tag) => deletableChip(args, tag, remove))
        )
    },
  }),
}

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => ({
    render: () =>
      h(Chip, { ...args, onClick: () => {}, onDelete: () => {}, deleteLabel: 'Remove' }),
  }),
}

export const LongLabel: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { width: '10rem' }, () =>
        h(Chip, { ...args, label: 'A label much longer than the room it has' })
      ),
  }),
}
