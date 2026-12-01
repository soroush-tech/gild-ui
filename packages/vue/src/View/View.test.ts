import { baseTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { View } from './View'

const sheet = StyleSheet.create({ own: { color: 'red' }, other: { opacity: 0.5 } })

describe('View', () => {
  it('renders a div with its content', () => {
    const wrapper = mountComponent(View, {}, { default: () => 'content' })
    expect(wrapper.find('div').text()).toBe('content')
  })

  it('resolves the style props against the theme', () => {
    const element = mountComponent(View, { m: 2, bg: 'paper', opacity: 0.5 }).find('div').element
    expect(rulesOf(element)).toContain('margin:var(--soroush-space-2)')
    expect(rulesOf(element)).toContain('background-color:var(--soroush-background-paper)')
    expect(rulesOf(element)).toContain('opacity:0.5')
  })

  it('keeps the style props off the element', () => {
    const element = mountComponent(View, { m: 2, bg: 'paper', cursor: 'pointer', order: 1 }).find(
      'div'
    ).element
    expect(Array.from(element.attributes).map(({ name }) => name)).toEqual(['class'])
  })

  it('passes attributes and listeners to the element', async () => {
    const onClick = vi.fn()
    const wrapper = mountComponent(View, { id: 'a', 'aria-label': 'view', 'data-x': '1', onClick })
    const div = wrapper.find('div')
    expect(div.attributes()).toMatchObject({ id: 'a', 'aria-label': 'view', 'data-x': '1' })
    await div.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('merges class, slotProps.root and style, the later winning', () => {
    const { element } = mountComponent(View, {
      class: 'from-class',
      style: sheet.own,
      slotProps: {
        root: {
          className: 'from-slot',
          style: sheet.other,
          'aria-label': 'slot',
          'data-slot': 'on',
        },
      },
    }).find('div')
    expect(element.classList).toContain('from-class')
    expect(element.classList).toContain('from-slot')
    expect(element.getAttribute('aria-label')).toBe('slot')
    expect(element.getAttribute('data-slot')).toBe('on')
    expect(rulesOf(element)).toContain('color:red')
    expect(rulesOf(element)).toContain('opacity:0.5')
  })

  it('takes one style as it is', () => {
    const { element } = mountComponent(View, { style: sheet.own }).find('div')
    expect(rulesOf(element)).toContain('color:red')
  })

  it('applies the styleOverrides and variants of theme.components.View', () => {
    const themes = defineThemes({ light: baseTheme }, {
      View: {
        styleOverrides: { root: { color: 'red' } },
        variants: [
          { props: { bg: 'paper' }, style: { opacity: 0.25 } },
          { props: { bg: 'primary' }, style: { opacity: 0.75 } },
          { props: { bg: 'paper' }, style: ({ ownerState }) => ({ zIndex: Number(ownerState.m) }) },
        ],
      },
    } satisfies ThemeComponents)
    const { element } = mountComponent(View, { bg: 'paper', m: 2 }, {}, themes.light).find('div')
    expect(rulesOf(element)).toContain('color:red')
    expect(rulesOf(element)).toContain('opacity:0.25')
    expect(rulesOf(element)).not.toContain('opacity:0.75')
    expect(rulesOf(element)).toContain('z-index:2')
  })

  it('leaves a theme with other components alone', () => {
    const themes = defineThemes({ light: baseTheme }, { Flex: {} })
    const { element } = mountComponent(View, {}, {}, themes.light).find('div')
    expect(rulesOf(element)).not.toContain('color:red')
  })
})
