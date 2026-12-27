import type { PressableProps } from 'react-native'
import { at, state } from '@umber-style/react-native'
import { space } from '@soroush.tech/styled-system'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { touchSlop } from '@gild-ui/shared/hybrid/touch'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import type { ChipColor, ChipVariant } from '@gild-ui/shared/props/Chip'
import {
  chipBodyShouldForwardProp,
  chipLine,
  chipRadius,
  chipShouldForwardProp,
  resolveChip,
  type ChipStyleProps,
} from '@gild-ui/shared/styles/Chip'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import type { ChipProps } from '@gild-ui/react-core/Chip/Chip.types'
import { Glyph } from '../Alert/Glyph'

// The phone's Chip, over the same props as the web's: a row of the platform `View` the size of its
// content, in the colors of the web's - its color's `main` filled, or its border and text. The body is
// a platform `Pressable` when the chip is clickable, and a `View` when it is not; the label is a `Text`
// on one line, cut at its end, in the chip's text, which a phone's text does not inherit. The delete
// control is a `Pressable` of its own, named by `deleteLabel`. A phone has no Backspace or Delete key
// to delete with, nor a tab order: the control is how a chip is deleted, by a finger or a screen reader.

/** The text of a chip: the contrast text on its color filled, else its accent. */
const textOf = (theme: Theme, variant: ChipVariant, color: ChipColor) => {
  if (variant === 'contained') return theme.palette[color].contrastText
  return color === 'default' ? theme.text.initial : theme.palette[color].main
}

const ChipRoot = styled('div', {
  name: 'Chip',
  label: 'Chip',
  shouldForwardProp: chipShouldForwardProp,
  systemProps: [space],
})<Omit<ChipStyleProps, 'theme'>>(({
  theme,
  variant,
  color,
  size,
  shape,
  borderRadius,
  isDisabled,
}: ChipStyleProps) => {
  const { paddingTop, paddingBottom, paddingLeft, paddingRight } = theme.sizes[size]
  return {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    borderRadius: chipRadius(theme, shape, borderRadius),
    paddingTop: theme.space[paddingTop],
    paddingBottom: theme.space[paddingBottom],
    paddingLeft: theme.space[paddingLeft],
    paddingRight: theme.space[paddingRight],
    gap: theme.space[1],
    // Every variant has the same thin border - a filled chip's is its fill - so a chip that turns
    // filled when selected keeps its size.
    borderWidth: theme.borderWidths.thin,
    borderStyle: 'solid',
    ...(variant === 'contained'
      ? { backgroundColor: theme.palette[color].main, borderColor: theme.palette[color].main }
      : { backgroundColor: 'transparent', borderColor: chipLine(theme, variant, color) }),
    ...(isDisabled && { opacity: 0.5, pointerEvents: 'none' }),
  }
})

const ChipBody = styled('button', {
  name: 'Chip',
  slot: 'body',
  label: 'ChipBody',
  shouldForwardProp: chipBodyShouldForwardProp,
})<{ isClickable: boolean }>(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.space[1],
  minWidth: 0,
  flexShrink: 1,
}))

const ChipLabel = styled('span', {
  name: 'Chip',
  slot: 'label',
  label: 'ChipLabel',
  shouldForwardProp: (prop) => prop !== 'tone' && prop !== 'fontSize',
})<{ tone: string; fontSize: number; numberOfLines: number; ellipsizeMode: 'tail' }>(
  ({ tone, fontSize }: { tone: string; fontSize: number }) => ({
    flexShrink: 1,
    color: tone,
    fontSize,
    lineHeight: fontSize * 1.5,
  })
)

const ChipIconBox = styled('div', { name: 'Chip', slot: 'icon', label: 'ChipIcon' })({
  flexShrink: 0,
})

const ChipAvatar = styled('div', {
  name: 'Chip',
  slot: 'avatar',
  label: 'ChipAvatar',
  shouldForwardProp: (prop) => prop !== 'fontSize',
})(({ fontSize }: { fontSize: number }) => ({ flexShrink: 0, marginStart: -0.25 * fontSize }))

const ChipDelete = styled('button', {
  name: 'Chip',
  slot: 'deleteIcon',
  label: 'ChipDeleteIcon',
})<Pick<PressableProps, 'hitSlop'>>({
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 9999,
  opacity: 0.7,
  ...at(state('pressed'), { opacity: 1 }),
})

/**
 * @description A compact tag: a label, an icon or an avatar, and - given `onClick` - a button, and
 * - given `onDelete` - a delete control. Its text is the theme's `contrastText` on the color, so its
 * contrast is the theme's.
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
  const tone = textOf(theme, variant, color)
  const fontSize = lengthInPoints(theme.fontSizes[theme.sizes[size].fontSize])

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
        as={isClickable ? 'button' : 'div'}
        role={isClickable ? 'button' : undefined}
        disabled={isClickable ? disabled : undefined}
        isClickable={isClickable}
        onClick={onClick}
        {...mergeOverrides(slotProps?.body)}
        {...attributes}
      >
        {avatar ? (
          <ChipAvatar fontSize={fontSize} {...mergeOverrides(slotProps?.avatar)}>
            {avatar}
          </ChipAvatar>
        ) : null}
        {!avatar && icon ? (
          <ChipIconBox {...mergeOverrides(slotProps?.icon)}>{icon}</ChipIconBox>
        ) : null}
        <ChipLabel
          tone={tone}
          fontSize={fontSize}
          numberOfLines={1}
          ellipsizeMode="tail"
          {...mergeOverrides(slotProps?.label)}
        >
          {label}
        </ChipLabel>
      </ChipBody>
      {onDelete && (
        <ChipDelete
          role="button"
          aria-label={deleteLabel}
          disabled={disabled}
          // Its glyph is the text's size: the press is felt round it, a fingertip each way.
          hitSlop={touchSlop(fontSize)}
          onClick={onDelete}
          {...mergeOverrides(slotProps?.deleteIcon)}
        >
          <Glyph name="close" size={fontSize} color={tone} />
        </ChipDelete>
      )}
    </ChipRoot>
  )
}
