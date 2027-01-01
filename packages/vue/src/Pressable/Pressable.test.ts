import { defineComponent, h } from 'vue'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { alpha } from '@umber-style/core'
import { StyleSheet } from '../styled'
import { getStyleCache } from '../engine'
import type { ThemeComponents } from '../themeComponents'
import { mountComponent, rulesOf } from '../testing/css'
import { Pressable } from './Pressable'

const sheet = StyleSheet.create({ own: { color: 'red' } })
const key = (target: Element, type: 'keydown' | 'keyup', init: KeyboardEventInit) =>
  target.dispatchEvent(new KeyboardEvent(type, { bubbles: true, cancelable: true, ...init }))
/** The rules written under a pseudo-class of the element's classes. */
const stateRules = (element: Element, state: string) => {
  const { css } = getStyleCache().extract()
  return Array.from(element.classList)
    .flatMap((name) => css.match(new RegExp(String.raw`\.${name}${state}\{[^}]*\}`, 'g')) ?? [])
    .join('')
}

describe('Pressable', () => {
  it('renders a div that behaves as a button, with none of its looks', () => {
    const div = mountComponent(Pressable, {}, { default: () => 'press' }).find('div')
    expect(div.attributes()).toMatchObject({ role: 'button', tabindex: '0' })
    expect(div.attributes('aria-disabled')).toBeUndefined()
    expect(div.attributes('type')).toBeUndefined()
    expect(div.text()).toBe('press')
    const rules = rulesOf(div.element)
    expect(rules).toContain('background-color:transparent')
    expect(rules).toContain('display:inline-flex')
    expect(rules).toContain('cursor:pointer')
  })

  it('presses on a click, Enter and Space, and leaves the other keys alone', () => {
    const onClick = vi.fn()
    const onKeydown = vi.fn()
    const onKeyup = vi.fn()
    const div = mountComponent(Pressable, { onClick, onKeydown, onKeyup }).find('div').element
    div.click()
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(key(div, 'keydown', { key: 'Enter' })).toBe(false)
    expect(onClick).toHaveBeenCalledTimes(2)
    // Space only stops the page from scrolling on keydown, and presses on keyup.
    expect(key(div, 'keydown', { key: ' ' })).toBe(false)
    expect(onClick).toHaveBeenCalledTimes(2)
    expect(key(div, 'keyup', { key: ' ' })).toBe(false)
    expect(onClick).toHaveBeenCalledTimes(3)
    expect(key(div, 'keydown', { key: 'a' })).toBe(true)
    expect(key(div, 'keyup', { key: 'a' })).toBe(true)
    expect(onClick).toHaveBeenCalledTimes(3)
    expect(onKeydown).toHaveBeenCalledTimes(3)
    expect(onKeyup).toHaveBeenCalledTimes(2)
  })

  it('does not press while disabled, and leaves the tab order', () => {
    const onClick = vi.fn()
    const div = mountComponent(Pressable, { onClick, disabled: true }).find('div')
    expect(div.attributes()).toMatchObject({ tabindex: '-1', 'aria-disabled': 'true' })
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    div.element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(key(div.element, 'keydown', { key: 'Enter' })).toBe(true)
    expect(key(div.element, 'keyup', { key: ' ' })).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('is a native button with as="button", which needs no shim', () => {
    const onClick = vi.fn()
    const onKeydown = vi.fn()
    const onKeyup = vi.fn()
    const button = mountComponent(Pressable, { as: 'button', onClick, onKeydown, onKeyup }).find(
      'button'
    )
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('role')).toBeUndefined()
    expect(button.attributes('tabindex')).toBeUndefined()
    expect(button.attributes('disabled')).toBeUndefined()
    // The browser presses a native button on Enter: the element does not do it again.
    expect(key(button.element, 'keydown', { key: 'Enter' })).toBe(true)
    expect(key(button.element, 'keyup', { key: ' ' })).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
    expect(onKeydown).toHaveBeenCalledOnce()
    expect(onKeyup).toHaveBeenCalledOnce()
    const submit = mountComponent(Pressable, { as: 'button', type: 'submit', disabled: '' })
    expect(submit.find('button').attributes()).toMatchObject({ type: 'submit', disabled: '' })
  })

  it('is an anchor with a href', () => {
    const anchor = mountComponent(Pressable, { href: '/x', target: '_blank' }).find('a')
    expect(anchor.attributes()).toMatchObject({
      href: '/x',
      target: '_blank',
      rel: 'noopener noreferrer',
    })
    expect(anchor.attributes('role')).toBeUndefined()
  })

  it('renders as a component', () => {
    const Card = defineComponent(
      (_, { slots }) =>
        () =>
          h('section', slots.default?.())
    )
    const wrapper = mountComponent(Pressable, { as: Card }, { default: () => 'card' })
    expect(wrapper.find('section').text()).toBe('card')
  })

  it('dims the content or tints the surface while held, never while disabled', () => {
    const none = mountComponent(Pressable).find('div').element
    expect(stateRules(none, ':active')).toBe('')
    const opacity = mountComponent(Pressable, { feedback: 'opacity', activeOpacity: 0.4 }).find(
      'div'
    ).element
    expect(stateRules(opacity, ':active')).toContain('opacity:0.4')
    const highlight = mountComponent(Pressable, { feedback: 'highlight', color: 'secondary' }).find(
      'div'
    ).element
    expect(stateRules(highlight, ':active')).toContain(
      `background-color:${alpha('var(--gild-palette-secondary-main)', 0.125)}`
    )
    const disabled = mountComponent(Pressable, { feedback: 'opacity', disabled: true }).find(
      'div'
    ).element
    expect(stateRules(disabled, ':active')).toBe('')
  })

  it('takes the style props, style, class and the attributes', () => {
    const div = mountComponent(Pressable, {
      m: 2,
      style: sheet.own,
      class: 'mine',
      'aria-label': 'open',
      'data-slot': 'root',
    }).find('div')
    const rules = rulesOf(div.element)
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(rules).toContain('color:red')
    expect(div.classes()).toContain('mine')
    expect(div.attributes()).toMatchObject({ 'aria-label': 'open', 'data-slot': 'root' })
  })

  describe('theme', () => {
    it('gives the default props of theme.components.Pressable, and its styles', () => {
      const themes = defineThemes({ light: darkTheme }, {
        Pressable: {
          defaultProps: { feedback: 'opacity', activeOpacity: 0.3, color: 'secondary' },
          styleOverrides: { root: { zIndex: 2 } },
        },
      } satisfies ThemeComponents)
      const div = mountComponent(Pressable, {}, {}, themes.light).find('div').element
      expect(stateRules(div, ':active')).toContain('opacity:0.3')
      expect(rulesOf(div)).toContain('z-index:2')
    })

    it('takes the color of the theme defaults for the highlight', () => {
      const theme = createTheme(darkTheme, { defaults: { color: 'secondary' } })
      const div = mountComponent(Pressable, { feedback: 'highlight' }, {}, theme).find('div')
      expect(stateRules(div.element, ':active')).toContain('secondary')
    })
  })
})
