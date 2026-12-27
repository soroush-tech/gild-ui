import { defineCatalogEntry } from '../defineCatalogEntry'

export const switchVariantValues = ['outside', 'inside'] as const
export const switchShapeValues = ['pill', 'rounded'] as const
export const switchEdgeValues = ['start', 'end', false] as const

const variantLabels: Record<string, string> = {
  outside: 'Outside thumb',
  inside: 'Inside thumb',
}

export const switchCatalog = defineCatalogEntry({
  summary: 'An on/off toggle with an optional label, its thumb over or inside the track.',
  isPlaceable: true,
  example: { component: 'Switch', props: {}, children: ['Enable dark mode'] },
  variants: switchVariantValues.map((variant) => ({
    name: variant,
    label: variantLabels[variant],
    example: { component: 'Switch', props: { variant }, children: ['Enable dark mode'] },
  })),
  options: {
    variant: { values: switchVariantValues, default: 'outside' },
    shape: { values: switchShapeValues, default: 'pill' },
    color: { scale: 'palette', default: 'default' },
    bg: { scale: 'background', default: 'default' },
    size: { scale: 'sizes', default: 'md' },
    hasFixedThumb: { values: [true, false], default: false },
    hasFixedTrack: { values: [true, false], default: false },
    marked: { values: [true, false], default: false },
    edge: { values: switchEdgeValues, default: false },
    disabled: { values: [true, false], default: false },
    required: { values: [true, false], default: false },
  },
  content: { children: 'children', icon: 'child', checkedIcon: 'child' },
  twoWay: { prop: 'checked', event: 'onChange', read: 'target.checked' },
})
