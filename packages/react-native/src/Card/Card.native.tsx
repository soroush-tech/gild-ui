import {
  CARD_CAPTION_PROPS,
  CARD_TITLE_PROPS,
  resolveCardVariant,
} from '@gild-ui/shared/styles/Card'
import type { CardVariant } from '@gild-ui/shared/props/Card'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides, type SlotOverride, type StyleOverride } from '../platform/overrides'
import { styled } from '../../../react/src/style/styled'
import { useTheme } from '../../../react/src/styleEngine'
import { useDefaultProps } from '../../../react/src/theme/hooks/useDefaultProps'
import { Typography } from '../../../react/src/Typography'
import type { CardProps } from '../../../react/src/Card/Card.types'
import { Paper } from '../Paper'
import { Icon } from '../Icon'

// The phone's Card, over the same props as the web's: a Paper surface with its icon, title and caption
// above the content. A phone has no pseudo-elements: the two brackets of `bracketBox` are two views
// placed on its corners, after the content, so they draw over it. It has no hover either: `interactive`
// draws as `paper`.

const CardSurface = styled(Paper, {
  name: 'Card',
  label: 'CardSurface',
  shouldForwardProp: (prop) => prop !== 'variant',
})(({ variant }: { variant: CardVariant }) =>
  variant === 'bracketBox' ? { borderTopLeftRadius: 0, borderBottomRightRadius: 0 } : {}
)

// A bracket: two sides of a square of the theme's `space[1]`, in `border.primary`, on a corner.
const CardBracket = styled('div', {
  label: 'CardBracket',
  shouldForwardProp: (prop) => prop !== 'corner',
})(({ theme, corner }: { theme: StyleTheme; corner: 'start' | 'end' }) => {
  const side =
    corner === 'start'
      ? { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2 }
      : { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2 }
  return {
    position: 'absolute',
    width: theme.space[1],
    height: theme.space[1],
    borderColor: theme.border.primary,
    borderStyle: 'solid',
    pointerEvents: 'none',
    ...side,
  }
})

// Named slots so `theme.components.Card.styleOverrides.title/caption/icon` can
// restyle them; prop-level customization flows through `defaultProps.*Props`.
const CardTitle = styled(Typography, { name: 'Card', slot: 'title', label: 'CardTitle' })()
const CardCaption = styled(Typography, { name: 'Card', slot: 'caption', label: 'CardCaption' })()
const CardIcon = styled(Icon, { name: 'Card', slot: 'icon', label: 'CardIcon' })()

/** The props of a part with its slot's overrides, as an open record: the slot's style and class come after the props'. */
const withSlot = (
  props: { style?: StyleOverride; className?: string } | undefined,
  slot: SlotOverride | undefined
): Record<string, unknown> => ({
  ...props,
  ...mergeOverrides({ style: props?.style, className: props?.className }, slot),
})

/**
 * @description A Paper surface with an optional icon, an overline title and a caption above its
 * content, in one of three variants: `paper`, `bracketBox` (two corner brackets) and `interactive`
 * (which has no phone form of its hover, and draws as `paper`).
 */
export function Card({
  variant: variantProp,
  icon,
  title,
  caption,
  iconProps,
  titleProps,
  captionProps,
  flexDirection = 'column',
  children,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<CardProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('Card')
  const variant = resolveCardVariant(theme, variantProp, dp)
  return (
    <CardSurface
      variant={variant}
      flexDirection={flexDirection}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {icon !== undefined && (
        <CardIcon name={icon} {...dp.iconProps} {...withSlot(iconProps, slotProps?.icon)} />
      )}
      {title !== undefined &&
        (typeof title === 'string' ? (
          <CardTitle
            {...CARD_TITLE_PROPS}
            {...dp.titleProps}
            {...withSlot(titleProps, slotProps?.title)}
          >
            {title}
          </CardTitle>
        ) : (
          title
        ))}
      {caption !== undefined && (
        <CardCaption
          {...CARD_CAPTION_PROPS}
          {...dp.captionProps}
          {...withSlot(captionProps, slotProps?.caption)}
        >
          {caption}
        </CardCaption>
      )}
      {children}
      {variant === 'bracketBox' && (
        <>
          <CardBracket corner="start" aria-hidden />
          <CardBracket corner="end" aria-hidden />
        </>
      )}
    </CardSurface>
  )
}
