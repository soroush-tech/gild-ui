'use client'

import {
  skeletonShouldForwardProp,
  skeletonSystemProps,
  skeletonWaveSlices,
} from '@gild-ui/shared/styles/Skeleton'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import { BaseInline } from '../base/Inline'
import { BaseText } from '../base/Text'
import { mergeOverrides } from '../style/overrides'
import { styled, type ShouldForwardProp } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  skeletonContentStyles,
  skeletonLineStyles,
  skeletonMotion,
  skeletonReducedMotion,
  skeletonStyles,
  skeletonWaveSliceStyles,
  skeletonWaveStyles,
  type SkeletonWaveSliceStyleProps,
} from './Skeleton.styles'
import type { SkeletonProps } from '@gild-ui/react-core/Skeleton/Skeleton.types'

const rootShouldForwardProp: ShouldForwardProp = (prop, isAttribute) =>
  prop !== 'hasChildren' && skeletonShouldForwardProp(prop, isAttribute)

const SkeletonRoot = styled(BaseInline, {
  name: 'Skeleton',
  label: 'skeleton',
  shouldForwardProp: rootShouldForwardProp,
  systemProps: systemParsers(skeletonSystemProps),
})(...skeletonStyles)

// Sizes the skeleton to its children while keeping them unseen.
const SkeletonContent = styled(BaseInline, {
  name: 'Skeleton',
  slot: 'content',
  label: 'SkeletonContent',
})(skeletonContentStyles)

const SkeletonLine = styled(BaseText, { label: 'SkeletonLine' })(skeletonLineStyles)

const SkeletonWave = styled(BaseInline, { label: 'SkeletonWave' })(
  skeletonMotion,
  skeletonWaveStyles,
  skeletonReducedMotion
)

// `strength` is the slice's own: kept from the element.
const SkeletonWaveSlice = styled(BaseInline, {
  label: 'SkeletonWaveSlice',
  shouldForwardProp: createShouldForwardProp(['strength']),
})<SkeletonWaveSliceStyleProps>(skeletonWaveSliceStyles)

/** A space that is a line of text, and shows nothing. */
const NO_BREAK_SPACE = String.fromCodePoint(0xa0)

/**
 * A placeholder while content loads: the `text`, `circular` and `rectangular` shapes, a `pulse` or a
 * `wave` (or none), a size given or the size of its content. A `span` on the web, a view on a phone. Its
 * props are `@gild-ui/react`'s.
 */
export function Skeleton({
  variant = 'text',
  animation = 'pulse',
  width,
  height,
  children,
  className,
  style,
  slotProps,
  ...rest
}: Readonly<SkeletonProps>) {
  const hasChildren = children != null && children !== ''
  const isEmptyLine = !hasChildren && variant === 'text' && height === undefined
  return (
    <SkeletonRoot
      variant={variant}
      animation={animation}
      width={width}
      height={height}
      hasChildren={hasChildren}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {animation === 'wave' && (
        <SkeletonWave>
          {skeletonWaveSlices.map(({ key, strength }) => (
            <SkeletonWaveSlice key={key} strength={strength} />
          ))}
        </SkeletonWave>
      )}
      {hasChildren && (
        <SkeletonContent {...mergeOverrides(slotProps?.content)}>{children}</SkeletonContent>
      )}
      {isEmptyLine && <SkeletonLine>{NO_BREAK_SPACE}</SkeletonLine>}
    </SkeletonRoot>
  )
}
