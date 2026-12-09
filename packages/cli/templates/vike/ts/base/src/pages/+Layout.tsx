// @if !ssg && tanstack-query
import { useState, type ReactNode } from 'react'
// @else
import type { ReactNode } from 'react'
// @endif
import { View } from '@gild-ui/react/View'
// @if tanstack-query
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
// @endif
import { Header } from '../components/Header'
// @if !ssg
import { SchemeSwitch } from '../components/SchemeSwitch'
// @endif
import { Providers } from '../theme/Providers'

/**
// @if ssg
 * The frame every page renders in, inside the app's providers. A page has no JavaScript in the
 * browser, so it is drawn in the default scheme, which src/theme/Providers.ts sets.
// @else
 * The frame every page renders in, inside the app's providers. The switch in the header chooses
 * the theme: the browser keeps the choice, and the page's head applies it before the first paint.
// @endif
 */
export default function Layout({ children }: { readonly children: ReactNode }) {
  // @if tanstack-query
  const [queryClient] = useState(() => new QueryClient())
  // @endif
  // @if ssg
  return (
    <Providers>
      <Header />
      <View as="main" px={3} py={4}>
        {children}
      </View>
    </Providers>
  )
  // @elif tanstack-query
  return (
    <QueryClientProvider client={queryClient}>
      <Providers>
        <Header>
          <SchemeSwitch />
        </Header>
        <View as="main" px={3} py={4}>
          {children}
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
        {children}
      </View>
    </Providers>
  )
  // @endif
}
