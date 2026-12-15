import { h, type VNodeChild } from 'vue'
import { Flex } from '../../Flex'
import { Typography } from '../../Typography'

// The layouts the stories of the form inputs repeat, written once so no story nests them deeper.

/** One row, keyed by its `label`: the caption, `width` wide, then what `demo` renders beside it. */
export const captionRow = (label: string, width: string, gap: number, demo: () => VNodeChild[]) =>
  h(Flex, { key: label, flexDirection: 'row', alignItems: 'center', gap }, () => [
    h(
      Typography,
      { variant: 'caption', color: 'secondary', width, flexShrink: 0, m: 0 },
      () => label
    ),
    ...demo(),
  ])

/** One column, keyed by its `size`: what `demo` renders, then the size as its caption. */
export const sizeColumn = (size: string, demo: () => VNodeChild) =>
  h(Flex, { key: size, flexDirection: 'column', alignItems: 'center', gap: 1 }, () => [
    demo(),
    h(Typography, { variant: 'caption', color: 'secondary', m: 0 }, () => size),
  ])
