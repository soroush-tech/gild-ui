'use client'

import type { ComponentType, ElementType } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { getAnchorRel } from '@gild-ui/core/utils'
import { linkShouldForwardProp } from '@gild-ui/shared/styles/Link'
import { useTheme } from '../engine/styleEngine'
import { styled } from '../style/styled'
import { Typography } from '../Typography'
import { linkStyles, type LinkStyleProps } from './Link.styles'
import type { LinkProps } from '../../../react/src/Link/Link.types'

const LinkRoot = styled(Typography, {
  name: 'Link',
  label: 'Link',
  shouldForwardProp: linkShouldForwardProp,
})<LinkStyleProps>(...linkStyles) as unknown as ComponentType<
  LinkProps & LinkStyleProps & { as?: ElementType }
>

/**
 * A text link: `Typography` as an anchor on the web, and a text that is a link to the screen reader on
 * a phone, where a press calls `onClick` and opens `href` in the system unless `onClick` prevented it
 * (an app's own navigation, as a router does on the web). In the theme's accent text colour,
 * underlined. Its props are `@gild-ui/react`'s.
 */
export function Link({
  underline,
  color,
  variant = 'inherit',
  target,
  rel,
  ...rest
}: Readonly<LinkProps>) {
  const theme = useTheme()
  return (
    <LinkRoot
      as="a"
      underline={underline ?? themeDefault(theme, 'linkUnderline', 'always')}
      color={color ?? themeDefault(theme, 'accentTextColor', 'primary')}
      variant={variant}
      target={target}
      rel={getAnchorRel(target, rel)}
      {...rest}
    />
  )
}
