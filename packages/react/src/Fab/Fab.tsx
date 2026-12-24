import { forwardRef, type ForwardedRef } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { Button } from '../Button'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import type { FabVariant } from '@gild-ui/shared/props/Fab'
import type { FabProps } from '@gild-ui/react-core/Fab/Fab.types'
import {
  fabLabelShouldForwardProp,
  fabLabelStyles,
  fabLabelTextStyles,
  fabRootStyles,
  fabShouldForwardProp,
  fabSystemProps,
} from '@gild-ui/shared/styles/Fab'

export type { FabProps } from '@gild-ui/react-core/Fab/Fab.types'

interface RootStyle {
  fabVariant: FabVariant
  isCollapsed: boolean
}

const FabRoot = styled(Button, {
  name: 'Fab',
  label: 'Fab',
  shouldForwardProp: fabShouldForwardProp,
  systemProps: fabSystemProps,
})<RootStyle>(fabRootStyles)

const FabLabel = styled('span', {
  name: 'Fab',
  slot: 'label',
  label: 'FabLabel',
  shouldForwardProp: fabLabelShouldForwardProp,
})<{ isCollapsed: boolean }>(fabLabelStyles)

const FabLabelText = styled('span', {
  name: 'Fab',
  slot: 'labelText',
  label: 'FabLabelText',
})(fabLabelTextStyles)

/**
 * @description A floating action button: the one main action of a page, circular - its icon - or
 * extended, a pill with a label. It is a `Button`, with its focus ring, press state and disabled
 * behavior, raised on a shadow that lifts on hover and moves with `theme.transitions` (and not at
 * all under `prefers-reduced-motion`). Its touch target is at least `theme.space[6]` square however
 * small the fab. An extended fab keeps its label on one line, with the icon a `theme.space[1.5]`
 * before it, and `isCollapsed` draws it as a circle - the label moving out over `theme.transitions`. Margin and padding are `theme.space` keys, as everywhere. Where it floats is the
 * page's: no position is built in. A fab with no text - a circular one - must be named:
 * `aria-label` or `aria-labelledby`.
 */
export const Fab = forwardRef<HTMLButtonElement, FabProps>(function Fab(
  {
    variant: variantProp,
    color,
    size,
    startIcon,
    isCollapsed = false,
    children,
    style,
    className,
    slotProps,
    ...rest
  }: Readonly<FabProps>,
  ref: ForwardedRef<HTMLButtonElement>
) {
  const dp = useDefaultProps('Fab')
  const variant = variantProp ?? dp.variant ?? 'circular'
  const isExtended = variant === 'extended'
  return (
    <FabRoot
      fabVariant={variant}
      isCollapsed={isExtended && isCollapsed}
      variant="contained"
      color={color ?? dp.color ?? 'primary'}
      size={size ?? dp.size ?? 'md'}
      startIcon={isExtended ? startIcon : undefined}
      // The room between the icon and the label is the label's own, so it collapses with it.
      gap={isExtended ? 0 : undefined}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
      ref={ref}
    >
      {isExtended ? (
        <FabLabel isCollapsed={isCollapsed} {...slotProps?.label}>
          <FabLabelText data-fab-label="" {...slotProps?.labelText}>
            {children}
          </FabLabelText>
        </FabLabel>
      ) : (
        children
      )}
    </FabRoot>
  )
})
