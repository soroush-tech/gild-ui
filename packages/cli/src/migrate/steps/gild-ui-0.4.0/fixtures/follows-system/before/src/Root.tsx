import type { ReactNode } from 'react'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { ThemeScript } from '@gild-ui/react/ThemeScript'
import { useSwitchTheme } from '@gild-ui/react/useSwitchTheme'
import themes from './themes'

/** The switch, on when the page is dark. */
export function SchemeSwitch() {
  const [name, setTheme] = useSwitchTheme()
  const isDark = name === 'dark'
  if (name === undefined) return null
  return <button onClick={() => setTheme(isDark ? 'light' : 'dark')}>{isDark ? 'Dark' : 'Light'}</button>
}

export function Root({ children }: { readonly children: ReactNode }) {
  return (
    <>
      <ThemeScript names={['light', 'dark']} defaultTheme="system" />
      <ThemeProvider themes={themes} defaultTheme="system">
        <SchemeSwitch />
        {children}
      </ThemeProvider>
    </>
  )
}
