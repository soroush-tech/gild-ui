import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../styled'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { FocusTrap } from './FocusTrap'

const sheet = StyleSheet.create({ own: { color: 'red' } })
const content = () => [h('button', { id: 'first' }, '1'), h('button', { id: 'last' }, '2')]
const byId = (id: string) => must(document.getElementById(id))
const key = (target: Element, init: KeyboardEventInit) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }))

/** A page whose trigger has focus. */
const focusTrigger = () => {
  const trigger = document.body.appendChild(document.createElement('button'))
  trigger.focus()
  return trigger
}

describe('FocusTrap', () => {
  it('wraps its content in a div that can take focus, with no outline', () => {
    const trap = mountComponent(FocusTrap, {}, { default: content }).find('div')
    expect(trap.attributes('tabindex')).toBe('-1')
    expect(trap.find('#first').exists()).toBe(true)
    expect(rulesOf(trap.element)).toContain('outline:none')
  })

  it('moves focus to the first focusable element, or to itself when there is none', () => {
    mountComponent(FocusTrap, {}, { default: content })
    expect(document.activeElement).toBe(byId('first'))
    document.body.replaceChildren()
    const trap = mountComponent(FocusTrap, {}, { default: () => h('p', 'text') }).find('div')
    expect(document.activeElement).toBe(trap.element)
  })

  it('cycles Tab at the ends and pulls focus back when it escapes', () => {
    const trigger = focusTrigger()
    mountComponent(FocusTrap, {}, { default: content })
    byId('last').focus()
    expect(key(byId('last'), { key: 'Tab' })).toBe(false)
    expect(document.activeElement).toBe(byId('first'))
    trigger.focus()
    expect(document.activeElement).toBe(byId('first'))
  })

  it('takes the options off one by one', () => {
    const trigger = focusTrigger()
    mountComponent(
      FocusTrap,
      { shouldAutoFocus: false, shouldTrapFocus: false, shouldEnforceFocus: false },
      { default: content }
    )
    expect(document.activeElement).toBe(trigger)
    byId('last').focus()
    expect(key(byId('last'), { key: 'Tab' })).toBe(true)
    trigger.focus()
    expect(document.activeElement).toBe(trigger)
  })

  it('is inert while isEnabled is false, and traps when it turns true', async () => {
    const trigger = focusTrigger()
    const isEnabled = ref(false)
    mountThemed(() => h(FocusTrap, { isEnabled: isEnabled.value }, { default: content }))
    expect(document.activeElement).toBe(trigger)
    isEnabled.value = true
    await nextTick()
    expect(document.activeElement).toBe(byId('first'))
    isEnabled.value = false
    await nextTick()
    expect(document.activeElement).toBe(trigger)
  })

  it('gives focus back on unmount, unless shouldRestoreFocus is false', () => {
    const trigger = focusTrigger()
    mountComponent(FocusTrap, {}, { default: content }).unmount()
    expect(document.activeElement).toBe(trigger)
    trigger.focus()
    mountComponent(FocusTrap, { shouldRestoreFocus: false }, { default: content }).unmount()
    expect(document.activeElement).not.toBe(trigger)
  })

  it('traps again with the options it is given', async () => {
    const trigger = focusTrigger()
    const shouldAutoFocus = ref(false)
    mountThemed(() =>
      h(FocusTrap, { shouldAutoFocus: shouldAutoFocus.value }, { default: content })
    )
    expect(document.activeElement).toBe(trigger)
    shouldAutoFocus.value = true
    await nextTick()
    expect(document.activeElement).toBe(byId('first'))
  })

  it('takes style, class and the attributes, and keeps its own tabindex', () => {
    const trap = mountComponent(FocusTrap, {
      style: sheet.own,
      class: 'mine',
      'aria-label': 'dialog',
      tabindex: 0,
    }).find('div')
    expect(trap.classes()).toContain('mine')
    expect(trap.attributes('aria-label')).toBe('dialog')
    expect(trap.attributes('tabindex')).toBe('-1')
    expect(rulesOf(trap.element)).toContain('color:red')
  })

  it('applies theme.components.FocusTrap', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { FocusTrap: { styleOverrides: { root: { display: 'contents' } } } }
    )
    expect(rulesOf(mountComponent(FocusTrap, {}, {}, themes.light).find('div').element)).toContain(
      'display:contents'
    )
  })
})
