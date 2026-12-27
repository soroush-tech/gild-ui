import { Linking } from 'react-native'
import { themeDefault } from '@gild-ui/core/theme'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { Typography } from '@gild-ui/react-core/Typography'
import type { LinkProps } from '@gild-ui/react-core/Link/Link.types'

// The phone's Link, over the same props as the web's: a text, a link to the screen reader, that opens
// its `href` in the system (`Linking.openURL`) on a press. An app's own navigation takes the press in
// `onClick` and calls `event.preventDefault()`, as a router does on the web: the address is then not
// opened. A phone has no hover: `underline="hover"` draws none, and the hover color and focus ring of
// the web have no phone form.
//
// The text is `Typography`'s, rendered as the Link's own element (`as`): a phone's view takes only the
// props a native view knows, so the underline is chosen by the element, one for each look.
const linkText = (textDecorationLine: 'underline' | 'none') =>
  styled('span', { name: 'Link', label: 'Link' })({ textDecorationLine })
const UnderlinedText = linkText('underline')
const PlainText = linkText('none')

export function Link({
  underline,
  color,
  variant = 'inherit',
  href,
  onClick,
  // A link opens in the system, whatever its target and rel.
  target: _target,
  rel: _rel,
  ...rest
}: Readonly<LinkProps>) {
  const theme = useTheme()
  return (
    <Typography
      as={
        (underline ?? themeDefault(theme, 'linkUnderline', 'always')) === 'always'
          ? UnderlinedText
          : PlainText
      }
      role="link"
      color={color ?? themeDefault(theme, 'accentTextColor', 'primary')}
      variant={variant}
      {...rest}
      onClick={(event) => {
        onClick?.(event)
        if (href !== undefined && !event.isDefaultPrevented()) void Linking.openURL(href)
      }}
    />
  )
}
