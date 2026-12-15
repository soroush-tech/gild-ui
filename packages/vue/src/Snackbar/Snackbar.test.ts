import { defineComponent, h, type Component, nextTick, reactive, type PropType } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountThemed, must, rulesOf } from '../testing/css'
import { tick } from '../testing/transition'
import { Snackbar } from './Snackbar'

const standard = darkTheme.transitions.duration.standard
const findStatus = () => document.querySelector<HTMLElement>('[role="status"]')
const status = () => must(findStatus())
const snackbarRoot = () => must(status().parentElement)

/** Mounts a snackbar with reactive props, a message, and the slots given; the first move has begun. */
async function mount(
  initial: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = {},
  theme = darkTheme
) {
  const props = reactive<Record<string, unknown>>({ 'data-testid': 'snackbar', ...initial })
  const wrapper = mountThemed(
    () => h(Snackbar as Component, props, { message: () => 'Saved', ...slots }),
    theme
  )
  await tick(0)
  return { props, wrapper }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('Snackbar', () => {
  describe('showing', () => {
    it('is not in the tree until it is open', async () => {
      await mount()
      expect(findStatus()).toBeNull()
    })

    it('shows its message and its action when open, announced politely, teleported', async () => {
      await mount({ defaultOpen: true }, { action: () => h('button', { type: 'button' }, 'Undo') })
      expect(status().textContent).toBe('SavedUndo')
      expect(status().getAttribute('data-testid')).toBe('snackbar')
      expect(snackbarRoot().parentElement).toBe(document.body)
      expect(status().children).toHaveLength(2)
    })

    it('holds its content in place of the message and the action', async () => {
      await mount({ defaultOpen: true }, { default: () => h('p', 'Custom'), action: () => h('i') })
      expect(status().textContent).toBe('Custom')
    })

    it('draws no action box without an action', async () => {
      await mount({ defaultOpen: true })
      expect(status().children).toHaveLength(1)
    })

    it('opens and closes as isOpen changes, leaving the tree once its transition is done', async () => {
      const { props } = await mount({ isOpen: false })
      expect(findStatus()).toBeNull()
      props.isOpen = true
      await nextTick()
      await tick(0)
      expect(findStatus()).not.toBeNull()
      props.isOpen = false
      await nextTick()
      await tick(0)
      expect(findStatus()).not.toBeNull()
      await tick(standard)
      expect(findStatus()).toBeNull()
    })

    it('never takes the focus', async () => {
      const button = document.createElement('button')
      document.body.append(button)
      button.focus()
      await mount({ defaultOpen: true })
      expect(document.activeElement).toBe(button)
    })
  })

  describe('hiding by itself', () => {
    it('asks to close when the time is up, with the reason, and its owner decides', async () => {
      const onClose = vi.fn()
      await mount({ isOpen: true, autoHideDuration: 1000, onClose })
      await tick(999)
      expect(onClose).not.toHaveBeenCalled()
      await tick(1)
      expect(onClose).toHaveBeenCalledWith(expect.any(Event), 'timeout')
      await tick(standard)
      expect(findStatus()).not.toBeNull()
    })

    it('closes itself when it is uncontrolled', async () => {
      await mount({ defaultOpen: true, autoHideDuration: 100 })
      await tick(100)
      await tick(0)
      await tick(standard)
      expect(findStatus()).toBeNull()
    })

    it('closes with v-model:isOpen', async () => {
      const props = reactive<Record<string, unknown>>({ isOpen: true, autoHideDuration: 100 })
      props['onUpdate:isOpen'] = (value: boolean) => (props.isOpen = value)
      mountThemed(() => h(Snackbar as Component, props, { message: () => 'Saved' }))
      await tick(100)
      await tick(0)
      await tick(standard)
      expect(findStatus()).toBeNull()
    })

    it('stays for ever without a time', async () => {
      await mount({ defaultOpen: true })
      await tick(60_000)
      expect(findStatus()).not.toBeNull()
    })

    it('stops its clock while the pointer is on it, and starts again for half the time', async () => {
      const onClose = vi.fn()
      await mount({ isOpen: true, autoHideDuration: 1000, onClose })
      status().dispatchEvent(new MouseEvent('mouseenter'))
      await tick(5000)
      expect(onClose).not.toHaveBeenCalled()
      status().dispatchEvent(new MouseEvent('mouseleave'))
      await tick(499)
      expect(onClose).not.toHaveBeenCalled()
      await tick(1)
      expect(onClose).toHaveBeenCalledOnce()
    })

    it('stops its clock while the focus is on it, and starts again for resumeHideDuration', async () => {
      const onClose = vi.fn()
      await mount(
        { isOpen: true, autoHideDuration: 1000, resumeHideDuration: 100, onClose },
        { action: () => h('button', { id: 'undo' }, 'Undo') }
      )
      must(document.querySelector('#undo')).dispatchEvent(
        new FocusEvent('focusin', { bubbles: true })
      )
      await tick(5000)
      expect(onClose).not.toHaveBeenCalled()
      must(document.querySelector('#undo')).dispatchEvent(
        new FocusEvent('focusout', { bubbles: true })
      )
      await tick(100)
      expect(onClose).toHaveBeenCalledOnce()
    })

    it('starts no clock when the pointer leaves a message that stays', async () => {
      const onClose = vi.fn()
      await mount({ isOpen: true, onClose })
      status().dispatchEvent(new MouseEvent('mouseleave'))
      await tick(60_000)
      expect(onClose).not.toHaveBeenCalled()
    })

    it('stops its clock when it closes, and starts no clock closed', async () => {
      const onClose = vi.fn()
      const { props } = await mount({ isOpen: true, autoHideDuration: 1000, onClose })
      props.isOpen = false
      await nextTick()
      status().dispatchEvent(new MouseEvent('mouseleave'))
      await tick(5000)
      expect(onClose).not.toHaveBeenCalled()
    })

    it('stops its clock when it unmounts', async () => {
      const onClose = vi.fn()
      const { wrapper } = await mount({ isOpen: true, autoHideDuration: 1000, onClose })
      wrapper.unmount()
      await tick(5000)
      expect(onClose).not.toHaveBeenCalled()
    })
  })

  describe('asking to close', () => {
    it('asks on Escape, and closes itself when uncontrolled', async () => {
      const onClose = vi.fn()
      const onUpdate = vi.fn()
      await mount({ defaultOpen: true, onClose, 'onUpdate:isOpen': onUpdate })
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      expect(onClose).toHaveBeenCalledWith(expect.any(KeyboardEvent), 'escapeKeyDown')
      expect(onUpdate).toHaveBeenCalledWith(false)
      await nextTick()
      await tick(0)
      await tick(standard)
      expect(findStatus()).toBeNull()
    })

    it('leaves other keys alone', async () => {
      const onClose = vi.fn()
      await mount({ defaultOpen: true, onClose })
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
      expect(onClose).not.toHaveBeenCalled()
    })

    it('asks on a click away - and stays open when uncontrolled', async () => {
      const onClose = vi.fn()
      const onUpdate = vi.fn()
      await mount({ defaultOpen: true, onClose, 'onUpdate:isOpen': onUpdate })
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      expect(onClose).toHaveBeenCalledWith(expect.any(Event), 'clickaway')
      expect(onUpdate).not.toHaveBeenCalled()
      await tick(standard)
      expect(findStatus()).not.toBeNull()
    })

    it('does not ask for a click on itself', async () => {
      const onClose = vi.fn()
      await mount({ defaultOpen: true, onClose })
      status().dispatchEvent(new Event('pointerdown', { bubbles: true }))
      expect(onClose).not.toHaveBeenCalled()
    })

    it('listens only while it is open', async () => {
      const onClose = vi.fn()
      await mount({ isOpen: false, onClose })
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      expect(onClose).not.toHaveBeenCalled()
    })
  })

  describe('where it sits', () => {
    it('is fixed in the bottom start corner, above the page, by default', async () => {
      await mount({ defaultOpen: true })
      const rules = rulesOf(snackbarRoot())
      expect(rules).toContain('position:fixed')
      expect(rules).toContain('z-index:var(--gild-z-order-snackbar)')
      expect(rules).toContain('bottom:var(--gild-space-3)')
      expect(rules).toContain('pointer-events:none')
    })

    it('goes to the top end corner, on the layer it is given', async () => {
      await mount({
        defaultOpen: true,
        anchorOrigin: { vertical: 'top', horizontal: 'end' },
        layer: 'modal',
      })
      const rules = rulesOf(snackbarRoot())
      expect(rules).toContain('top:var(--gild-space-3)')
      expect(rules).toContain('z-index:var(--gild-z-order-modal)')
    })

    it('renders into the container it is given', async () => {
      const container = document.createElement('section')
      document.body.append(container)
      await mount({ defaultOpen: true, container })
      expect(snackbarRoot().parentElement).toBe(container)
    })

    it('takes a class and a style on its root', async () => {
      const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
      await mount({ defaultOpen: true, class: 'mine', style: sheet.own })
      expect(snackbarRoot().classList).toContain('mine')
      expect(rulesOf(snackbarRoot())).toContain('opacity:0.5')
    })
  })

  describe('transition', () => {
    it('is moved by the transition it is given, which tells it when it is out', async () => {
      const Instant = defineComponent({
        props: { isShown: Boolean as PropType<boolean> },
        emits: ['exited'],
        setup(props, { emit, slots }) {
          return () => {
            if (!props.isShown) queueMicrotask(() => emit('exited'))
            return slots.default?.()
          }
        },
      })
      const { props } = await mount({ isOpen: true, transition: Instant })
      expect(rulesOf(status())).not.toContain('opacity')
      props.isOpen = false
      await nextTick()
      await Promise.resolve()
      await nextTick()
      expect(findStatus()).toBeNull()
    })

    it('grows in by default', async () => {
      await mount({ defaultOpen: true })
      await tick(standard)
      // The transition's style is the child's: a class of the engine.
      expect(rulesOf(status())).toContain('opacity:1;transform:none;')
    })
  })

  describe('surface', () => {
    it('is rounded, on the modal background, in the theme text, by default', async () => {
      await mount({ defaultOpen: true })
      const rules = rulesOf(status())
      expect(rules).toContain('background-color:var(--gild-background-modal)')
      expect(rules).toContain('color:var(--gild-text-initial)')
      expect(rules).toContain('box-shadow:var(--gild-shadows-6)')
      expect(rules).toContain('pointer-events:auto')
    })

    it('takes a shape, a radius, a background and a text color of its own', async () => {
      await mount({
        defaultOpen: true,
        shape: 'rounded',
        borderRadius: 'md',
        bg: 'paper',
        textColor: 'secondary',
      })
      const rules = rulesOf(status())
      expect(rules).toContain('border-radius:var(--gild-radii-md)')
      expect(rules).toContain('background-color:var(--gild-background-paper)')
      expect(rules).toContain('color:var(--gild-text-secondary)')
    })
  })

  describe('theme', () => {
    it('takes its defaults from the theme, an own prop winning', async () => {
      const { light: theme } = defineThemes(
        { light: darkTheme },
        {
          Snackbar: {
            defaultProps: {
              autoHideDuration: 100,
              resumeHideDuration: 10,
              anchorOrigin: { vertical: 'top', horizontal: 'center' },
              layer: 'modal',
              shape: 'pill',
              borderRadius: 'md',
              bg: 'paper',
              textColor: 'secondary',
            },
          },
        }
      )
      const onClose = vi.fn()
      await mount({ isOpen: true, onClose, bg: 'default' }, {}, theme)
      const root = rulesOf(snackbarRoot())
      expect(root).toContain('top:var(--gild-space-3)')
      expect(root).toContain('justify-content:center')
      expect(root).toContain('z-index:var(--gild-z-order-modal)')
      const surface = rulesOf(status())
      expect(surface).toContain('background-color:var(--gild-background-default)')
      expect(surface).toContain('color:var(--gild-text-secondary)')
      status().dispatchEvent(new MouseEvent('mouseenter'))
      status().dispatchEvent(new MouseEvent('mouseleave'))
      await tick(10)
      expect(onClose).toHaveBeenCalledWith(expect.any(Event), 'timeout')
    })

    it('styles each slot from styleOverrides and slotProps', async () => {
      const themes = defineThemes(
        { light: darkTheme },
        {
          Snackbar: {
            styleOverrides: {
              root: { color: 'red' },
              content: { color: 'green' },
              message: { color: 'blue' },
              action: { color: 'olive' },
            },
          },
        }
      )
      await mount(
        {
          defaultOpen: true,
          slotProps: {
            content: { className: 'content', 'data-part': 'content' },
            message: { 'data-part': 'message' },
            action: { 'data-part': 'action' },
          },
        },
        { action: () => 'Undo' },
        themes.light
      )
      const [message, action] = Array.from(status().children)
      expect(rulesOf(snackbarRoot())).toContain('color:red')
      expect(rulesOf(status())).toContain('color:green')
      expect(status().classList).toContain('content')
      expect(status().getAttribute('data-part')).toBe('content')
      expect(rulesOf(message)).toContain('color:blue')
      expect(message.getAttribute('data-part')).toBe('message')
      expect(rulesOf(action)).toContain('color:olive')
      expect(action.getAttribute('data-part')).toBe('action')
    })
  })
})
