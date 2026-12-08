import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Avatar } from './Avatar'

const initials = { default: () => 'AB' }

describe('Avatar', () => {
  it('draws its image, filling a circle of the default size', () => {
    const wrapper = mountComponent(Avatar, { src: 'a.png', alt: 'Ann' }, initials)
    const img = wrapper.find('img')
    expect(img.attributes()).toMatchObject({ src: 'a.png', alt: 'Ann' })
    expect(wrapper.text()).toBe('')
    expect(rulesOf(img.element)).toContain('object-fit:cover')
    const rules = rulesOf(wrapper.find('div').element)
    expect(rules).toContain('overflow:hidden')
    expect(rules).toContain('flex-direction:row')
    expect(rules).toContain('width:var(--gild-avatar-md)')
    expect(rules).toContain('border-radius:50%')
  })

  it('draws its content without an image', () => {
    const wrapper = mountComponent(Avatar, {}, initials)
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toBe('AB')
  })

  it('falls back to its fallback image, then to its content', async () => {
    const wrapper = mountComponent(
      Avatar,
      { src: 'a.png', srcSet: 'a.png 1x', fallback: 'b.png' },
      initials
    )
    expect(wrapper.find('img').attributes('srcset')).toBe('a.png 1x')
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('img').attributes('src')).toBe('b.png')
    expect(wrapper.find('img').attributes('srcset')).toBeUndefined()
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toBe('AB')
  })

  it('starts over when its sources change', async () => {
    const src = ref('a.png')
    const wrapper = mountThemed(() => h(Avatar, { src: src.value }, initials))
    await wrapper.find('img').trigger('error')
    expect(wrapper.text()).toBe('AB')
    src.value = 'c.png'
    await nextTick()
    expect(wrapper.find('img').attributes('src')).toBe('c.png')
  })

  it('takes its shape, size and ring, the ring of the theme defaults when it has none', () => {
    const rounded = rulesOf(
      mountComponent(Avatar, { variant: 'rounded', size: 'lg', ring: true }).find('div').element
    )
    expect(rounded).toContain('border-radius:var(--gild-radii-md)')
    expect(rounded).toContain('width:var(--gild-avatar-lg)')
    expect(rounded).toContain('outline-style:solid')
    expect(rounded).toContain('outline-color:var(--gild-border-primary)')
    expect(rounded).toContain('outline-width:var(--gild-border-widths-thin)')
    const square = rulesOf(
      mountComponent(Avatar, {
        variant: 'square',
        ring: true,
        ringColor: 'light',
        ringWidth: 'thick',
      }).find('div').element
    )
    expect(square).toContain('border-radius:0')
    expect(square).toContain('outline-color:var(--gild-border-light)')
    expect(square).toContain('outline-width:var(--gild-border-widths-thick)')
    expect(rulesOf(mountComponent(Avatar).find('div').element)).not.toContain('outline')
  })

  it('puts its class, style, attributes and slotProps on its elements', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' }, img: { opacity: 0.5 } })
    const wrapper = mountComponent(Avatar, {
      src: 'a.png',
      class: 'a',
      style: sheet.own,
      'aria-label': 'Ann',
      slotProps: { img: { className: 'pic', style: sheet.img, 'data-slot': 'img' } },
    })
    const root = wrapper.find('div')
    expect(root.classes()).toContain('a')
    expect(root.attributes('aria-label')).toBe('Ann')
    expect(rulesOf(root.element)).toContain('color:red')
    const img = wrapper.find('img')
    expect(img.classes()).toContain('pic')
    expect(img.attributes('data-slot')).toBe('img')
    expect(rulesOf(img.element)).toContain('opacity:0.5')
  })

  it('applies theme.components.Avatar to its root and its image', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Avatar: { styleOverrides: { root: { color: 'red' }, img: { opacity: 0.5 } } } }
    )
    const wrapper = mountComponent(Avatar, { src: 'a.png' }, {}, themes.light)
    expect(rulesOf(wrapper.find('div').element)).toContain('color:red')
    expect(rulesOf(wrapper.find('img').element)).toContain('opacity:0.5')
  })
})
