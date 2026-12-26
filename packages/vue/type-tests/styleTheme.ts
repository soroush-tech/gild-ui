// Type-level test, against the built declarations (`pnpm test:types`): `StyleTheme` is the theme of
// every style function of `@gild-ui/vue` - `Global`, `StyleSheet.create`, `keyframes` - as it is for
// the web's: a token is a `var(--...)` reference, and the raw parts (`sizes`, `transitions`, ...) are
// their real values. No themes are registered here.
import { h } from 'vue'
import { css, Global, keyframes, StyleSheet, type StyleTheme } from '@gild-ui/vue'

const local = (theme: StyleTheme) => css`
  html {
    font-family: ${theme.fonts.body};
  }
`
export const globals = h(Global, { styles: local })

const sheetStyles = (theme: StyleTheme) => ({ box: { padding: theme.space[2] } })
export const sheet = StyleSheet.create(sheetStyles)

const fadeSteps = (theme: StyleTheme) => ({
  from: { color: theme.text.primary },
  to: { opacity: 1 },
})
export const fade = keyframes(fadeSteps)

// A raw part is its real value, a token is a reference: what the engine hands each function.
export const wait = (theme: StyleTheme): number => theme.transitions.duration.short * 2
export const rawSheet = StyleSheet.create((theme) => ({
  box: { transitionDuration: `${theme.transitions.duration.short * 2}ms` },
}))
export const rawSteps = keyframes((theme) => ({
  from: { opacity: theme.transitions.duration.short / 1000 },
  to: { opacity: 1 },
}))
export const rawGlobal = h(Global, {
  styles: (theme: StyleTheme) => ({
    body: { transitionDuration: `${theme.transitions.duration.short * 2}ms` },
  }),
})
export const tokenSheet = StyleSheet.create((theme) => {
  // @ts-expect-error -- a token is a `var(--...)` reference, not a number
  const padding: number = theme.space[2]
  return { box: { padding } }
})
// @ts-expect-error -- a token is a `var(--...)` reference, not a number
export const doubled = (theme: StyleTheme) => theme.space[2] * 2
// @ts-expect-error -- the built-in theme has no key `nope`
export const badSheet = StyleSheet.create((theme) => ({ box: { color: theme.nope } }))
