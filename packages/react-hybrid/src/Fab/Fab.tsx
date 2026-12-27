'use client'

import type { ComponentProps, ReactNode } from 'react'
import {
  fabLabelShouldForwardProp,
  fabShouldForwardProp,
  fabSystemProps,
} from '@gild-ui/shared/styles/Fab'
import { BaseInline, select } from '../base'
import { ButtonFrame } from '../Button/ButtonFrame'
import { ButtonLabel, ButtonRoot } from '../Button/buttonParts'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  fabIconContentStyles,
  fabLabelStyles,
  fabLabelTextStyles,
  fabRootStyles,
  type FabLabelStyleProps,
  type FabStyleProps,
} from './Fab.styles'
import type { FabProps } from '@gild-ui/react-core/Fab/Fab.types'

const FabRoot = styled(ButtonRoot, {
  name: 'Fab',
  label: 'Fab',
  shouldForwardProp: fabShouldForwardProp,
  systemProps: systemParsers(fabSystemProps),
})<FabStyleProps>(...fabRootStyles)

const FabLabel = styled(BaseInline, {
  name: 'Fab',
  slot: 'label',
  label: 'FabLabel',
  shouldForwardProp: fabLabelShouldForwardProp,
})<FabLabelStyleProps>(fabLabelStyles)

// Button's label, which takes the type of a button's text on a phone, cut to one line.
const FabLabelText = styled(ButtonLabel, {
  name: 'Fab',
  slot: 'labelText',
  label: 'FabLabelText',
})(fabLabelTextStyles)

/** The label part of an extended fab: its text, on one line. */
const FabText = (props: ComponentProps<typeof ButtonLabel>) => <FabLabelText lines={1} {...props} />

const FabIconContent = styled(BaseInline, { label: 'FabIconContent' })(fabIconContentStyles)

/**
 * The label part of a circular fab's icon: the label on the web; on a phone a centred view, not a text, in
 * which iOS would set the icon on the baseline. Text - a character or a number - stays in the label.
 */
const FabIcon = (props: ComponentProps<typeof ButtonLabel>) =>
  select({
    web: <ButtonLabel {...props} />,
    native: <FabIconContent>{props.children}</FabIconContent>,
  })

const isText = (node: unknown) => typeof node === 'string' || typeof node === 'number'

/**
 * A floating action button: the one main action of a page, circular (its icon) or extended, a pill
 * with a label, which `isCollapsed` draws as a circle. It is a contained `Button` raised on a shadow,
 * with its press, focus ring and disabled look. Where it floats is the page's: no position is built in.
 * A circular fab must be named (`aria-label` or `aria-labelledby`). Its props are `@gild-ui/react`'s.
 */
export function Fab({
  variant: variantProp,
  color,
  size,
  startIcon,
  isCollapsed = false,
  slotProps,
  ...rest
}: Readonly<FabProps>) {
  const dp = useDefaultProps('Fab')
  const variant = variantProp ?? dp.variant ?? 'circular'
  const isExtended = variant === 'extended'
  const isFolded = isExtended && isCollapsed
  const around = (label: ReactNode) => (
    <FabLabel isCollapsed={isCollapsed} {...mergeOverrides(slotProps?.label)}>
      {label}
    </FabLabel>
  )
  return (
    <ButtonFrame
      root={FabRoot}
      rootProps={{ fabVariant: variant, isCollapsed: isFolded }}
      variant="contained"
      color={color ?? dp.color ?? 'primary'}
      size={size ?? dp.size ?? 'md'}
      startIcon={isExtended ? startIcon : undefined}
      // The room between the icon and the label is the label's own, so it collapses with it.
      gap={isExtended ? 0 : undefined}
      {...(isExtended && { label: FabText, around })}
      {...(!isExtended && !isText(rest.children) && { label: FabIcon })}
      slotProps={{ root: slotProps?.root, label: isExtended ? slotProps?.labelText : undefined }}
      {...rest}
    />
  )
}
