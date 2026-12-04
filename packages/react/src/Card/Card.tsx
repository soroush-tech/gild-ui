import { type ReactNode } from 'react'
import { styled } from '../style/styled'
import { type StyleTheme, type CSSObject } from '../theme/themes'
import { themeDefault } from '@gild-ui/core/theme'
import { useDefaultProps } from '../theme/hooks/useDefaultProps'
import { useTheme } from '../styleEngine'
import { Paper, type PaperProps } from '../Paper'
import { Typography, type TypographyProps } from '../Typography'
import { mergeOverrides, type SlotProps } from '#overrides'
import type { CardSlot } from './Card.types'
import { Icon, type IconName, type IconProps } from '../Icon'

export type CardVariant = 'paper' | 'bracketBox' | 'interactive'

// Per-variant CSS that styled-system props can't express. Raw theme function so
// theme tokens resolve directly and the styling is gated on `variant`.
const variantStyle = ({
  theme,
  variant,
}: {
  theme?: StyleTheme
  variant?: CardVariant
}): CSSObject => {
  // bracketBox: square top-left / bottom-right corners with bracket pseudo-elements.
  if (variant === 'bracketBox') {
    const corner = `2px solid ${theme?.border.primary}`
    const size = theme?.space[1]
    return {
      position: 'relative',
      borderTopLeftRadius: 0,
      borderBottomRightRadius: 0,
      '&::before, &::after': { content: '""', position: 'absolute', width: size, height: size },
      '&::before': { top: 0, left: 0, borderTop: corner, borderLeft: corner },
      '&::after': { bottom: 0, right: 0, borderBottom: corner, borderRight: corner },
    }
  }
  // interactive: hover fills the surface with the secondary background.
  if (variant === 'interactive') {
    return {
      '&:hover': { backgroundColor: theme?.background.secondary },
    }
  }
  return {}
}

const CardSurface = styled(Paper, { name: 'Card', label: 'CardSurface' })<{
  variant?: CardVariant
}>(variantStyle)

// Named slots so `theme.components.Card.styleOverrides.title/caption/icon` can
// restyle them; prop-level customization flows through `defaultProps.*Props`.
const CardTitle = styled(Typography, {
  name: 'Card',
  slot: 'title',
  label: 'CardTitle',
})<TypographyProps>()
const CardCaption = styled(Typography, {
  name: 'Card',
  slot: 'caption',
  label: 'CardCaption',
})<TypographyProps>()
const CardIcon = styled(Icon, { name: 'Card', slot: 'icon', label: 'CardIcon' })<IconProps>()

export interface CardProps extends Omit<PaperProps, 'title'> {
  variant?: CardVariant
  icon?: IconName
  title?: string | ReactNode
  caption?: string
  iconProps?: Omit<IconProps, 'name'>
  titleProps?: Omit<TypographyProps, 'children'>
  captionProps?: Omit<TypographyProps, 'children'>
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. The `root` is merged before `style` and `className`; `title`, `caption` and `icon` come after `titleProps`, `captionProps` and `iconProps`. */
  slotProps?: SlotProps<CardSlot>
}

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
  const variant = variantProp ?? dp.variant ?? themeDefault(theme, 'cardVariant', 'paper')
  return (
    <CardSurface
      variant={variant}
      flexDirection={flexDirection}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {icon !== undefined && (
        <CardIcon name={icon} {...dp.iconProps} {...iconProps} {...slotProps?.icon} />
      )}
      {title !== undefined &&
        (typeof title === 'string' ? (
          <CardTitle
            variant="overline"
            color="primary"
            fontFamily="mono"
            mb={1}
            {...dp.titleProps}
            {...titleProps}
            {...slotProps?.title}
          >
            {title}
          </CardTitle>
        ) : (
          title
        ))}
      {caption !== undefined && (
        <CardCaption
          variant="caption"
          color="secondary"
          mb={5}
          {...dp.captionProps}
          {...captionProps}
          {...slotProps?.caption}
        >
          {caption}
        </CardCaption>
      )}
      {children}
    </CardSurface>
  )
}
