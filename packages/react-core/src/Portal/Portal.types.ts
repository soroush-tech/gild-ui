import type { ReactNode } from 'react'
import type { PortalOwnProps } from '@gild-ui/shared/props/Portal'

export interface PortalProps extends PortalOwnProps {
  /** Content to render into the container. */
  children: ReactNode
}
