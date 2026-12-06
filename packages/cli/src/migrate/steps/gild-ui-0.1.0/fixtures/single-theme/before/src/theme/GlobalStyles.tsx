import { css, type Theme } from '@soroush.tech/design-system'
import { Global, globalStyles } from '@soroush.tech/design-system/engine'

const globalLocalStyles = (theme: Theme) => css`
  html {
    font-family: ${theme.fonts.body};
  }

  #root {
    min-height: 100dvh;
  }
`

// The app's own global CSS, composed with the package's reset.
export const GlobalStyles = () => <Global styles={[globalLocalStyles, globalStyles]} />
