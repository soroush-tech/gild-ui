import { h, type VNodeChild } from 'vue'
import { Flex } from '../../Flex'
import { Typography } from '../../Typography'

/** Palette tokens demoed by the shared "Colors" story across toggle controls. */
export const colorSwatches = [
  'default',
  'primary',
  'secondary',
  'success',
  'error',
  'info',
  'warning',
] as const

/**
 * One labelled row per {@link colorSwatches} token; `controls(color)` supplies the demo control(s)
 * shown beside each label.
 */
export const colorSwatchRows = (
  controls: (color: (typeof colorSwatches)[number]) => VNodeChild
): VNodeChild =>
  h(Flex, { flexDirection: 'column', gap: 2 }, () =>
    colorSwatches.map((color) =>
      h(Flex, { key: color, flexDirection: 'row', alignItems: 'center', gap: 3 }, () => [
        h(
          Typography,
          { variant: 'caption', color: 'secondary', width: '6rem', flexShrink: 0, m: 0 },
          () => color
        ),
        controls(color),
      ])
    )
  )
