import { afterEach, describe, expect, it } from 'vitest'
import { trapFocus, type FocusTrapOptions } from './trapFocus'

/** A trap with `content` in it, on a page whose trigger has focus. */
const setUp = (content: string, options: FocusTrapOptions = {}) => {
  const trigger = document.body.appendChild(document.createElement('button'))
  trigger.id = 'trigger'
  trigger.focus()
  const node = document.body.appendChild(document.createElement('div'))
  node.tabIndex = -1
  node.innerHTML = content
  const release = trapFocus(node, options)
  return { trigger, node, release }
}

const byId = (id: string) => document.getElementById(id) as HTMLElement
const key = (target: Element, init: KeyboardEventInit) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }))
const two =
  '<button id="first">1</button><button id="middle">2</button><button id="last">3</button>'

afterEach(() => {
  document.body.replaceChildren()
})

describe('trapFocus', () => {
  it('moves focus to the first focusable element, skipping those out of the tab order', () => {
    setUp('<button id="skipped" tabindex="-1">0</button>' + two)
    expect(document.activeElement).toBe(byId('first'))
  })

  it('focuses the node itself when there is nothing to focus', () => {
    const { node } = setUp('<p>text</p>')
    expect(document.activeElement).toBe(node)
  })

  it('leaves focus alone without shouldAutoFocus', () => {
    const { trigger } = setUp(two, { shouldAutoFocus: false })
    expect(document.activeElement).toBe(trigger)
  })

  it('cycles Tab and Shift+Tab at the ends, and lets them move inside', () => {
    setUp(two)
    expect(key(byId('last'), { key: 'Tab' })).toBe(true)
    byId('last').focus()
    expect(key(byId('last'), { key: 'Tab' })).toBe(false)
    expect(document.activeElement).toBe(byId('first'))
    expect(key(byId('first'), { key: 'Tab', shiftKey: true })).toBe(false)
    expect(document.activeElement).toBe(byId('last'))
    byId('middle').focus()
    expect(key(byId('middle'), { key: 'Tab', shiftKey: true })).toBe(true)
    expect(key(byId('middle'), { key: 'Enter' })).toBe(true)
  })

  it('keeps Tab inside when there is nothing to focus', () => {
    const { node } = setUp('<p>text</p>')
    expect(key(node, { key: 'Tab' })).toBe(false)
  })

  it('does not cycle without shouldTrapFocus', () => {
    setUp(two, { shouldTrapFocus: false })
    byId('last').focus()
    expect(key(byId('last'), { key: 'Tab' })).toBe(true)
  })

  it('pulls focus back when it escapes, and lets it move inside', () => {
    const { trigger } = setUp(two)
    trigger.focus()
    expect(document.activeElement).toBe(byId('first'))
    document.dispatchEvent(new FocusEvent('focusin'))
    expect(document.activeElement).toBe(byId('first'))
    byId('last').focus()
    expect(document.activeElement).toBe(byId('last'))
  })

  it('lets focus go without shouldEnforceFocus', () => {
    const { trigger } = setUp(two, { shouldEnforceFocus: false })
    trigger.focus()
    expect(document.activeElement).toBe(trigger)
  })

  it('gives focus back when released, and stops trapping', () => {
    const { trigger, release } = setUp(two)
    release()
    expect(document.activeElement).toBe(trigger)
    byId('last').focus()
    expect(key(byId('last'), { key: 'Tab' })).toBe(true)
  })

  it('does not give focus back without shouldRestoreFocus, or to what cannot take it', () => {
    const { trigger, release } = setUp(two, { shouldRestoreFocus: false })
    release()
    expect(document.activeElement).not.toBe(trigger)

    const graphic = document.body.appendChild(
      document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    )
    graphic.setAttribute('tabindex', '0')
    graphic.focus()
    const node = document.body.appendChild(document.createElement('div'))
    node.innerHTML = '<button id="inside">x</button>'
    trapFocus(node, {})()
    expect(document.activeElement).not.toBe(graphic)
  })
})
