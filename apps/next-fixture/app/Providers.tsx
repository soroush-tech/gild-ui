'use client'

// `components` holds functions, which cannot cross from the server, so the browser (and the server
// render of client components) take the themes from this module. It configures nothing: `setup`
// does, for the server, the build and the browser. As in the providers `@gild-ui/cli` writes, it
// takes ThemeProvider and Global from the root of the package, and draws the library's base styles.
import { themes } from './theme'
import { Global, ThemeProvider } from '@gild-ui/react'
import { globalStyles } from '@gild-ui/react/engine'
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
      <Global styles={globalStyles} />
      {children}
    </ThemeProvider>
  )
}
