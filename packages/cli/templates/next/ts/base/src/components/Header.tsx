import type { ReactNode } from 'react'
import { AppBar } from '@gild-ui/react/AppBar'
import { Flex } from '@gild-ui/react/Flex'
import { Typography } from '@gild-ui/react/Typography'
import { useTheme } from '@gild-ui/react/useTheme'
import { alpha } from '@gild-ui/core/utils'
import { RouterLink } from './RouterLink'

/**
 * The app bar on every page, a server component: the app's title, its links, and `children` at its
 * end. It sticks to the top as the page scrolls; on a phone, the links move to a row of their own.
 */
export function Header({ children }: { readonly children?: ReactNode }) {
  const theme = useTheme()
  return (
    <AppBar
      position="sticky"
      top={0}
      elevation={0}
      color="appBar"
      blur
      flexDirection="row"
      flexWrap="wrap"
      alignItems="center"
      justifyContent="space-between"
      gap={2}
      borderBottom={`1px solid ${alpha(theme.border.primary, 0.2)}`}
    >
      <Typography variant="h6" as="span">
        __TITLE__
      </Typography>
      <Flex
        as="nav"
        flexDirection="row"
        alignItems="center"
        gap={3}
        order={[1, 0]}
        width={['100%', 'auto']}
      >
        <RouterLink href="/" underline="hover">
          Home
        </RouterLink>
        <RouterLink href="/about" underline="hover">
          About
        </RouterLink>
        {/* @if sample-data */}
        <RouterLink href="/items" underline="hover">
          Items
        </RouterLink>
        {/* @endif */}
      </Flex>
      {children}
    </AppBar>
  )
}
