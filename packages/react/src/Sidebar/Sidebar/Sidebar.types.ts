import type { ElementType, ReactNode } from 'react'
import type { SlotProps } from '#overrides'
import type { SidebarOwnProps, SidebarSlot } from '@gild-ui/shared/props/Sidebar'
import type { FlexProps } from '../../Flex/Flex.types'

export type {
  SidebarOwnerState,
  SidebarSlot,
  SidebarThemeConfig,
} from '@gild-ui/shared/props/Sidebar'

export interface SidebarProps extends Omit<FlexProps, 'layout' | 'aria-label'>, SidebarOwnProps {
  /**
   * Rail contents - `SidebarItem`s, but any node composes (a sponsor logo,
   * a footer, dividers, ...). Items read the open state from `SidebarContext`.
   */
  children: ReactNode
  /**
   * The panel column's content, rendered in place - so it is in the server-rendered markup,
   * unlike the selected item's `children` under `hasPanel`, which are ported in on the client.
   * For a panel the page already knows, a navigation tree. Takes the place of `hasPanel`.
   */
  panel?: ReactNode
  /**
   * Props for the panel column - any `Flex` prop, plus `as` to change its
   * element. Overrides `panelWidth` and the derived `aria-label`; its `id` and
   * ref stay owned by the rail, which needs them as the port target and the
   * `aria-controls` anchor.
   */
  panelProps?: Omit<FlexProps, 'children' | 'id'> & { as?: ElementType }
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. The `style` and `className` props are the root's and win over `slotProps.root`. */
  slotProps?: SlotProps<SidebarSlot>
}
