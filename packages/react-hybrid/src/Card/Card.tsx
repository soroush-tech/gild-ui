'use client'

import type { ComponentType } from 'react'
import {
  CARD_CAPTION_PROPS,
  CARD_TITLE_PROPS,
  resolveCardVariant,
} from '@gild-ui/shared/styles/Card'
import { BaseView } from '../base'
import { useTheme } from '../engine/styleEngine'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { Icon } from '../Icon'
import { Paper } from '../Paper'
import { mergeOverrides, type SlotOverride, type StyleOverride } from '../style/overrides'
import { styled } from '../style/styled'
import { Typography } from '../Typography'
import { cardBracketStyles, cardVariantStyles, type CardBracketStyleProps } from './Card.styles'
import type { CardProps } from '../../../react/src/Card/Card.types'

type Props = Record<string, unknown>

const CardSurface = styled(Paper, {
  name: 'Card',
  label: 'CardSurface',
  shouldForwardProp: (prop) => prop !== 'variant',
})(cardVariantStyles) as unknown as ComponentType<Props>

// A bracket of `bracketBox`: a view on the corner, drawn after the content (a phone has no
// pseudo-element, so the web draws the same views).
const CardBracket = styled(BaseView, {
  label: 'CardBracket',
  shouldForwardProp: (prop) => prop !== 'corner',
})<CardBracketStyleProps>(cardBracketStyles) as unknown as ComponentType<Props>

// Named slots, so `theme.components.Card.styleOverrides.title`, `.caption` and `.icon` restyle them; the
// props of each come from `defaultProps.*Props`, the instance's `*Props` and `slotProps`.
const CardTitle = styled(Typography, {
  name: 'Card',
  slot: 'title',
  label: 'CardTitle',
})() as unknown as ComponentType<Props>
const CardCaption = styled(Typography, {
  name: 'Card',
  slot: 'caption',
  label: 'CardCaption',
})() as unknown as ComponentType<Props>
const CardIcon = styled(Icon, {
  name: 'Card',
  slot: 'icon',
  label: 'CardIcon',
})() as unknown as ComponentType<Props>

/** The props of a part with its slot's overrides: the slot's style and class come after the props'. */
const withSlot = (
  props: { style?: StyleOverride; className?: string } | undefined,
  slot: SlotOverride | undefined
): Props => ({
  ...props,
  ...mergeOverrides({ style: props?.style, className: props?.className }, slot),
})

/**
 * A Paper surface with an optional icon, an overline title and a caption above its content, in one of
 * three variants: `paper`, `bracketBox` (two corner brackets) and `interactive` (the secondary background
 * under the pointer). Its props are `@gild-ui/react`'s.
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
  const dp = useDefaultProps('Card')
  const variant = resolveCardVariant(useTheme(), variantProp, dp)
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
