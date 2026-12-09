import { h } from 'vue'
import { StyleSheet } from '..'
import { View } from '../View'
import { mountThemed, rulesOf } from '../testing/css'
import { child, describeTransition, mountTransition } from '../testing/transition'
import { Fade } from '.'

describeTransition('Fade', Fade, {
  out: { opacity: '0' },
  shown: { opacity: '1' },
  properties: ['opacity'],
})

const sheet = StyleSheet.create({ own: { color: 'rgb(1, 2, 3)' } })

describe('Fade', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('fades by opacity alone, and never moves or scales its child', async () => {
    await mountTransition(Fade, { isShown: true, shouldAppear: false })
    expect(child().style.transform).toBe('')
  })

  it('keeps the entries of the style of a child of ours, with its own opacity after, as classes', async () => {
    await mountTransition(Fade, { isShown: true, shouldAppear: false }, () =>
      h(View, { 'data-testid': 'child', style: [false, sheet.own] }, () => 'Hello')
    )
    expect(child().getAttribute('style')).toBeNull()
    expect(rulesOf(child())).toContain('color:rgb(1, 2, 3)')
    expect(rulesOf(child())).toContain('opacity:1')
  })

  it('keeps one entry given alone as the style of a child of ours', async () => {
    await mountTransition(Fade, { isShown: true, shouldAppear: false }, () =>
      h(View, { 'data-testid': 'child', style: sheet.own }, () => 'Hello')
    )
    expect(rulesOf(child())).toContain('color:rgb(1, 2, 3)')
    expect(rulesOf(child())).toContain('opacity:1')
  })

  it('draws on an element given with no attributes', async () => {
    await mountTransition(Fade, { isShown: true, shouldAppear: false }, () => h('span'))
    expect(document.querySelector('span')!.style.opacity).toBe('1')
  })

  it('renders nothing with no content', async () => {
    const wrapper = mountThemed(() => h(Fade, { isShown: true }))
    expect(wrapper.text()).toBe('')
    expect(wrapper.find('*').exists()).toBe(false)
  })

  it('gives a child of ours with no style its opacity as a class', async () => {
    await mountTransition(Fade, {}, () => h(View, { 'data-testid': 'child' }, () => 'Hello'))
    expect(child().getAttribute('style')).toBeNull()
    expect(rulesOf(child())).toContain('opacity:0')
    expect(rulesOf(child())).toContain('visibility:hidden')
  })
})
