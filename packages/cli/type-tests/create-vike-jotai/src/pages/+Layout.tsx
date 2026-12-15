import { useState, type ReactNode } from 'react'
import { View } from '@gild-ui/react/View'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Header } from '../components/Header'
import { SchemeSwitch } from '../components/SchemeSwitch'
import { Providers } from '../theme/Providers'

/**
 * The frame every page renders in, inside the app's providers. The switch in the header chooses
 * the theme: the browser keeps the choice, and the page's head applies it before the first paint.
 */
export default function Layout({ children }: { readonly children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())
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
}
