import type { MouseEvent, ReactNode } from 'react'
import type { StyleOverride } from '#overrides'
import type { TabScrollButtonOwnProps } from '@gild-ui/shared/props/TabScrollButton'

export type {
  TabScrollButtonOwnerState,
  TabScrollButtonSlot,
  TabScrollButtonThemeConfig,
  TabScrollDirection,
} from '@gild-ui/shared/props/TabScrollButton'

export interface TabScrollButtonProps extends TabScrollButtonOwnProps {
  /** Fired when it is pressed. In a `Tabs`, it scrolls the row by its visible size. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
  /** What it shows. Default: a chevron pointing the way it scrolls. */
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the button: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}
