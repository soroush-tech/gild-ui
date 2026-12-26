import NextLink from 'next/link'
import { alpha } from '@gild-ui/core/utils'
import { Paper } from '@gild-ui/react/Paper'
import { Typography } from '@gild-ui/react/Typography'
import { useTheme } from '@gild-ui/react/useTheme'
import { View } from '@gild-ui/react/View'

// A server component that reads the theme, as the header of the app `@gild-ui/cli create` writes
// does: `useTheme()` is the theme setup() configured, its colors the CSS variables of the page's theme.
export default function OtherPage() {
  const theme = useTheme()
  return (
    <View as="main" p={4}>
      <Typography
        variant="h3"
        borderBottom={`1px solid ${alpha(theme.border.primary, 0.2)}`}
        data-testid="other-title"
      >
        Other page
      </Typography>
      <Paper p={3} data-testid="other-paper">
        <Typography color="primary">Another server component page.</Typography>
      </Paper>
      <NextLink href="/" data-testid="to-home">
        Home
      </NextLink>
    </View>
  )
}
