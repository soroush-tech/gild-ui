import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { chipCatalog, chipVariantValues } from '@gild-ui/core/catalog/entries'
import { m } from '../testing/stories/storiesArgs'
import { buttonColorTokens, textInputSizeTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Avatar } from '../Avatar'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { Chip } from './Chip'

const meta: Meta = {
  title: 'Theme/Chip',
  component: storyComponent(Chip),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'label',
        'variant',
        'color',
        'size',
        'shape',
        'borderRadius',
        'disabled',
        'deleteLabel',
        'm',
      ],
    },
  },
  args: exampleArgs(chipCatalog.example),
  argTypes: {
    label: {
      control: 'text',
      description: 'What the chip says.',
      table: { category: 'Content' },
    },
    variant: {
      control: { type: 'inline-radio' },
      options: chipVariantValues,
      description: "Filled, outlined, or only its text - as a Button's.",
      table: { category: 'Visual', defaultValue: { summary: 'contained' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: 'Resolves to `theme.palette`.',
      table: { category: 'Visual', defaultValue: { summary: 'default' } },
    },
    size: {
      control: { type: 'select' },
      options: textInputSizeTokens,
      description: 'Resolves against `theme.sizes`.',
      table: { category: 'Layout', defaultValue: { summary: 'md' } },
    },
    shape: {
      control: { type: 'inline-radio' },
      options: ['square', 'rounded', 'pill'],
      description: 'The corners: square, `theme.radii.md`, or fully round.',
      table: { category: 'Visual', defaultValue: { summary: 'pill' } },
    },
    borderRadius: {
      control: { type: 'select' },
      options: ['sq', 'sm', 'md', 'lg'],
      description: "The radius of a 'rounded' chip, from `theme.radii`.",
      table: { category: 'Visual' },
    },
    disabled: {
      control: 'boolean',
      description: 'Stays as it is, off.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    deleteLabel: {
      control: 'text',
      description: 'Names the delete control - no built-in English.',
      table: { category: 'Content' },
    },
    m,
  },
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

export const Colors: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        (['contained', 'outlined'] as const).map((variant) =>
          h(Flex, { key: variant, flexDirection: 'row', gap: 1, alignItems: 'center' }, () =>
            buttonColorTokens.map((color) =>
              h(Chip, { key: color, ...args, variant, color, label: color })
            )
          )
        )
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
          tags.value.map((tag) =>
            h(Chip, {
              key: tag,
              ...args,
              label: tag,
              deleteLabel: `Remove ${tag}`,
              onDelete: () => remove(tag),
            })
          )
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
