import type { AnchorHTMLAttributes, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { NavLinkOwnProps, NavLinkSlot } from '@gild-ui/shared/props/NavLink'

export type {
  NavLinkOwnerState,
  NavLinkSlot,
  NavLinkThemeConfig,
} from '@gild-ui/shared/props/NavLink'

export interface NavLinkProps
  extends
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'color' | 'style' | 'href'>,
    NavLinkOwnProps {
  /** The name of the page. */
  children: ReactNode
  /** A short note beside the name - a version, a count. */
  note?: ReactNode
  /** Overrides the CSS of the link: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<NavLinkSlot>
}
