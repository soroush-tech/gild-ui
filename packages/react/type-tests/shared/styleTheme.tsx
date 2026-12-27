// The cases of `StyleTheme` that hold whether an app registers themes or not: the program of
// `styleTheme.tsx` compiles them with no themes registered, and the program of `register/styleTheme.tsx`
// (which imports this file) with the app's themes.
import type { StyleTheme } from '@gild-ui/react'
import { css } from '@gild-ui/react/css'
import { Global } from '@gild-ui/react/Global'
import { StyleSheet } from '@gild-ui/react/StyleSheet'
import { keyframes } from '@gild-ui/react/keyframes'
import { globalStyles } from '@gild-ui/react/engine'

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
export const tokenSheet = StyleSheet.create((theme) => {
  // @ts-expect-error -- a token is a `var(--...)` reference, not a number
  const padding: number = theme.space[2]
  return { box: { padding } }
})
// @ts-expect-error -- a token is a `var(--...)` reference, not a number
export const doubled = (theme: StyleTheme) => theme.space[2] * 2
// @ts-expect-error -- the theme has no key `nope`
export const unknown = (theme: StyleTheme) => theme.nope
// @ts-expect-error -- the theme has no key `nope`
export const badGlobal = <Global styles={(theme) => ({ body: { color: theme.nope } })} />
// @ts-expect-error -- the theme has no key `nope`
export const badSteps = keyframes((theme) => ({ from: { color: theme.nope }, to: {} }))

// A function typed by `globalStyles`' own parameter keeps compiling.
const byParameter = (theme: Parameters<typeof globalStyles>[0]) => css`
  body {
    color: ${theme.text.primary};
  }
`
export const earlier = <Global styles={[byParameter, globalStyles]} />
