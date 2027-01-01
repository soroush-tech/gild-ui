import * as engine from '@umber-style/vue'
import { defineComponent, h } from 'vue'
import * as root from './index'
import { StyleSheet, apply, at, useStyle } from './index'
import { mountThemed, must, rulesOf } from './testing/css'
import { getStyleCache } from './engine'

const styles = StyleSheet.create({ hero: { objectFit: 'cover' } })
const sheet = StyleSheet.create((theme) => ({
  card: { ...at(`@media (width >= ${theme.breakpoints.md})`, { columnGap: 20 }) },
}))

const Card = defineComponent(() => {
  const entries = useStyle(sheet)
  return () => h('div', { 'data-testid': 'card', ...apply(entries.card) })
})

describe('apply and at', () => {
  it('are the engine functions, on the root', () => {
    expect(root.apply).toBe(engine.apply)
    expect(root.at).toBe(engine.at)
  })

  it('apply puts an entry on a plain element: its class, and the rule of the class', () => {
    const wrapper = mountThemed(() => h('img', { alt: '', ...apply(styles.hero) }))
    const hero = must(wrapper.find('img').element)
    expect(hero.className).toMatch(/^gild-/)
    expect(rulesOf(hero)).toContain('object-fit:cover')
  })

  it('at writes a key of a breakpoint as the media rule of the class', () => {
    const wrapper = mountThemed(() => h(Card))
    const [name] = must(wrapper.find('[data-testid="card"]').element).classList
    expect(getStyleCache().extract().css).toContain(
      `@media (width >= 840px){.${name}{column-gap:20px;}}`
    )
  })
})
