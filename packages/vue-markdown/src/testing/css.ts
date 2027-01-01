import { mount, type VueWrapper } from '@vue/test-utils'
import { h, type Component, type VNodeChild } from 'vue'
import { darkTheme, createTheme, defineThemes } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/vue'
import { getStyleCache } from '@gild-ui/vue/engine'
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { syntaxLight } from '../CodeBlock'

/** The theme a page of markdown needs: the base theme and the syntax colours of `CodeBlock`. */
export const theme = createTheme(darkTheme, { syntax: syntaxLight })

/** The theme with the `theme.components` given: the way an app writes them, with `defineThemes`. */
export const withComponents = (components: ThemeComponents) =>
  defineThemes({ theme }, components).theme

/** The rules of the classes an element has, as the engine wrote them: `margin:var(--gild-space-2);`. */
export const rulesOf = (element: Element): string => {
  const { css } = getStyleCache().extract()
  return Array.from(element.classList)
    .flatMap((name) => css.match(new RegExp(String.raw`\.${name}\{[^}]*\}`, 'g')) ?? [])
    .join('')
}

/** Mounts what `content` renders under a `ThemeProvider` of `withTheme`, attached to the document. */
export const mountThemed = (content: () => VNodeChild, withTheme = theme): VueWrapper =>
  mount(
    { render: () => h(ThemeProvider, { theme: withTheme }, content) },
    { attachTo: document.body }
  )

/** Mounts `component` with `props` and `slots` under a `ThemeProvider`. */
export const mountComponent = (
  component: Component,
  props: Record<string, unknown> = {},
  slots: Record<string, () => VNodeChild> = {},
  withTheme = theme
): VueWrapper => mountThemed(() => h(component, props, slots), withTheme)
