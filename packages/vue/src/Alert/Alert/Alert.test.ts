import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '../..'
import { mountComponent, rulesOf } from '../../testing/css'
import { Alert } from './Alert'

const rootOf = (wrapper: ReturnType<typeof mountComponent>) => wrapper.find('[role]')

describe('Alert', () => {
  it('is an alert of the info severity: its icon, then its message, tinted', () => {
    const wrapper = mountComponent(Alert, {}, { default: () => 'Saved.' })
    const root = rootOf(wrapper)
    expect(root.attributes('role')).toBe('alert')
    const rules = rulesOf(root.element)
    expect(rules).toContain('display:flex')
    expect(rules).toContain('color-mix(in srgb, var(--gild-palette-info-main) 15%, transparent)')
    expect(rules).toContain('color:var(--gild-text-initial)')
    const [icon, message] = root.element.children
    expect(icon.querySelector('svg')).not.toBeNull()
    expect(rulesOf(icon)).toContain('color:var(--gild-palette-info-main)')
    expect(message.textContent).toBe('Saved.')
    expect(root.find('button').exists()).toBe(false)
  })

  it('fills a contained alert, and outlines an outlined one, at the radius asked for', () => {
    const contained = rootOf(
      mountComponent(Alert, { severity: 'error', variant: 'contained', borderRadius: 'md' })
    )
    const rules = rulesOf(contained.element)
    expect(rules).toContain('background-color:var(--gild-palette-error-main)')
    expect(rules).toContain('color:var(--gild-palette-error-contrast-text)')
    expect(rules).toContain('border-radius:var(--gild-radii-md)')
    expect(rulesOf(contained.element.children[0])).toContain('color:inherit')
    const outlined = rootOf(mountComponent(Alert, { severity: 'warning', variant: 'outlined' }))
    expect(rulesOf(outlined.element)).toContain(
      'border:var(--gild-border-widths-thin) solid var(--gild-palette-warning-main)'
    )
  })

  it('takes an icon of its own, or none', () => {
    const own = mountComponent(Alert, {}, { icon: () => h('i', 'own'), default: () => 'x' })
    expect(rootOf(own).element.children[0].innerHTML).toBe('<i>own</i>')
    const none = rootOf(mountComponent(Alert, { icon: false }, { default: () => 'x' }))
    expect(none.element.children).toHaveLength(1)
    // What is not drawn leaves nothing in the markup: the web's has no placeholder either.
    expect(none.html()).not.toContain('<!--')
  })

  it('shows its action, and a close control named by closeLabel when it has a close listener', async () => {
    const onClose = vi.fn()
    const wrapper = mountComponent(
      Alert,
      { onClose, closeLabel: 'Close', role: 'status' },
      { action: () => h('a', { href: '#' }, 'Undo'), default: () => 'Sent.' }
    )
    const root = rootOf(wrapper)
    expect(root.attributes('role')).toBe('status')
    const action = root.element.children[2]
    expect(rulesOf(action)).toContain('margin-inline-start:auto')
    expect(action.querySelector('a')?.textContent).toBe('Undo')
    const close = wrapper.find('button')
    expect(close.attributes()).toMatchObject({ type: 'button', 'aria-label': 'Close' })
    expect(close.find('svg').exists()).toBe(true)
    await close.trigger('click')
    expect(onClose).toHaveBeenCalledOnce()
    expect(onClose.mock.calls[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('shows its action alone, without a close control', () => {
    const wrapper = mountComponent(Alert, {}, { action: () => 'Retry' })
    expect(rootOf(wrapper).element.children[2].textContent).toBe('Retry')
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('takes its defaults from the theme', () => {
    const themes = defineThemes({ light: darkTheme }, {
      Alert: {
        defaultProps: {
          severity: 'success',
          variant: 'contained',
          closeLabel: 'Dismiss',
          role: 'status',
        },
      },
    } satisfies ThemeComponents)
    const wrapper = mountComponent(Alert, { onClose: () => {} }, {}, themes.light)
    const root = rootOf(wrapper)
    expect(root.attributes('role')).toBe('status')
    expect(rulesOf(root.element)).toContain('background-color:var(--gild-palette-success-main)')
    expect(wrapper.find('button').attributes('aria-label')).toBe('Dismiss')
  })

  it('puts its class, style, space props, attributes and listeners on the root', async () => {
    const onClick = vi.fn()
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    const root = rootOf(
      mountComponent(Alert, {
        class: 'a',
        style: sheet.own,
        m: 2,
        id: 'alert',
        'data-testid': 'alert',
        onClick,
      })
    )
    expect(root.classes()).toContain('a')
    expect(root.attributes()).toMatchObject({ id: 'alert', 'data-testid': 'alert' })
    const rules = rulesOf(root.element)
    expect(rules).toContain('color:red')
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(root.attributes()).not.toHaveProperty('severity')
    await root.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('gives each slot its slotProps and the theme its styleOverrides', () => {
    const themes = defineThemes({ light: darkTheme }, {
      Alert: {
        styleOverrides: {
          root: { opacity: 0.5 },
          message: { letterSpacing: '1px' },
          closeButton: { padding: 0 },
        },
      },
    } satisfies ThemeComponents)
    const wrapper = mountComponent(
      Alert,
      {
        onClose: () => {},
        slotProps: {
          root: { 'data-part': 'root' },
          icon: { 'data-part': 'icon' },
          message: { className: 'message' },
          action: { 'data-part': 'action' },
          closeButton: { 'aria-describedby': 'hint' },
        },
      },
      {},
      themes.light
    )
    const root = rootOf(wrapper)
    expect(root.attributes('data-part')).toBe('root')
    expect(rulesOf(root.element)).toContain('opacity:0.5')
    const [icon, message, action] = root.element.children
    expect(icon.getAttribute('data-part')).toBe('icon')
    expect(message.classList).toContain('message')
    expect(rulesOf(message)).toContain('letter-spacing:1px')
    expect(action.getAttribute('data-part')).toBe('action')
    const close = wrapper.find('button')
    expect(close.attributes('aria-describedby')).toBe('hint')
    expect(rulesOf(close.element)).toContain('padding:0')
  })
})
