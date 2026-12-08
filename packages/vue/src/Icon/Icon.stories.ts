import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { iconCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet } from '..'
import { textColorTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Icon } from './Icon'
import { icons } from './icons'

const iconNames = Object.keys(icons)

const styles = StyleSheet.create({
  row: { display: 'flex', gap: '24px' },
  gallery: { display: 'flex', flexWrap: 'wrap', gap: '24px', maxWidth: '480px' },
})

const meta: Meta = {
  title: 'Theme/Icon',
  component: storyComponent(Icon),
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: {
      include: ['name', 'color', 'size'],
    },
  },
  args: exampleArgs(iconCatalog.example),
  argTypes: {
    name: {
      control: { type: 'select' },
      options: iconNames,
      description: 'Registry key of the icon to render.',
      table: { category: 'Content' },
    },
    color: {
      control: { type: 'select' },
      options: textColorTokens,
      description: 'Icon color - resolves from `theme.text` and fills the SVG via `currentColor`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    size: {
      control: 'text',
      description: 'Sets both width and height - any valid CSS length.',
      table: { category: 'Layout', defaultValue: { summary: '1.5rem' } },
    },
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const ColorVariants: Story = {
  render: () => ({
    render: () =>
      h('div', { class: styles.row.className }, [
        h(Icon, { name: 'hub', color: 'primary', size: '3rem' }),
        h(Icon, { name: 'hub', color: 'secondary', size: '3rem' }),
        h(Icon, { name: 'hub', color: 'initial', size: '3rem' }),
      ]),
  }),
}

export const Gallery: Story = {
  render: () => ({
    render: () =>
      h(
        'div',
        { class: styles.gallery.className },
        iconNames.map((name) =>
          h(Icon, { key: name, name: name as keyof typeof icons, color: 'primary', size: '2rem' })
        )
      ),
  }),
}
