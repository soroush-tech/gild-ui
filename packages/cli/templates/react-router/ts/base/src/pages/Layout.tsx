// @if tanstack-query
import { useState } from 'react'
// @endif
import { View } from '@gild-ui/react/View'
// @if tanstack-query
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
// @endif
import { Outlet } from 'react-router'
import { Header } from '../components/Header'
import { SchemeSwitch } from '../components/SchemeSwitch'
import { Providers } from '../theme/Providers'

/**
 * The frame every page renders in: the router draws the page in its Outlet, inside the app's
 * providers. The switch in the header chooses the theme, which the browser keeps.
 */
export function Layout() {
  // @if tanstack-query
  const [queryClient] = useState(() => new QueryClient())
  return (
    <QueryClientProvider client={queryClient}>
      <Providers>
        <Header>
          <SchemeSwitch />
        </Header>
        <View as="main" px={3} py={4}>
          <Outlet />
        </View>
      </Providers>
    </QueryClientProvider>
  )
  // @else
  return (
    <Providers>
      <Header>
        <SchemeSwitch />
      </Header>
      <View as="main" px={3} py={4}>
        <Outlet />
      </View>
    </Providers>
  )
  // @endif
}
