import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { placeholderImage } from '@gild-ui/core/catalog'
import { StyleSheet } from '..'
import { objectFitTokens } from '../testing/stories/storiesOptions'
import {
  imageArgTypes,
  imageControls,
  imageCoverArgs,
  imageDefaultArgs,
  imageWithFallbackArgs,
} from '@gild-ui/shared/stories/Image'
import { storyComponent } from '../testing/stories/renderExample'
import { Image } from './Image'

const DEMO_IMG = placeholderImage

const styles = StyleSheet.create({
  row: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  item: { textAlign: 'center' },
  label: { fontSize: '12px', margin: '4px 0 0' },
})

const meta: Meta = {
  title: 'Theme/Image',
  component: storyComponent(Image),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: imageControls },
  },
  argTypes: {
    ...imageArgTypes,
    fallback: {
      ...imageArgTypes.fallback,
      description:
        'Fallback URL tried when primary source fails. `error` is emitted when both fail.',
    },
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: imageDefaultArgs,
}

export const Cover: Story = {
  args: imageCoverArgs,
}

export const WithFallback: Story = {
  args: imageWithFallbackArgs,
}

export const ObjectFitVariants: Story = {
  render: () => ({
    render: () =>
      h(
        'div',
        { class: styles.row.className },
        objectFitTokens.map((fit) =>
          h('div', { key: fit, class: styles.item.className }, [
            h(Image, { src: DEMO_IMG, alt: fit, width: '150px', height: '120px', objectFit: fit }),
            h('p', { class: styles.label.className }, fit),
          ])
        )
      ),
  }),
}
