import { placeholderImage } from '@gild-ui/core/catalog'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { objectFitTokens } from '../utils/test/storiesOptions'
import {
  imageArgTypes,
  imageControls,
  imageCoverArgs,
  imageDefaultArgs,
  imageWithFallbackArgs,
} from '@gild-ui/shared/stories/Image'
import { Image } from './Image'

const DEMO_IMG = placeholderImage

const meta: Meta<typeof Image> = {
  title: 'Theme/Image',
  component: Image,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: imageControls },
  },
  argTypes: {
    ...imageArgTypes,
    fallback: {
      ...imageArgTypes.fallback,
      description: 'Fallback URL tried when primary source fails. `onError` fires when both fail.',
    },
  },
}

export default meta
type Story = StoryObj<typeof Image>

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
  render: () => (
    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
      {objectFitTokens.map((fit) => (
        <div key={fit} style={{ textAlign: 'center' }}>
          <Image src={DEMO_IMG} alt={fit} width="150px" height="120px" objectFit={fit} />
          <p style={{ fontSize: '12px', margin: '4px 0 0' }}>{fit}</p>
        </div>
      ))}
    </div>
  ),
}
