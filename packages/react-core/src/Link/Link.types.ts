import type { AnchorHTMLAttributes } from 'react'
import type { TypographyProps } from '../Typography/Typography.types'
import type { LinkOwnProps } from '@gild-ui/shared/props/Link'

export type {
  LinkOwnerState,
  LinkSlot,
  LinkThemeConfig,
  LinkUnderline,
} from '@gild-ui/shared/props/Link'

export interface LinkProps
  extends
    Omit<TypographyProps, 'as'>,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof Omit<TypographyProps, 'as'>>,
    LinkOwnProps {}
