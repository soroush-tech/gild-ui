import type { ReactNode } from 'react'
import type { SlotProps } from '#overrides'
import type { CardOwnProps, CardSlot } from '@gild-ui/shared/props/Card'
import type { PaperProps } from '../Paper/Paper.types'
import type { TypographyProps } from '../Typography/Typography.types'
import type { IconProps } from '../Icon/Icon.types'

export type {
  CardVariant,
  CardOwnerState,
  CardSlot,
  CardThemeConfig,
} from '@gild-ui/shared/props/Card'

export interface CardProps extends Omit<PaperProps, 'title'>, CardOwnProps {
  title?: string | ReactNode
  iconProps?: Omit<IconProps, 'name'>
  titleProps?: Omit<TypographyProps, 'children'>
  captionProps?: Omit<TypographyProps, 'children'>
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. The `root` is merged before `style` and `className`; `title`, `caption` and `icon` come after `titleProps`, `captionProps` and `iconProps`. */
  slotProps?: SlotProps<CardSlot>
}
