'use client'

// `components` holds functions, which cannot cross from the server, so the browser (and the server
// render of client components) take the themes from this module. It configures nothing: `setup`
// does, for the server, the build and the browser.
import { themes } from './theme'
import { Global } from '@gild-ui/react/Global'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import type { ReactNode } from 'react'
import { useScheme } from './scheme'

// `useScheme` is the default theme on the server and while the browser hydrates, then the stored
// one: the provider renders the default theme first and the stored one after, so the browser
// corrects the page once, with no hydration warning.
export function Providers({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <ThemeProvider theme={themes[useScheme()]}>
      <Global styles={(theme) => ({ body: { margin: 0, background: theme.background.primary } })} />
      {children}
    </ThemeProvider>
  )
}
