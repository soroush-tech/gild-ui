import { Global } from '@gild-ui/react/Global'
import { globalStyles } from '@gild-ui/react/engine'
import type { StyleTheme } from '@gild-ui/react'

const globalLocalStyles = (theme: StyleTheme) => ({
  html: { fontFamily: theme.fonts.body },
  '#root': { minHeight: '100dvh' },
})

// The app's own global CSS, composed with the package's reset.
export const GlobalStyles = () => <Global styles={[globalLocalStyles, globalStyles]} />
