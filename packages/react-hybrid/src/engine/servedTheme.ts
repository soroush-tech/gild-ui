import { useSyncExternalStore } from 'react'
import { getEngine } from '@umber-style/react'
import type { Theme } from '@gild-ui/shared/theme/themes'
import type { UseServedTheme, WarnIfUnconfigured } from './types'

// The server never knows which theme the browser chose, so the outermost provider renders the app's
// default theme (the `serverTheme` given to `configure`) on the server and while the browser hydrates
// (the same HTML, no mismatch), and the theme it was given right after: the browser corrects the page
// once. A provider inside another one renders its own theme at all times.
const subscribeNever = () => () => {}

/** The theme given to `configure` while the outermost provider is served and hydrated; else `undefined`. */
export const useServedTheme: UseServedTheme = (isNested) => {
  const isHydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  )
  return isNested || isHydrated ? undefined : (getEngine().givenTheme as Theme | undefined)
}

let isChecked = false

/** Warns once when `configure` never gave the engine a theme: the page then renders with the engine's own defaults. */
export const warnIfUnconfigured: WarnIfUnconfigured = () => {
  if (isChecked) return
  isChecked = true
  if (getEngine().givenTheme) return
  console.warn(
    '[gild-ui] configure(...) was never called: call it once, in the setup module of your app, with your default theme (configure({ serverTheme: themes.light })).'
  )
}
