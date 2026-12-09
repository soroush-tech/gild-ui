// Set up by Gild UI (@soroush.design/cli init). The app's root renders inside Providers.
import { createElement } from 'react'
import type { ReactNode } from 'react'
import {
  Global,
  PortalHost,
  ThemeProvider,
  ThemeScript,
  type ThemeSetProviderProps,
} from '@gild-ui/react-hybrid'
import { globalStyles } from '@gild-ui/react-hybrid/engine'
import themes from './themes'

/**
 * Gives every component its theme, on the web and on a phone. Every theme is in the app:
 * useSwitchTheme() chooses one. On the web the browser keeps the choice, ThemeScript puts it on a
 * page rendered ahead before its first paint, and Global draws the page's base styles; on a phone
 * both render nothing, and PortalHost is the layer the overlays (Modal, Menu, Tooltip) open in.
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
    createElement(ThemeScript, { names: Object.keys(themes), defaultTheme }),
    createElement(Global, { styles: globalStyles }),
    createElement(PortalHost, null, children)
  )
}
