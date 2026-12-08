import { h, type Component } from 'vue'
import type { VueWrapper } from '@vue/test-utils'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { StyleSheet } from '..'
import { Accordion } from '../Accordion/Accordion'
import { AccordionSummary } from '../Accordion/AccordionSummary'
import { mountThemed, rulesOf } from './css'

// What the tests of `AccordionDetails` and `AccordionActions` check alike: a part of an open accordion.

/** The part mounted by `mountAccordionPart`. */
export const accordionPart = (): HTMLElement =>
  document.querySelector<HTMLElement>('[data-testid="part"]')!

/** Mounts `part` with `props` under a summary, in an open `Accordion` of `accordion`, in `theme`. */
export const mountAccordionPart = (
  part: Component,
  props: Record<string, unknown> = {},
  accordion = {},
  theme?: Theme
): VueWrapper =>
  mountThemed(
    () =>
      h(Accordion, { defaultExpanded: true, ...accordion }, () => [
        h(AccordionSummary, () => 'Title'),
        h(part, { 'data-testid': 'part', ...props }, () => 'Content'),
      ]),
    theme
  )

/** Mounts `part` with a class, a style and an id, and checks they reached it, with its content. */
export function expectAccordionPartAttributes(part: Component): void {
  const sheet = StyleSheet.create({ own: { color: 'red' } })
  mountAccordionPart(part, { class: 'own', style: sheet.own, id: 'p' })
  expect(accordionPart().textContent).toBe('Content')
  expect(accordionPart().id).toBe('p')
  expect(accordionPart().classList).toContain('own')
  expect(rulesOf(accordionPart())).toContain('color:red')
  expect(accordionPart().hasAttribute('hasgutters')).toBe(false)
}
