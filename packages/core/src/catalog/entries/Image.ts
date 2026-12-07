import { placeholderImage } from '../placeholders'
import { defineCatalogEntry } from '../defineCatalogEntry'

export const imageObjectFitValues = ['cover', 'contain', 'fill', 'none', 'scale-down'] as const

const fitLabels: Record<(typeof imageObjectFitValues)[number], string> = {
  cover: 'Cover',
  contain: 'Contain',
  fill: 'Fill',
  none: 'None',
  'scale-down': 'Scale down',
}

const picture = { src: placeholderImage, alt: 'A picture', width: '200px', height: '150px' }

export const imageCatalog = defineCatalogEntry({
  summary: 'An image with an optional fallback source, sized and fitted through props.',
  isPlaceable: true,
  example: { component: 'Image', props: { ...picture, objectFit: 'contain' }, children: [] },
  variants: imageObjectFitValues.map((objectFit) => ({
    name: objectFit,
    label: fitLabels[objectFit],
    example: { component: 'Image', props: { ...picture, objectFit }, children: [] },
  })),
  options: {
    objectFit: { values: imageObjectFitValues },
    borderRadius: { scale: 'radii' },
  },
  content: {},
})
