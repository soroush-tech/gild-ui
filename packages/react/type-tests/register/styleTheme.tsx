// Type-level test, against the built declarations (`pnpm test:types`): with themes registered, one
// type, `StyleTheme`, is the theme of every style function - `Global`, `StyleSheet.create`,
// `keyframes` and `styled` - as it is at run time: a token is a `var(--...)` reference, and the raw
// parts (the library's `sizes`, `transitions`, ..., and the app's own `chart`) are their real values.
import type { StyleTheme } from '@gild-ui/react'
import { css } from '@gild-ui/react/css'
import { Global } from '@gild-ui/react/Global'
import { StyleSheet } from '@gild-ui/react/StyleSheet'
import { keyframes } from '@gild-ui/react/keyframes'
import { styled } from '@gild-ui/react/styled'
import { globalStyles } from '@gild-ui/react/engine'
import './themes'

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

// A raw part is its real value, a token is a reference: what the engine hands each function.
export const wait = (theme: StyleTheme): number => theme.transitions.duration.short * 2
export const rawSheet = StyleSheet.create((theme) => ({
  box: { transitionDuration: `${theme.transitions.duration.short * 2}ms` },
}))
export const rawSteps = keyframes((theme) => ({
  from: { opacity: theme.transitions.duration.short / 1000 },
  to: { opacity: 1 },
}))
export const rawGlobal = (
  <Global
    styles={(theme) => ({
      body: { transitionDuration: `${theme.transitions.duration.short * 2}ms` },
    })}
  />
)
// @ts-expect-error -- a token is a `var(--...)` reference, not a number
export const tokenSheet = StyleSheet.create((theme) => ({ box: { padding: theme.space[2] * 2 } }))
// @ts-expect-error -- a token is a `var(--...)` reference, not a number
export const doubled = (theme: StyleTheme) => theme.space[2] * 2
// @ts-expect-error -- no theme has a key `nope`
export const unknown = (theme: StyleTheme) => theme.nope
// @ts-expect-error -- no theme has a key `nope`
export const badGlobal = <Global styles={(theme) => ({ body: { color: theme.nope } })} />
// @ts-expect-error -- no theme has a key `nope`
export const badSteps = keyframes((theme) => ({ from: { color: theme.nope }, to: {} }))

// A function typed by `globalStyles`' own parameter keeps compiling.
const byParameter = (theme: Parameters<typeof globalStyles>[0]) => css`
  html {
    font-family: ${theme.fonts.body};
  }
`
export const earlier = <Global styles={[byParameter, globalStyles]} />
