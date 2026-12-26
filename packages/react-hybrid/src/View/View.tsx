'use client'

import { viewShouldForwardProp, viewSystemProps } from '@gild-ui/shared/styles/View'
import { BaseView } from '../base'
import { styled, type StyledRoot } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import type { ViewProps } from '@gild-ui/react-core/View/View.types'

const ViewRoot = styled(BaseView, {
  name: 'View',
  label: 'View',
  shouldForwardProp: viewShouldForwardProp,
  systemProps: systemParsers(viewSystemProps),
})<Omit<ViewProps, 'style'>>()

/**
 * The base box of every layout: a `div` on the web and the platform's view on a phone, with the style
 * props (`p`, `bg`, `width`, ...) read against the theme. Its props are `@gild-ui/react`'s.
 */
export const View: StyledRoot<ViewProps> = ViewRoot
