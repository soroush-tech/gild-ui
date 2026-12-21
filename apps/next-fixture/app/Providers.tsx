'use client'

// `components` holds functions, which cannot cross from the server, so the browser (and the server
// render of client components) take the themes from this module. It configures nothing: `setup`
// does, for the server, the build and the browser.
import { themes } from './theme'
import { Global } from '@gild-ui/react/Global'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { useEffect, type ReactNode } from 'react'

// Every theme is on the page, keyed by `data-theme` on `<html>`, which `ThemeScript` in the head sets
// to the stored choice before the first paint: the server's HTML and the hydration need no correction.
export function Providers({ children }: Readonly<{ children: ReactNode }>) {
  // Set once React has hydrated the page, after it has reported any mismatch: what the hydration test
  // of `next dev` waits for.
  useEffect(() => {
    document.documentElement.dataset.hydrated = ''
  }, [])
  return (
    <ThemeProvider themes={themes} defaultTheme="light">
      <Global styles={(theme) => ({ body: { margin: 0, background: theme.background.primary } })} />
      {children}
    </ThemeProvider>
  )
}
