'use client'

import type { ComponentType } from 'react'
import { space } from '@soroush.tech/styled-system'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  chipBodyShouldForwardProp,
  chipShouldForwardProp,
  resolveChip,
} from '@gild-ui/shared/styles/Chip'
import { BaseInline, BasePressable, BaseText, BaseView, TextScope, useKeyActions } from '../base'
import { useTheme } from '../engine/styleEngine'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { Icon } from '../Icon'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  chipAvatarStyles,
  chipBodyStyles,
  chipDeleteStyles,
  chipIconStyles,
  chipLabelStyles,
  chipRootStyles,
  chipTone,
  type ChipAvatarStyleProps,
  type ChipBodyStyleProps,
  type ChipStyleProps,
} from './Chip.styles'
import type { ChipProps } from '../../../react/src/Chip/Chip.types'

type Props = Record<string, unknown>

const ChipRoot = styled(BaseView, {
  name: 'Chip',
  label: 'Chip',
  shouldForwardProp: chipShouldForwardProp,
  systemProps: systemParsers([space]),
})<ChipStyleProps>(chipRootStyles) as unknown as ComponentType<Props>

// The body is the platform's pressable when the chip is clickable, and a box in the line otherwise: one
// look for both.
const bodyOptions = {
  name: 'Chip',
  slot: 'body',
  label: 'ChipBody',
  shouldForwardProp: chipBodyShouldForwardProp,
}
const ChipButton = styled(
  BasePressable,
  bodyOptions
)<ChipBodyStyleProps>(...chipBodyStyles) as unknown as ComponentType<Props>
const ChipBody = styled(
  BaseInline,
  bodyOptions
)<ChipBodyStyleProps>(...chipBodyStyles) as unknown as ComponentType<Props>

const ChipLabel = styled(BaseText, { name: 'Chip', slot: 'label', label: 'ChipLabel' })(
  chipLabelStyles
) as unknown as ComponentType<Props>

const ChipIconBox = styled(BaseInline, { name: 'Chip', slot: 'icon', label: 'ChipIcon' })(
  chipIconStyles
) as unknown as ComponentType<Props>

const ChipAvatar = styled(BaseInline, {
  name: 'Chip',
  slot: 'avatar',
  label: 'ChipAvatar',
  shouldForwardProp: (prop) => prop !== 'chipSize',
})<ChipAvatarStyleProps>(chipAvatarStyles) as unknown as ComponentType<Props>

const ChipDelete = styled(BasePressable, {
  name: 'Chip',
  slot: 'deleteIcon',
  label: 'ChipDeleteIcon',
})(...chipDeleteStyles) as unknown as ComponentType<Props>

/**
 * A compact tag: a label, an icon or an avatar, and, given `onClick`, a button, and, given `onDelete`, a
 * delete control. A clickable chip is one tab stop; a deletable one deletes through its control and
 * through Backspace and Delete on the web. Its text is the theme's `contrastText` on the colour. Its props
 * are `@gild-ui/react`'s.
 */
export function Chip({
  label,
  variant: variantProp,
  color: colorProp,
  size: sizeProp,
  shape: shapeProp,
  borderRadius: borderRadiusProp,
  icon,
  avatar,
  onClick,
  onDelete,
  deleteLabel: deleteLabelProp,
  disabled = false,
  className,
  style,
  slotProps,
  ...rest
}: Readonly<ChipProps>) {
  // `data-*` and `aria-*` name the chip: they go to its body, the element the user works.
  const [attributes, spaceProps] = splitAttributes(rest)
  const theme = useTheme()
  const dp = useDefaultProps('Chip')
  const { variant, color, size, shape, borderRadius, deleteLabel } = resolveChip(
    {
      variant: variantProp,
      color: colorProp,
      size: sizeProp,
      shape: shapeProp,
      borderRadius: borderRadiusProp,
      deleteLabel: deleteLabelProp,
    },
    dp
  )
  const isClickable = onClick !== undefined
  const isDeletable = onDelete !== undefined
  const Body = isClickable ? ChipButton : ChipBody
  const tone = chipTone(theme, variant, color)
  const { fontSize } = theme.sizes[size]

  // Backspace and Delete delete, on the web: a phone's views report no keys.
  const deleteKeys = useKeyActions(onDelete ? { Backspace: onDelete, Delete: onDelete } : {})

  return (
    <ChipRoot
      variant={variant}
      color={color}
      size={size}
      shape={shape}
      borderRadius={borderRadius}
      isDisabled={disabled}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <TextScope color={tone} fontSize={fontSize} lineHeight="base" fontFamily="body">
        <Body
          // A chip that only deletes still needs the focus, for the keys.
          tabIndex={!isClickable && isDeletable && !disabled ? 0 : undefined}
          disabled={isClickable ? disabled : undefined}
          isClickable={isClickable}
          onClick={onClick}
          {...deleteKeys}
          {...mergeOverrides(slotProps?.body)}
          {...attributes}
        >
          {avatar ? (
            <ChipAvatar chipSize={size} {...mergeOverrides(slotProps?.avatar)}>
              {avatar}
            </ChipAvatar>
          ) : null}
          {!avatar && icon ? (
            <ChipIconBox {...mergeOverrides(slotProps?.icon)}>{icon}</ChipIconBox>
          ) : null}
          <ChipLabel lines={1} {...mergeOverrides(slotProps?.label)}>
            {label}
          </ChipLabel>
        </Body>
        {isDeletable && (
          <ChipDelete
            tabIndex={-1}
            aria-label={deleteLabel}
            disabled={disabled}
            onClick={onDelete}
            {...mergeOverrides(slotProps?.deleteIcon)}
          >
            <Icon name="close" size={lengthInPoints(theme.fontSizes[fontSize])} color="inherit" />
          </ChipDelete>
        )}
      </TextScope>
    </ChipRoot>
  )
}
