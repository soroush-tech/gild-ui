import { h } from 'vue'
import { StyleSheet } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { Skeleton } from '.'

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })

const rulesFor = (props: Record<string, unknown> = {}) =>
  rulesOf(mountComponent(Skeleton, props).find('span').element)

describe('Skeleton', () => {
  it("is an empty span filled with the theme's skeleton.base, a line high, that pulses", () => {
    const root = mountComponent(Skeleton).find('span')
    expect(root.element.childNodes).toHaveLength(0)
    const rules = rulesOf(root.element)
    expect(rules).toContain('display:block')
    expect(rules).toContain('background-color:var(--gild-skeleton-base)')
    expect(rules).toContain('border-radius:var(--gild-radii-sm)')
    expect(rules).toContain('height:auto')
    expect(rules).toMatch(
      /animation-duration:2000ms;animation-timing-function:ease-in-out;.*animation-iteration-count:infinite;/
    )
  })

  it('takes the shape of its variant, and a radius of the theme', () => {
    expect(rulesFor({ variant: 'circular' })).toContain('border-radius:50%')
    expect(rulesFor({ variant: 'rectangular' })).toContain('border-radius:var(--gild-radii-sq)')
    expect(rulesFor({ variant: 'rectangular', borderRadius: 'lg' })).toContain(
      'border-radius:var(--gild-radii-lg)'
    )
  })

  it('waves across the page, or stands still', () => {
    const wave = rulesFor({ animation: 'wave' })
    expect(wave).toContain('background-attachment:fixed')
    expect(wave).toMatch(
      /animation-duration:1600ms;animation-timing-function:linear;.*animation-iteration-count:infinite;/
    )
    expect(rulesFor({ animation: false })).not.toContain('animation-name:keyframes')
  })

  it('takes the size given', () => {
    const rules = rulesFor({ variant: 'rectangular', width: 120, height: '2rem' })
    expect(rules).toContain('width:120px')
    expect(rules).toContain('height:2rem')
  })

  it('takes the size of its content, which it keeps invisible', () => {
    const root = mountComponent(Skeleton, {}, { default: () => h('b', 'Title') }).find('span')
    expect(rulesOf(root.element)).toContain('width:fit-content')
    const content = root.find('span')
    expect(content.find('b').text()).toBe('Title')
    expect(rulesOf(content.element)).toContain('visibility:hidden')
  })

  it('counts an empty text as no content', () => {
    const root = mountComponent(Skeleton, {}, { default: () => '' }).find('span')
    expect(root.find('span').exists()).toBe(false)
    expect(rulesOf(root.element)).not.toContain('fit-content')
  })

  it('renders as another element, and keeps its own props off it', () => {
    const wrapper = mountComponent(Skeleton, {
      as: 'div',
      variant: 'circular',
      animation: 'wave',
      width: 10,
      m: 2,
      'data-x': '1',
    })
    const root = wrapper.find('div')
    expect(wrapper.find('span').exists()).toBe(false)
    const attributes = root.attributes()
    expect(attributes['data-x']).toBe('1')
    for (const name of ['variant', 'animation', 'width', 'm', 'as']) {
      expect(attributes).not.toHaveProperty(name)
    }
    expect(rulesOf(root.element)).toContain('margin:var(--gild-space-2)')
  })

  it('takes a class, a style and the overrides of its content', () => {
    const root = mountComponent(
      Skeleton,
      {
        class: 'mine',
        style: sheet.own,
        slotProps: { content: { className: 'content', 'data-slot': 'content' } },
      },
      { default: () => 'Text' }
    ).find('span')
    expect(root.classes()).toContain('mine')
    expect(rulesOf(root.element)).toContain('opacity:0.5')
    const content = root.find('span')
    expect(content.classes()).toContain('content')
    expect(content.attributes('data-slot')).toBe('content')
  })
})
