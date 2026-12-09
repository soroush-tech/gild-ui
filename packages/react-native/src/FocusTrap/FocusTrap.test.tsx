import { Platform } from 'react-native'
import { render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { AccessibilityInfo, call, hostProps, painted } from '../../vitest.react-native'
import { FocusTrap } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

// The stand-in of the platform has no `sendAccessibilityEvent`: the test gives it one.
const sendAccessibilityEvent = vi.fn()
Object.assign(AccessibilityInfo, { sendAccessibilityEvent })

/** Attaches the trap's ref to `node`, as the platform does, and gives back its release. */
const attach = (node: unknown) => {
  const release = call('trap', 'ref', node)
  return () => (typeof release === 'function' ? release() : undefined)
}

afterEach(() => {
  Platform.OS = 'ios'
  sendAccessibilityEvent.mockClear()
})

describe('FocusTrap', () => {
  describe('on a phone', () => {
    it('says it is modal and moves the screen reader into itself', () => {
      renderThemed(<FocusTrap data-testid="trap">content</FocusTrap>)
      expect(hostProps('trap')).toMatchObject({ 'aria-modal': true })
      expect(hostProps('trap').tabIndex).toBeUndefined()
      const view = {}
      attach(view)
      expect(sendAccessibilityEvent).toHaveBeenCalledWith(view, 'focus')
    })

    it('leaves the screen reader where it is without shouldAutoFocus', () => {
      renderThemed(
        <FocusTrap data-testid="trap" shouldAutoFocus={false}>
          content
        </FocusTrap>
      )
      attach({})
      expect(sendAccessibilityEvent).not.toHaveBeenCalled()
    })

    it('is not modal without shouldTrapFocus, and inert while isEnabled is false', () => {
      const { unmount } = renderThemed(
        <FocusTrap data-testid="trap" shouldTrapFocus={false}>
          content
        </FocusTrap>
      )
      expect(hostProps('trap')['aria-modal']).toBe(false)
      unmount()
      renderThemed(
        <FocusTrap data-testid="trap" isEnabled={false}>
          content
        </FocusTrap>
      )
      expect(hostProps('trap')['aria-modal']).toBe(false)
      attach({})
      expect(sendAccessibilityEvent).not.toHaveBeenCalled()
    })

    it('does nothing when the view goes', () => {
      renderThemed(<FocusTrap data-testid="trap">content</FocusTrap>)
      attach(null)
      expect(sendAccessibilityEvent).not.toHaveBeenCalled()
    })

    it('takes style and the aria attributes, and applies theme.components.FocusTrap', () => {
      const { dim } = StyleSheet.create({ dim: { opacity: 0.5 } })
      const themes = defineThemes(
        { light: darkTheme },
        { FocusTrap: { styleOverrides: { root: { flex: 1 } } } }
      )
      renderThemed(
        <FocusTrap data-testid="trap" style={dim} className="ignored" aria-label="Dialog">
          content
        </FocusTrap>,
        themes.light
      )
      expect(painted('trap')).toMatchObject({ flex: 1, opacity: 0.5 })
      expect(hostProps('trap')).toMatchObject({ 'aria-label': 'Dialog' })
    })
  })

  describe('on the web target', () => {
    const page = () => {
      const trigger = document.body.appendChild(document.createElement('button'))
      trigger.focus()
      const node = document.body.appendChild(document.createElement('div'))
      node.innerHTML = '<button id="first">1</button><button id="last">2</button>'
      return { trigger, node }
    }

    afterEach(() => {
      document.body.replaceChildren()
    })

    it('is the web trap on the element: focus moves in, cycles, and goes back on release', () => {
      Platform.OS = 'web'
      renderThemed(<FocusTrap data-testid="trap">content</FocusTrap>)
      expect(hostProps('trap').tabIndex).toBe(-1)
      const { trigger, node } = page()
      const release = attach(node)
      expect(document.activeElement?.id).toBe('first')
      const last = document.getElementById('last') as HTMLElement
      last.focus()
      last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
      expect(document.activeElement?.id).toBe('first')
      release()
      expect(document.activeElement).toBe(trigger)
      expect(sendAccessibilityEvent).not.toHaveBeenCalled()
    })

    it('passes its options to the web trap', () => {
      Platform.OS = 'web'
      renderThemed(
        <FocusTrap
          data-testid="trap"
          shouldAutoFocus={false}
          shouldTrapFocus={false}
          shouldEnforceFocus={false}
          shouldRestoreFocus={false}
        >
          content
        </FocusTrap>
      )
      const { trigger, node } = page()
      const release = attach(node)
      expect(document.activeElement).toBe(trigger)
      ;(document.getElementById('first') as HTMLElement).focus()
      release()
      expect(document.activeElement?.id).toBe('first')
    })
  })
})
