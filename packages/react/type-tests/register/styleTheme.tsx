// Type-level test, against the built declarations (`pnpm test:types`): with themes registered, one
// type, `StyleTheme`, is the theme of every style function - `Global`, `StyleSheet.create`,
// `keyframes` and `styled` - as it is at run time: a token is a `var(--...)` reference, and the raw
// parts (the library's `sizes`, `transitions`, ..., and the app's own `chart`) are their real values.
// The cases that read the same with no themes registered are in `../shared/styleTheme.tsx`, compiled
// here with the app's themes.
import type { StyleTheme } from '@gild-ui/react'
import { css } from '@gild-ui/react/css'
import { Global } from '@gild-ui/react/Global'
import { StyleSheet } from '@gild-ui/react/StyleSheet'
import { keyframes } from '@gild-ui/react/keyframes'
import { styled } from '@gild-ui/react/styled'
import { globalStyles } from '@gild-ui/react/engine'
import './themes'
import '../shared/styleTheme'

// The function of an app's own global styles, typed with `StyleTheme` (issue #196).
const local = (theme: StyleTheme) => css`
  html {
    font-family: ${theme.fonts.body};
    border-color: ${theme.chart.grid};
  }
`
export const G = () => <Global styles={local} />
export const both = <Global styles={[local, globalStyles]} />

const sheetStyles = (theme: StyleTheme) => ({ box: { padding: theme.space.huge } })
export const sheet = StyleSheet.create(sheetStyles)

const fadeSteps = (theme: StyleTheme) => ({
  from: { color: theme.palette.brand.main },
  to: { opacity: 1 },
})
export const fade = keyframes(fadeSteps)

const boxStyles = ({ theme }: { theme: StyleTheme }) => ({ color: theme.chart.grid })
export const Box = styled('div')(boxStyles)
