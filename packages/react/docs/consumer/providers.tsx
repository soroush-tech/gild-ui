'use client'

// `components` holds functions, which cannot cross from the server to the browser, so the client
// side takes the themes from this module. It configures nothing: `setup()` does, in
// `instrumentation-client.ts` for the browser.
import { themes } from '@/theme'
import { Global } from '@gild-ui/react/Global'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import type { ReactNode } from 'react'

// Every theme is on the page, keyed by `data-theme` on `<html>`, which `ThemeScript` in the root
// layout sets to the visitor's choice before the first paint: the server's HTML is right for every
// visitor, and `useSwitchTheme()` switches it.
export default function Providers({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <ThemeProvider themes={themes} defaultTheme="light">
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
