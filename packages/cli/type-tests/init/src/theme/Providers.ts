// Set up by Gild UI (@soroush.design/cli init). The app's root renders inside Providers.
import { createElement } from 'react'
import type { ReactNode } from 'react'
import { Global, ThemeProvider } from '@gild-ui/react'
import { globalStyles } from '@gild-ui/react/engine'
import themes from './themes.ts'

/** Gives every component its theme, and draws the page's base styles. */
export function Providers({
  children,
  scheme = 'light',
}: {
  readonly children?: ReactNode
  /** The theme to draw with, by its name in themes. */
  readonly scheme?: keyof typeof themes
}) {
  return createElement(
    ThemeProvider,
    { theme: themes[scheme] },
    createElement(Global, { styles: globalStyles }),
    children
  )
}
