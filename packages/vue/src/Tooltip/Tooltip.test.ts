import { defineComponent, Fragment, h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Tooltip, TooltipGroup } from '.'
import { elementOf, firstElement } from './element'

const sheet = StyleSheet.create({ surface: { color: 'rgb(1, 2, 3)' } })

// What a browser says of a focus: by the keyboard (`:focus-visible`), or by the pointer.
const focusIsVisible = (isVisible: boolean) => {
  const matches = Element.prototype.matches
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
    this: Element,
    selector: string
  ) {
    return selector === ':focus-visible' ? isVisible : matches.call(this, selector)
  })
}

const button = () => must(document.querySelector<HTMLElement>('#child'))
const tip = () => document.querySelector<HTMLElement>('[role="tooltip"]')
const child =
  (props: Record<string, unknown> = {}) =>
  () =>
    h('button', { id: 'child', ...props }, 'Save')

const mountTooltip = (props: Record<string, unknown> = {}, slots = {}) =>
  mountComponent(Tooltip, { title: 'Save the file', ...props }, { default: child(), ...slots })

const hover = async (element: Element, type = 'mouseenter') => {
  element.dispatchEvent(new MouseEvent(type))
  vi.runAllTimers()
  await nextTick()
}

describe('Tooltip', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('hover', () => {
    it('opens after the enter delay, and closes as the pointer leaves', async () => {
      mountTooltip()
      button().dispatchEvent(new MouseEvent('mouseenter'))
      vi.advanceTimersByTime(99)
      await nextTick()
      expect(tip()).toBeNull()
      vi.advanceTimersByTime(1)
      await nextTick()
      expect(must(tip()).textContent).toBe('Save the file')
      // Teleported to the body, above the page.
      expect(must(tip()).parentElement).toBe(document.body)
      await hover(button(), 'mouseleave')
      expect(tip()).toBeNull()
    })

    it('stays open while the pointer is on it, and closes as it leaves it', async () => {
      mountTooltip({ leaveDelay: 200 })
      await hover(button())
      button().dispatchEvent(new MouseEvent('mouseleave'))
      must(tip()).dispatchEvent(new MouseEvent('mouseenter'))
      vi.advanceTimersByTime(300)
      await nextTick()
      expect(tip()).not.toBeNull()
      await hover(must(tip()), 'mouseleave')
      expect(tip()).toBeNull()
    })

    it('is not opened, or held open, by hover when it is not to be', async () => {
      const held = mountTooltip({ shouldOpenOnHover: false, defaultOpen: true })
      must(tip()).dispatchEvent(new MouseEvent('mouseenter'))
      await hover(must(tip()), 'mouseleave')
      await hover(button(), 'mouseleave')
      expect(tip()).not.toBeNull()
      held.unmount()
      mountTooltip({ shouldOpenOnHover: false })
      await hover(button())
      expect(tip()).toBeNull()
    })
  })

  describe('focus and touch', () => {
    it('opens on keyboard focus, closes on blur, and not for a focus the pointer gave', async () => {
      focusIsVisible(true)
      mountTooltip()
      button().dispatchEvent(new FocusEvent('focus'))
      vi.runAllTimers()
      await nextTick()
      expect(tip()).not.toBeNull()
      button().dispatchEvent(new FocusEvent('blur'))
      vi.runAllTimers()
      await nextTick()
      expect(tip()).toBeNull()
      vi.restoreAllMocks()
      focusIsVisible(false)
      button().dispatchEvent(new FocusEvent('focus'))
      vi.runAllTimers()
      await nextTick()
      expect(tip()).toBeNull()
    })

    it('is not opened by focus or touch when it is not to be', async () => {
      focusIsVisible(true)
      mountTooltip({ shouldOpenOnFocus: false, shouldOpenOnTouch: false })
      button().dispatchEvent(new FocusEvent('focus'))
      button().dispatchEvent(new Event('touchstart'))
      vi.runAllTimers()
      await nextTick()
      expect(tip()).toBeNull()
      button().dispatchEvent(new FocusEvent('blur'))
      button().dispatchEvent(new Event('touchend'))
      button().dispatchEvent(new Event('touchcancel'))
    })

    it('opens after a long touch, and closes a while after it ends or is cancelled', async () => {
      mountTooltip({ enterTouchDelay: 300, leaveTouchDelay: 500 })
      button().dispatchEvent(new Event('touchstart'))
      vi.advanceTimersByTime(300)
      await nextTick()
      expect(tip()).not.toBeNull()
      button().dispatchEvent(new Event('touchend'))
      vi.advanceTimersByTime(499)
      await nextTick()
      expect(tip()).not.toBeNull()
      vi.advanceTimersByTime(1)
      await nextTick()
      expect(tip()).toBeNull()
      button().dispatchEvent(new Event('touchstart'))
      vi.advanceTimersByTime(300)
      button().dispatchEvent(new Event('touchcancel'))
      vi.advanceTimersByTime(500)
      await nextTick()
      expect(tip()).toBeNull()
    })

    it('closes on a press of the child, but not for a touch', async () => {
      mountTooltip({ defaultOpen: true })
      button().dispatchEvent(Object.assign(new Event('pointerdown'), { pointerType: 'touch' }))
      vi.runAllTimers()
      await nextTick()
      expect(tip()).not.toBeNull()
      button().dispatchEvent(Object.assign(new Event('pointerdown'), { pointerType: 'mouse' }))
      vi.runAllTimers()
      await nextTick()
      expect(tip()).toBeNull()
    })

    it('closes on Escape, at once, and leaves other keys alone', async () => {
      const wrapper = mountTooltip({ defaultOpen: true })
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
      vi.runAllTimers()
      await nextTick()
      expect(tip()).not.toBeNull()
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      vi.runAllTimers()
      await nextTick()
      expect(tip()).toBeNull()
      wrapper.unmount()
    })
  })

  describe('controlled', () => {
    it('asks its owner, and does not move itself', async () => {
      const onOpen = vi.fn()
      const onClose = vi.fn()
      const onUpdate = vi.fn()
      mountTooltip({ isOpen: false, onOpen, onClose, 'onUpdate:isOpen': onUpdate })
      await hover(button())
      expect(onOpen).toHaveBeenCalledOnce()
      expect(onUpdate).toHaveBeenLastCalledWith(true)
      expect(tip()).toBeNull()
    })

    it('follows v-model:isOpen', async () => {
      const isOpen = ref(false)
      mountThemed(() =>
        h(
          Tooltip,
          {
            title: 'Hint',
            isOpen: isOpen.value,
            'onUpdate:isOpen': (value: boolean) => (isOpen.value = value),
          },
          { default: child() }
        )
      )
      await hover(button())
      expect(isOpen.value).toBe(true)
      expect(tip()).not.toBeNull()
      await hover(button(), 'mouseleave')
      expect(isOpen.value).toBe(false)
    })
  })

  describe('what it says, and of whom', () => {
    it('draws nothing for no title, or an empty one', async () => {
      mountTooltip({ title: '', defaultOpen: true })
      await nextTick()
      expect(tip()).toBeNull()
    })

    it('names its child by a text title, unless it has a name of its own', () => {
      const named = mountTooltip()
      expect(button().getAttribute('aria-label')).toBe('Save the file')
      named.unmount()
      mountComponent(
        Tooltip,
        { title: 'Hint' },
        { default: () => h('button', { id: 'child', 'aria-label': 'Own' }) }
      )
      expect(button().getAttribute('aria-label')).toBe('Own')
    })

    it('takes a title of any content from its slot, which names nothing', async () => {
      mountComponent(
        Tooltip,
        { defaultOpen: true },
        { default: child(), title: () => h('strong', 'Bold hint') }
      )
      expect(must(tip()).querySelector('strong')?.textContent).toBe('Bold hint')
      expect(button().hasAttribute('aria-label')).toBe(false)
    })

    it('describes its child only while it is open, after its own description', async () => {
      mountComponent(
        Tooltip,
        { title: 'Hint', shouldDescribeChild: true },
        { default: child({ 'aria-describedby': 'own' }) }
      )
      expect(button().getAttribute('aria-describedby')).toBe('own')
      expect(button().hasAttribute('aria-label')).toBe(false)
      await hover(button())
      expect(button().getAttribute('aria-describedby')).toBe(`own ${must(tip()).id}`)
    })

    it('describes no child with no description of its own, while closed', () => {
      mountTooltip({ shouldDescribeChild: true })
      expect(button().hasAttribute('aria-describedby')).toBe(false)
    })

    it('describes it the whole time by a hidden copy of the title, with isDescriptionPersistent', async () => {
      mountTooltip({ shouldDescribeChild: true, isDescriptionPersistent: true })
      const copy = must(document.getElementById(must(button().getAttribute('aria-describedby'))))
      expect(copy.textContent).toBe('Save the file')
      expect(rulesOf(copy)).toContain('position:absolute')
      await hover(button())
      expect(button().getAttribute('aria-describedby')).toBe(copy.id)
    })

    it('hands the child what it was given, with its own listeners kept', async () => {
      const own = vi.fn()
      const given = vi.fn()
      mountComponent(
        Tooltip,
        { title: 'Hint', 'aria-describedby': 'given', 'data-x': 'y', onClick: given },
        { default: child({ onClick: own }) }
      )
      button().click()
      expect(own).toHaveBeenCalledOnce()
      expect(given).toHaveBeenCalledOnce()
      expect(button().dataset.x).toBe('y')
    })
  })

  describe('a disabled child', () => {
    it('is wrapped in an element that takes the handlers and the placement', async () => {
      mountComponent(Tooltip, { title: 'Off' }, { default: child({ disabled: '' }) })
      const wrapper = must(button().parentElement)
      expect(wrapper.tagName).toBe('SPAN')
      expect(rulesOf(wrapper)).toContain('display:inline-grid')
      await hover(wrapper)
      expect(tip()).not.toBeNull()
    })

    it('is left alone when it is not to be wrapped', () => {
      mountComponent(
        Tooltip,
        { title: 'Off', shouldWrapDisabledChild: false },
        { default: child({ disabled: true }) }
      )
      expect(button().parentElement?.tagName).not.toBe('SPAN')
    })
  })

  describe('at a point', () => {
    it('is open when it is asked to be, at the point, and its child does not move it', async () => {
      mountTooltip({ isOpen: true, anchorPosition: { top: 200, left: 300 } })
      await nextTick()
      // jsdom lays nothing out: a surface of no size, a gap of 8 above the point.
      expect(must(tip()).style.top).toBe('192px')
      expect(must(tip()).style.left).toBe('300px')
      await hover(button(), 'mouseleave')
      expect(tip()).not.toBeNull()
    })

    it('needs no child', async () => {
      mountComponent(Tooltip, {
        title: 'Here',
        isOpen: true,
        anchorPosition: { top: 50, left: 60 },
      })
      await nextTick()
      expect(must(tip()).style.left).toBe('60px')
    })

    it('drops an open asked for before it was put at a point', async () => {
      const onOpen = vi.fn()
      const point = ref<{ top: number; left: number } | undefined>()
      mountThemed(() =>
        h(Tooltip, { title: 'Hint', anchorPosition: point.value, onOpen }, { default: child() })
      )
      button().dispatchEvent(new MouseEvent('mouseenter'))
      point.value = { top: 1, left: 1 }
      await nextTick()
      vi.runAllTimers()
      expect(onOpen).not.toHaveBeenCalled()
    })
  })

  describe('the surface', () => {
    it('is fixed above the page on its layer, and shown once placed below its child for want of room', async () => {
      mountTooltip({ defaultOpen: true, layer: 'modal' })
      await nextTick()
      const surface = must(tip())
      const rules = rulesOf(surface)
      expect(rules).toContain('position:fixed')
      expect(rules).toContain('z-index:var(--gild-z-order-modal)')
      expect(surface.style.visibility).toBe('visible')
    })

    it('takes no pointer events when it is not interactive, and is not held open', async () => {
      mountTooltip({ defaultOpen: true, isInteractive: false })
      expect(rulesOf(must(tip()))).toContain('pointer-events:none')
      must(tip()).dispatchEvent(new MouseEvent('mouseenter'))
      await hover(button(), 'mouseleave')
      expect(tip()).toBeNull()
    })

    it('puts class, data-testid, style and its slot on the surface, and swaps its element', () => {
      mountTooltip({
        defaultOpen: true,
        class: 'mine',
        'data-testid': 'tip',
        style: sheet.surface,
        slots: { root: 'section' },
        slotProps: { root: { 'data-slot': 'root' } },
      })
      const surface = must(tip())
      expect(surface.tagName).toBe('SECTION')
      expect(surface.classList).toContain('mine')
      expect(surface.dataset).toMatchObject({ testid: 'tip', slot: 'root' })
      expect(rulesOf(surface)).toContain('color:rgb(1, 2, 3)')
      expect(button().classList).not.toContain('mine')
    })

    it('takes the test id of its root slot', () => {
      mountTooltip({ defaultOpen: true, slotProps: { root: { 'data-testid': 'slot' } } })
      expect(must(tip()).dataset.testid).toBe('slot')
    })

    it('draws an arrow towards the child, with its slot', async () => {
      mountTooltip({
        defaultOpen: true,
        hasArrow: true,
        slotProps: { arrow: { 'data-testid': 'arrow' } },
      })
      await nextTick()
      const arrow = must(document.querySelector<HTMLElement>('[data-testid="arrow"]'))
      expect(arrow.getAttribute('aria-hidden')).toBe('true')
      expect(rulesOf(arrow)).toContain('transform:rotate(45deg)')
      // Placed again where it was, the arrow stays as it is.
      window.dispatchEvent(new Event('resize'))
      await nextTick()
      expect(document.querySelector('[data-testid="arrow"]')).toBe(arrow)
    })

    it('places itself again as the window changes, until it closes', async () => {
      const wrapper = mountTooltip({ defaultOpen: true })
      button().getBoundingClientRect = () => new DOMRect(100, 300, 50, 20)
      window.dispatchEvent(new Event('resize'))
      expect(must(tip()).style.top).toBe('292px')
      window.dispatchEvent(new Event('scroll'))
      wrapper.unmount()
      window.dispatchEvent(new Event('resize'))
    })

    it('is set for every tooltip by the theme', async () => {
      const themes = defineThemes({ light: darkTheme }, {
        Tooltip: { defaultProps: { placement: 'bottom', hasArrow: true } },
      } satisfies ThemeComponents)
      mountThemed(
        () => h(Tooltip, { title: 'Hint', defaultOpen: true }, { default: child() }),
        themes.light
      )
      await nextTick()
      // Below its child of no size: a gap of 8 under it.
      expect(must(tip()).style.top).toBe('8px')
    })
  })

  describe('its element', () => {
    it('is exposed by its template ref, and is the child', () => {
      const tooltip = ref<{ element: HTMLElement | null } | null>(null)
      mountThemed(() => h(Tooltip, { ref: tooltip, title: 'Hint' }, { default: child() }))
      expect(must(tooltip.value).element).toBe(button())
    })

    it('finds the first element of a slot, and the element of a ref', () => {
      expect(firstElement([null, 'text', [h('i')]])?.type).toBe('i')
      expect(firstElement(['text'])).toBeUndefined()
      expect(firstElement(h(Fragment, [h('u')]))?.type).toBe('u')
      const Plain = defineComponent(() => () => h('p', { id: 'plain' }))
      const plain = ref()
      mountThemed(() => h(Plain, { ref: plain }))
      expect(elementOf(plain.value)?.id).toBe('plain')
      const Shell = defineComponent(() => () => [h('b', { id: 'inner' })])
      const shell = ref()
      mountThemed(() => h(Shell, { ref: shell }))
      expect(elementOf(shell.value)?.id).toBe('inner')
      expect(elementOf(null)).toBeNull()
      expect(elementOf({ $el: null } as never)).toBeNull()
    })
  })
})

