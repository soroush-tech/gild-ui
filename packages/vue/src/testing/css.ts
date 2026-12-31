import { mount, type VueWrapper } from '@vue/test-utils'
import { h, type Component, type VNodeChild } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { getStyleCache } from '../engine'
import type { Theme } from '@gild-ui/shared/theme/themes'

/** The rules of the classes an element has, as the engine wrote them: `margin:var(--gild-space-2);`. */
export const rulesOf = (element: Element): string => {
  const { css } = getStyleCache().extract()
  return Array.from(element.classList)
    .flatMap((name) => css.match(new RegExp(String.raw`\.${name}\{[^}]*\}`, 'g')) ?? [])
    .join('')
}

/** What the engine has written in the document: its rules, at any depth, and the style elements that hold them. */
export const written = () => {
  const count = (rules: CSSRuleList): number =>
    [...rules].reduce(
      (total, rule) =>
        total +
        (rule instanceof CSSStyleRule || !('cssRules' in rule)
          ? 1
          : count((rule as CSSGroupingRule).cssRules)),
      0
    )
  return {
    rules: [...document.styleSheets].reduce((total, sheet) => total + count(sheet.cssRules), 0),
    elements: document.querySelectorAll('style').length,
  }
}

/** Mounts what `content` renders under a `ThemeProvider` of `theme`, attached to the document. */
export const mountThemed = (content: () => VNodeChild, theme: Theme = darkTheme): VueWrapper =>
  mount({ render: () => h(ThemeProvider, { theme }, content) }, { attachTo: document.body })

/** Mounts `component` with `props` and `slots` under a `ThemeProvider` of `theme`. */
export const mountComponent = (
  component: Component,
  props: Record<string, unknown> = {},
  slots: Record<string, () => VNodeChild> = {},
  theme?: Theme
): VueWrapper => mountThemed(() => h(component, props, slots), theme)

/** What a query found, or an error: a test reads it without asserting its type. */
export function must<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) {
    throw new Error('Expected to find something.')
  }
  return value
}
