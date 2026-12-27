'use client'

import type { ElementType, Ref } from 'react'
import { flexbox, grid, layoutGrid, space } from '@soroush.tech/styled-system'
import { gridShouldForwardProp } from '@gild-ui/shared/styles/Grid'
import { useGridTracks } from '../base'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { onWeb, systemParsers } from '../style/systemProps'
import { View } from '../View'
import { gridStyles, type GridStyleProps } from './Grid.styles'
import type { GridProps } from '@gild-ui/react-core/Grid/Grid.types'

// The columns of `layout`, the grid props and the flexbox props of a grid container are CSS grid's,
// the web's alone: a phone places the items in rows itself. The gaps are shared.
const GridRoot = styled(View, {
  name: 'Grid',
  label: 'grid',
  shouldForwardProp: gridShouldForwardProp,
  systemProps: [...onWeb([layoutGrid, grid, flexbox]), ...systemParsers([space])],
})<GridStyleProps>(gridStyles)

/**
 * Items on columns: CSS grid on the web, with View's style props and the grid's; on a phone, rows of
 * cells computed from the columns (`gridTemplateColumns`, or `layout`'s), each item's `span` and the
 * gaps, at the breakpoint the window is in. Its props are `@gild-ui/react`'s, with the root's `as` and
 * `ref`.
 */
export function Grid({
  children,
  style,
  className,
  ...rest
}: Readonly<GridProps & { as?: ElementType; ref?: Ref<HTMLDivElement> }>) {
  const { content, rowGap } = useGridTracks(rest, children)
  return (
    <GridRoot rowSpacing={rowGap} {...rest} {...mergeOverrides({ style, className })}>
      {content}
    </GridRoot>
  )
}
