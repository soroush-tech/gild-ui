import { h, nextTick, ref } from 'vue'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Image } from '.'

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })

describe('Image', () => {
  it('is an img of its source and its candidates', () => {
    const img = mountComponent(Image, { src: 'a.png', srcSet: 'a.png 1x', alt: 'A' }).find('img')
    expect(img.attributes()).toMatchObject({ src: 'a.png', srcset: 'a.png 1x', alt: 'A' })
  })

  it('tries the source alone, then the fallback, then says it failed, once', async () => {
    const onError = vi.fn()
    const img = mountComponent(Image, {
      src: 'a.png',
      srcSet: 'a.png 1x',
      fallback: 'f.png',
      onError,
    }).find('img')
    await img.trigger('error')
    expect(img.attributes('src')).toBe('a.png')
    expect(img.attributes('srcset')).toBeUndefined()
    await img.trigger('error')
    expect(img.attributes('src')).toBe('f.png')
    expect(onError).not.toHaveBeenCalled()
    await img.trigger('error')
    expect(onError).toHaveBeenCalledTimes(1)
    await img.trigger('error')
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('shows the fallback when it has no source', () => {
    expect(mountComponent(Image, { fallback: 'f.png' }).find('img').attributes('src')).toBe('f.png')
  })

  it('starts again from its own source when the source changes', async () => {
    const src = ref('a.png')
    const wrapper = mountThemed(() => h(Image, { src: src.value, fallback: 'f.png' }))
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('img').attributes('src')).toBe('f.png')
    src.value = 'b.png'
    await nextTick()
    expect(wrapper.find('img').attributes('src')).toBe('b.png')
  })

  it('writes the fit, the position, the radius of the theme and the style props', () => {
    const img = mountComponent(Image, {
      src: 'a.png',
      objectFit: 'cover',
      objectPosition: 'top',
      borderRadius: 'md',
      width: 100,
      m: 1,
    }).find('img')
    const rules = rulesOf(img.element)
    expect(rules).toContain('object-fit:cover')
    expect(rules).toContain('object-position:top')
    expect(rules).toContain('border-radius:var(--gild-radii-md)')
    expect(rules).toContain('width:100px')
    expect(rules).toContain('margin:var(--gild-space-1)')
    for (const name of ['objectfit', 'borderradius', 'fallback', 'm', 'width']) {
      expect(img.attributes()).not.toHaveProperty(name)
    }
  })

  it('passes fetchPriority and takes a class and a style', () => {
    const img = mountComponent(Image, {
      src: 'a.png',
      fetchPriority: 'high',
      class: 'mine',
      style: sheet.own,
    }).find('img')
    expect(img.attributes('fetchpriority')).toBe('high')
    expect(img.classes()).toContain('mine')
    expect(rulesOf(img.element)).toContain('opacity:0.5')
  })
})
