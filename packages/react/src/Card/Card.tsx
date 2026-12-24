import { styled } from '@gild-ui/react-core/style/styled'
import {
  CARD_CAPTION_PROPS,
  CARD_TITLE_PROPS,
  cardVariantStyles,
  resolveCardVariant,
} from '@gild-ui/shared/styles/Card'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { Paper } from '../Paper'
import { Typography, type TypographyProps } from '@gild-ui/react-core/Typography'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import type { CardProps, CardVariant } from '@gild-ui/react-core/Card/Card.types'
import { Icon, type IconProps } from '../Icon'

const CardSurface = styled(Paper, { name: 'Card', label: 'CardSurface' })<{
  variant?: CardVariant
}>(cardVariantStyles)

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
        <CardIcon name={icon} {...dp.iconProps} {...iconProps} {...slotProps?.icon} />
      )}
      {title !== undefined &&
        (typeof title === 'string' ? (
          <CardTitle {...CARD_TITLE_PROPS} {...dp.titleProps} {...titleProps} {...slotProps?.title}>
            {title}
          </CardTitle>
        ) : (
          title
        ))}
      {caption !== undefined && (
        <CardCaption
          {...CARD_CAPTION_PROPS}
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
