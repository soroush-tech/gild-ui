import { type ComponentType, type ElementType } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { Typography } from '@gild-ui/react-core/Typography'
import { themeDefault } from '@gild-ui/core/theme'
import { getAnchorRel } from '@gild-ui/core/utils'
import { linkShouldForwardProp, linkStyles } from '@gild-ui/shared/styles/Link'
import type { LinkProps } from '@gild-ui/react-core/Link/Link.types'

const LinkBase = styled(Typography as ComponentType<LinkProps & { as?: ElementType }>, {
  name: 'Link',
  label: 'Link',
  shouldForwardProp: linkShouldForwardProp,
})<LinkProps>(...linkStyles)

export function Link({
  underline: underlineProp,
  color,
  variant = 'inherit',
  target,
  rel,
  ...rest
}: Readonly<LinkProps>) {
  const theme = useTheme()
  const underline = underlineProp ?? themeDefault(theme, 'linkUnderline', 'always')
  return (
    <LinkBase
      as="a"
      underline={underline}
      color={color ?? themeDefault(theme, 'accentTextColor', 'primary')}
      variant={variant}
      target={target}
      rel={getAnchorRel(target, rel)}
      {...rest}
    />
  )
}
