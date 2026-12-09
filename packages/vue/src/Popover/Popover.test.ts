import { h, type Component, nextTick, reactive, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Popover } from './Popover'

const sheet = StyleSheet.create({
  first: { color: 'rgb(1, 2, 3)' },
  second: { color: 'rgb(4, 5, 6)' },
})

function makeAnchor() {
  const anchor = document.createElement('button')
  anchor.getBoundingClientRect = () =>
    ({ top: 100, left: 40, width: 120, height: 30, bottom: 130, right: 160 }) as DOMRect
  document.body.append(anchor)
  return anchor
}

const content = () => h('p', { id: 'panel' }, 'Panel')
const panel = () => document.querySelector<HTMLElement>('#panel')
const surface = () => must(panel()?.parentElement)
const positioner = () => must(surface().parentElement)

describe('Popover', () => {
  it('renders nothing while closed', () => {
    mountComponent(Popover, { open: false, anchorEl: makeAnchor() }, { default: content })
    expect(panel()).toBeNull()
  })

  it('teleports the content and places the surface below its anchor when open', async () => {
    mountComponent(
      Popover,
      {
        open: true,
        anchorEl: makeAnchor(),
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
      },
      { default: content }
    )
    expect(must(panel()).closest('[role="presentation"]')?.parentElement).toBe(document.body)
    expect(positioner().style.top).toBe('130px')
    expect(positioner().style.left).toBe('40px')
    expect(positioner().style.transformOrigin).toBe('0px 0px')
    // Placed, so shown, once it has drawn again.
    await nextTick()
    expect(rulesOf(positioner())).toContain('position:absolute')
    expect(rulesOf(positioner())).not.toContain('opacity:0')
  })

  it('takes the anchor a function gives, and mirrors the start side right to left', () => {
    const anchor = makeAnchor()
    anchor.setAttribute('dir', 'rtl')
    mountComponent(Popover, { open: true, anchorEl: () => anchor }, { default: content })
    // jsdom lays nothing out: the surface is 0 wide, so its start edge is the anchor's right edge.
    expect(positioner().style.left).toBe('160px')
  })

  it('is a raised Paper surface that scrolls what does not fit', () => {
    mountComponent(Popover, { open: true, anchorEl: makeAnchor() }, { default: content })
    const rules = rulesOf(surface())
    expect(rules).toContain('box-shadow:var(--gild-shadows-8)')
    expect(rules).toContain('overflow-y:auto')
    expect(rules).toContain('background-color:var(--gild-background-paper)')
    mountComponent(Popover, { open: true, elevation: 2 }, { default: () => h('i', { id: 'two' }) })
    const raised = must(document.querySelector('#two')?.parentElement)
    expect(rulesOf(raised)).toContain('box-shadow:var(--gild-shadows-2)')
  })

  it('emits close and update:open on Escape and on a click outside the surface', async () => {
    const onClose = vi.fn()
    const onUpdate = vi.fn()
    mountComponent(
      Popover,
      { open: true, anchorEl: makeAnchor(), onClose, 'onUpdate:open': onUpdate },
      { default: content }
    )
    must(panel()).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onClose).toHaveBeenLastCalledWith(expect.any(Event), 'escapeKey')
    must(document.querySelector<HTMLElement>('[role="presentation"]')).click()
    expect(onClose).toHaveBeenLastCalledWith(expect.any(Event), 'backdropClick')
    expect(onUpdate).toHaveBeenCalledWith(false)
  })

  it('closes with v-model:open', async () => {
    const open = ref(true)
    mountThemed(() =>
      h(
        Popover,
        { open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value) },
        { default: content }
      )
    )
    must(document.querySelector<HTMLElement>('[role="presentation"]')).click()
    await nextTick()
    expect(panel()).toBeNull()
  })

  it('puts the style, class and attributes of the root and positioner slots on them', () => {
    mountComponent(
      Popover,
      {
        open: true,
        anchorEl: makeAnchor(),
        class: 'own',
        style: sheet.second,
        role: 'dialog',
        'data-testid': 'surface',
        slotProps: {
          root: { className: 'slot', style: sheet.first, 'data-mark': 'root' },
          positioner: { className: 'place', style: sheet.first, 'aria-description': 'Placed' },
        },
      },
      { default: content }
    )
    expect(surface().classList).toContain('slot')
    expect(surface().classList).toContain('own')
    expect(surface().getAttribute('data-mark')).toBe('root')
    expect(surface().getAttribute('role')).toBe('dialog')
    expect(surface().getAttribute('data-testid')).toBe('surface')
    // The style prop wins over slotProps.root.style.
    expect(rulesOf(surface())).toMatch(/color:rgb\(4, 5, 6\);?[^]*$/)
    expect(positioner().classList).toContain('place')
    expect(positioner().getAttribute('aria-description')).toBe('Placed')
    expect(rulesOf(positioner())).toContain('color:rgb(1, 2, 3)')
  })

  it('takes the looks of the theme for both slots', () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
        Popover: {
          styleOverrides: { root: { color: 'red' }, positioner: { color: 'blue' } },
        },
      }
    )
    mountComponent(
      Popover,
      { open: true, anchorEl: makeAnchor() },
      { default: content },
      themes.light
    )
    expect(rulesOf(surface())).toContain('color:red')
    expect(rulesOf(positioner())).toContain('color:blue')
  })

  it('places itself at anchorPosition, again on a resize, and on a scroll without the lock', async () => {
    const props = reactive<Record<string, unknown>>({
      open: true,
      anchorReference: 'anchorPosition',
      anchorPosition: { top: 200, left: 300 },
    })
    mountThemed(() => h(Popover as Component, props, { default: content }))
    expect(positioner().style.top).toBe('200px')
    positioner().style.top = ''
    window.dispatchEvent(new Event('resize'))
    expect(positioner().style.top).toBe('200px')
    positioner().style.top = ''
    window.dispatchEvent(new Event('scroll'))
    expect(positioner().style.top).toBe('')
    props.disableScrollLock = true
    await nextTick()
    window.dispatchEvent(new Event('scroll'))
    expect(positioner().style.top).toBe('200px')
    props.open = false
    await nextTick()
    expect(panel()).toBeNull()
    // Closed, it no longer listens.
    window.dispatchEvent(new Event('resize'))
  })

  it('falls back to the corner of the window for an anchorPosition left out', () => {
    mountComponent(Popover, { open: true, anchorReference: 'anchorPosition' }, { default: content })
    expect(positioner().style.top).toBe('16px')
  })

  it('places without clamping when marginThreshold is null', () => {
    mountComponent(
      Popover,
      {
        open: true,
        marginThreshold: null,
        anchorReference: 'anchorPosition',
        anchorPosition: { top: -50, left: -50 },
      },
      { default: content }
    )
    expect(positioner().style.top).toBe('-50px')
  })

  it('leaves the coordinates unset for anchorReference "none"', () => {
    mountComponent(Popover, { open: true, anchorReference: 'none' }, { default: content })
    expect(positioner().style.top).toBe('')
    expect(positioner().style.left).toBe('')
    expect(positioner().style.transformOrigin).toBe('0px 0px')
  })

  it('exposes updatePosition, which does nothing while closed', async () => {
    const popover = ref<{ updatePosition: () => void } | null>(null)
    const open = ref(false)
    mountThemed(() =>
      h(
        Popover,
        {
          ref: popover,
          open: open.value,
          anchorReference: 'anchorPosition',
          anchorPosition: { top: 5, left: 5 },
        },
        { default: content }
      )
    )
    expect(() => popover.value?.updatePosition()).not.toThrow()
    open.value = true
    await nextTick()
    positioner().style.top = ''
    popover.value?.updatePosition()
    expect(positioner().style.top).toBe('16px')
  })

  it('passes its options to the Modal: a backdrop, the content kept mounted, a container', () => {
    const container = document.createElement('section')
    document.body.append(container)
    mountComponent(
      Popover,
      { open: false, shouldKeepMounted: true, hasBackdrop: true, container, layer: 'tooltip' },
      { default: content }
    )
    const root = must(container.querySelector('[role="presentation"]'))
    expect(root.querySelector('#panel')).not.toBeNull()
    expect(root.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
    expect(rulesOf(root)).toContain('z-index:var(--gild-z-order-tooltip)')
  })

  it('stops listening when it unmounts', () => {
    const wrapper = mountComponent(Popover, { open: true }, { default: content })
    wrapper.unmount()
    window.dispatchEvent(new Event('resize'))
    expect(panel()).toBeNull()
  })
})
