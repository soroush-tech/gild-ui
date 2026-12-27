'use client'

import type { KeyboardEvent } from 'react'
import { space } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  chipAvatarStyles,
  chipBodyShouldForwardProp,
  chipBodyStyles,
  chipDeleteStyles,
  chipIconStyles,
  chipLabelStyles,
  chipRootStyles,
  chipShouldForwardProp,
  isChipDeleteKey,
  resolveChip,
  type ChipStyleProps,
} from '@gild-ui/shared/styles/Chip'
import type { ChipProps } from '@gild-ui/react-core/Chip/Chip.types'
import { Icon } from '../Icon'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'

const ChipRoot = styled('div', {
  name: 'Chip',
  label: 'Chip',
  shouldForwardProp: chipShouldForwardProp,
  systemProps: [space],
})<Omit<ChipStyleProps, 'theme'>>(chipRootStyles)

const ChipBody = styled('button', {
  name: 'Chip',
  slot: 'body',
  label: 'ChipBody',
  shouldForwardProp: chipBodyShouldForwardProp,
})<{ isClickable: boolean }>(chipBodyStyles)

const ChipLabel = styled('span', {
  name: 'Chip',
  slot: 'label',
  label: 'ChipLabel',
})(chipLabelStyles)

const ChipIconBox = styled('span', {
  name: 'Chip',
  slot: 'icon',
  label: 'ChipIcon',
})(chipIconStyles)

const ChipAvatar = styled('span', {
  name: 'Chip',
  slot: 'avatar',
  label: 'ChipAvatar',
})(chipAvatarStyles)

const ChipDelete = styled('button', {
  name: 'Chip',
  slot: 'deleteIcon',
  label: 'ChipDeleteIcon',
})(chipDeleteStyles)

/**
 * @description A compact tag: a label, an icon or an avatar, and - given `onClick` - a button, and
 * - given `onDelete` - a delete control. A clickable chip is one tab stop; a deletable one deletes
 * through its control and through Backspace and Delete, so the control itself is out of the tab
 * order. Its text is the theme's `contrastText` on the color, so its contrast is the theme's.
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

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isDeletable || !isChipDeleteKey(event.key)) return
    event.preventDefault()
    onDelete(event)
  }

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
      <ChipBody
        as={isClickable ? 'button' : 'span'}
        type={isClickable ? 'button' : undefined}
        // A chip that only deletes still needs the focus, for the keys.
        tabIndex={!isClickable && isDeletable && !disabled ? 0 : undefined}
        disabled={isClickable ? disabled : undefined}
        isClickable={isClickable}
        onClick={onClick}
        onKeyDown={handleKeyDown}
        {...slotProps?.body}
        {...attributes}
      >
        {avatar ? <ChipAvatar {...slotProps?.avatar}>{avatar}</ChipAvatar> : null}
        {!avatar && icon ? <ChipIconBox {...slotProps?.icon}>{icon}</ChipIconBox> : null}
        <ChipLabel {...slotProps?.label}>{label}</ChipLabel>
      </ChipBody>
      {isDeletable && (
        <ChipDelete
          type="button"
          tabIndex={-1}
          aria-label={deleteLabel}
          disabled={disabled}
          onClick={onDelete}
          {...slotProps?.deleteIcon}
        >
          <Icon name="close" size="1em" color="inherit" />
        </ChipDelete>
      )}
    </ChipRoot>
  )
}
