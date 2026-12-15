import { placeholderImage } from '@gild-ui/core/catalog'
import { borderRadius, height, m, p, width } from './storiesArgs'
import { objectFitTokens } from './storiesOptions'

// The controls name the sources; the URLs behind them stay out of the table.
const SOURCES = { placeholder: placeholderImage, broken: 'broken.jpg' }
const sourceControl = {
  control: 'select' as const,
  options: Object.keys(SOURCES),
  mapping: SOURCES,
}

/** The controls the stories of `Image` show, on every platform. */
export const imageControls: string[] = [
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
]

/** The argTypes of `Image`'s stories, on every platform; each names how its failure is told. */
export const imageArgTypes = {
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
    description: 'Fallback URL tried when primary source fails.',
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
} as const

/** The args of the `Default` story of `Image`. */
export const imageDefaultArgs = {
  src: 'placeholder',
  alt: 'Soroush logo',
  width: '200px',
  height: '200px',
  objectFit: 'contain',
} as const

/** The args of the `Cover` story of `Image`. */
export const imageCoverArgs = {
  src: 'placeholder',
  alt: 'Cover',
  width: '300px',
  height: '200px',
  objectFit: 'cover',
} as const

/** The args of the `WithFallback` story of `Image`. */
export const imageWithFallbackArgs = {
  src: 'broken',
  fallback: 'placeholder',
  alt: 'With fallback',
  width: '200px',
  height: '200px',
  objectFit: 'contain',
} as const
