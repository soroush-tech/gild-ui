import { styled } from '../style/styled'
import { mergeOverrides } from '#overrides'
import {
  skeletonContentStyles,
  skeletonShouldForwardProp,
  skeletonStyles,
  skeletonSystemProps,
  skeletonWidth,
} from '@gild-ui/shared/styles/Skeleton'
import type { SkeletonProps } from './Skeleton.types'

const SkeletonRoot = styled('span', {
  name: 'Skeleton',
  label: 'skeleton',
  shouldForwardProp: skeletonShouldForwardProp,
  systemProps: skeletonSystemProps,
})<SkeletonProps>(...skeletonStyles)

// Sizes the skeleton to its children while keeping them invisible.
const HiddenContent = styled('span', {
  name: 'Skeleton',
  slot: 'content',
  label: 'SkeletonContent',
})(skeletonContentStyles)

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

  return (
    <SkeletonRoot
      variant={variant}
      animation={animation}
      width={skeletonWidth(width, hasChildren)}
      height={height}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {hasChildren ? <HiddenContent {...slotProps?.content}>{children}</HiddenContent> : null}
    </SkeletonRoot>
  )
}
