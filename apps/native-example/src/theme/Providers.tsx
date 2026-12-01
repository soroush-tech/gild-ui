// The app's root renders inside Providers. The theme is the one the app is in now.
import type { ReactNode } from 'react'
import { ThemeProvider } from '@gild-ui/react-native/ThemeProvider'
import themes from './themes'

/** Gives every component its theme. */
export function Providers({
  theme = themes.light,
  children,
}: {
  readonly theme?: (typeof themes)[keyof typeof themes]
  readonly children?: ReactNode
}) {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>
}