describe('TooltipGroup', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const two = (props: Record<string, unknown> = {}) =>
    mountThemed(() =>
      h(TooltipGroup, props, () => [
        h(Tooltip, { title: 'One' }, { default: () => h('button', { id: 'one' }) }),
        h(Tooltip, { title: 'Two' }, { default: () => h('button', { id: 'two' }) }),
      ])
    )
  const tips = () =>
    [...document.querySelectorAll('[role="tooltip"]')].map((tip) => tip.textContent)

  it('opens the next one at once, and closes the one before', async () => {
    two()
    const one = must(document.querySelector('#one'))
    const second = must(document.querySelector('#two'))
    one.dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(tips()).toEqual(['One'])
    second.dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(0)
    await nextTick()
    expect(tips()).toEqual(['Two'])
  })

  it('takes its window from the theme, without a group', async () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Tooltip: { defaultProps: { skipDelayDuration: 500 } } }
    )
    mountThemed(
      () => [
        h(Tooltip, { title: 'One' }, { default: () => h('button', { id: 'one' }) }),
        h(Tooltip, { title: 'Two' }, { default: () => h('button', { id: 'two' }) }),
      ],
      themes.light
    )
    must(document.querySelector('#one')).dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(100)
    await nextTick()
    must(document.querySelector('#one')).dispatchEvent(new MouseEvent('mouseleave'))
    vi.advanceTimersByTime(0)
    await nextTick()
    must(document.querySelector('#two')).dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(0)
    await nextTick()
    expect(tips()).toEqual(['Two'])
  })

  it('takes the window it is given', async () => {
    two({ skipDelayDuration: 50 })
    must(document.querySelector('#one')).dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(tips()).toEqual(['One'])
  })
})
