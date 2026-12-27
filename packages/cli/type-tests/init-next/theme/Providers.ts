// Set up by Gild UI (@gild-ui/cli init). The app's root renders inside Providers.
'use client'

import { createElement } from 'react'
import type { ReactNode } from 'react'
import { Global, ThemeProvider, type ThemeSetProviderProps } from '@gild-ui/react'
import { globalStyles } from '@gild-ui/react/engine'
import themes from './themes'

/**
 * Gives every component its theme, and draws the page's base styles. Every theme is on the page:
 * useSwitchTheme() chooses one, and the browser keeps the choice.
 */
export function Providers({
  children,
  defaultTheme = 'light',
}: {
  readonly children?: ReactNode
  /** The theme shown while none is chosen: its name in themes, or 'system' to follow the system. */
  readonly defaultTheme?: ThemeSetProviderProps<typeof themes>['defaultTheme']
}) {
  return createElement<ThemeSetProviderProps<typeof themes>>(
    ThemeProvider,
    { themes, defaultTheme },
    createElement(Global, { styles: globalStyles }),
    children
  )
}
