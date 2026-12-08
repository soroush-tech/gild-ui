import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { placeholderImage } from '@gild-ui/core/catalog'
import { StyleSheet } from '..'
import { borderRadius, height, m, p, width } from '../testing/stories/storiesArgs'
import { objectFitTokens } from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
import { Image } from './Image'

const DEMO_IMG = placeholderImage
// The controls name the sources; the URLs behind them stay out of the table.
const SOURCES = { placeholder: DEMO_IMG, broken: 'broken.jpg' }
const sourceControl = {
  control: 'select' as const,
  options: Object.keys(SOURCES),
  mapping: SOURCES,
}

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
    controls: {
      include: [
        'src',
        'srcSet',
        'alt',
        'fallback',
        'width',
        'height',
        'objectFit',
        'borderRadius',
        'm',
        'p',
      ],
    },
  },
  argTypes: {
    src: {
      ...sourceControl,
      description: 'Primary image URL.',
      table: { category: 'Content' },
    },
    srcSet: {
      control: 'text',
      description: 'Responsive image URLs - used as primary source when `src` is absent.',
      table: { category: 'Content' },
    },
    alt: {
      control: 'text',
      description: 'Alt text - required for accessibility.',
      table: { category: 'Content' },
    },
    fallback: {
      ...sourceControl,
      description:
        'Fallback URL tried when primary source fails. `error` is emitted when both fail.',
      table: { category: 'Content' },
    },
    width,
    height,
    objectFit: {
      control: { type: 'select' },
      options: objectFitTokens,
      description: 'CSS object-fit - controls how the image fills its container.',
      table: { category: 'Layout' },
    },
    borderRadius,
    m,
    p,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: {
    src: 'placeholder',
    alt: 'Soroush logo',
    width: '200px',
    height: '200px',
    objectFit: 'contain',
  },
}

export const Cover: Story = {
  args: {
    src: 'placeholder',
    alt: 'Cover',
    width: '300px',
    height: '200px',
    objectFit: 'cover',
  },
}

export const WithFallback: Story = {
  args: {
    src: 'broken',
    fallback: 'placeholder',
    alt: 'With fallback',
    width: '200px',
    height: '200px',
    objectFit: 'contain',
  },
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
