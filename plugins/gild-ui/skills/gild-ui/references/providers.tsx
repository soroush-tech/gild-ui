'use client'

// `components` holds functions, which cannot cross from the server to the browser, so the client
// side takes the themes from this module. It configures nothing: `setup()` does, in
// `instrumentation-client.ts` for the browser.
import { themes } from '@/theme'
import { Global } from '@gild-ui/react/Global'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import type { ReactNode } from 'react'
import { useScheme } from './scheme'

// `useScheme` is the `serverTheme` on the server and while the browser hydrates, then the chosen
// one: the provider renders the default first and the chosen one after, so the browser corrects the
// page once, with no hydration warning.
export default function Providers({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <ThemeProvider theme={themes[useScheme()]}>
      <Global
        styles={(theme) => ({
          '*, *::before, *::after': { boxSizing: 'border-box' },
          body: {
            margin: 0,
            fontFamily: theme.fonts.body,
            background: theme.background.primary,
            color: theme.text.initial,
          },
        })}
      />
      {children}
    </ThemeProvider>
  )
}
