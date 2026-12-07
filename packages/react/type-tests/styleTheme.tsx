// Type-level test, against the built declarations (`pnpm test:types`): with no themes registered, one
// type, `StyleTheme`, is the theme of every style function - `Global`, `StyleSheet.create`,
// `keyframes` and `styled` - as it is at run time: a token is a `var(--...)` reference, and the raw
// parts (`sizes`, `transitions`, ...) are their real values. `register/styleTheme.tsx` is the same
// with registered themes, and `shared/styleTheme.tsx` holds the cases that read the same in both.
import type { StyleTheme } from '@gild-ui/react'
import { css } from '@gild-ui/react/css'
import { Global } from '@gild-ui/react/Global'
import { StyleSheet } from '@gild-ui/react/StyleSheet'
import { keyframes } from '@gild-ui/react/keyframes'
import { styled } from '@gild-ui/react/styled'
import { globalStyles } from '@gild-ui/react/engine'
import type { Theme } from '@gild-ui/core/theme'

// The function of an app's own global styles, typed with `StyleTheme` (issue #196).
const local = (theme: StyleTheme) => css`
  html {
    font-family: ${theme.fonts.body};
  }
`
export const G = () => <Global styles={local} />
export const both = <Global styles={[local, globalStyles]} />

const sheetStyles = (theme: StyleTheme) => ({ box: { padding: theme.space[2] } })
export const sheet = StyleSheet.create(sheetStyles)

const fadeSteps = (theme: StyleTheme) => ({
  from: { color: theme.text.primary },
  to: { opacity: 1 },
})
export const fade = keyframes(fadeSteps)

const boxStyles = ({ theme }: { theme: StyleTheme }) => ({ borderRadius: theme.radii.lg })
export const Box = styled('div')(boxStyles)

// The theme's own type is not what a style function is given, and never was: its tokens are numbers
// and names there (`lineHeights.none` is `1`), references here.
const byTheme = (theme: Theme) => css`
  html {
    line-height: ${theme.lineHeights.none};
  }
`
// @ts-expect-error -- the theme a style function is given is `StyleTheme`, not `Theme`
export const byThemeGlobal = <Global styles={byTheme} />
