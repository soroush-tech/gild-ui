import { useState, type ReactNode } from 'react'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { dark, light } from './themes'

// The site starts dark; the switch is the app's own state.
export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(true)
  return (
    <ThemeProvider theme={isDark ? dark : light}>
      <button onClick={() => setIsDark(!isDark)}>mode</button>
      {children}
    </ThemeProvider>
  )
}
