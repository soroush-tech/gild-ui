import { defineComponent, h, nextTick, reactive, type VNodeChild } from 'vue'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '../..'
import { mountThemed, rulesOf } from '../../testing/css'
import { tick } from '../../testing/transition'
import { AccordionDetails } from '../AccordionDetails'
import { AccordionSummary } from '../AccordionSummary'
import { Accordion } from './Accordion'
import type { Theme } from '@gild-ui/shared/theme/themes'

const standard = darkTheme.transitions.duration.standard
const button = () => document.querySelector<HTMLButtonElement>('button')!
const region = () => document.querySelector<HTMLElement>('[role="region"]')
const root = () => document.querySelector<HTMLElement>('[data-testid="accordion"]')!

// A transition with no time of its own: the region is in the tree while it is shown.
const Instant = defineComponent({
  props: { isShown: Boolean },
  setup:
    (props, { slots }) =>
    () =>
      props.isShown ? slots.default?.() : null,
})

const content = (): VNodeChild => [
  h(AccordionSummary, () => 'Title'),
  h(AccordionDetails, () => 'Body'),
]

/** Mounts an `Accordion` with reactive `props`, which a test changes to re-render it. */
const mount = (initial: Record<string, unknown> = {}, theme?: Theme, slot = content) => {
  const props: Record<string, unknown> = reactive({ 'data-testid': 'accordion', ...initial })
  const wrapper = mountThemed(() => h(Accordion, props, { default: slot }), theme)
  return { props, wrapper }
}

const press = async () => {
  button().click()
  await nextTick()
}

describe('Accordion', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  describe('the summary and the region', () => {
    it('is a button in a heading, and a region it names, which it controls', () => {
      mount()
      expect(button().parentElement!.tagName).toBe('H3')
      expect(button().getAttribute('aria-controls')).toBe(region()!.id)
      expect(region()!.getAttribute('aria-labelledby')).toBe(button().id)
      expect(button().id).toMatch(/-summary$/)
      expect(region()!.id).toMatch(/-region$/)
    })

    it('is closed at first: in a closed Collapse, and not expanded', async () => {
      mount()
      await tick(0)
      expect(button().getAttribute('aria-expanded')).toBe('false')
      expect(region()!.textContent).toBe('Body')
      const collapse = root().children[1] as HTMLElement
      expect(collapse.contains(region())).toBe(true)
      expect(rulesOf(collapse)).toContain('visibility:hidden')
    })

    it('opens and closes as the summary is pressed, and says so', async () => {
      const onChange = vi.fn()
      const onUpdate = vi.fn()
      mount({ onChange, 'onUpdate:isExpanded': onUpdate })
      await press()
      await tick(standard + 1)
      expect(button().getAttribute('aria-expanded')).toBe('true')
      expect(rulesOf(root().children[1])).not.toContain('visibility:hidden')
      expect(onChange).toHaveBeenLastCalledWith(expect.any(MouseEvent), true)
      expect(onUpdate).toHaveBeenLastCalledWith(true)
      await press()
      expect(button().getAttribute('aria-expanded')).toBe('false')
      expect(onChange).toHaveBeenLastCalledWith(expect.any(MouseEvent), false)
    })

    it('keeps the summary first and puts the rest in the region, fragments opened', () => {
      mount({ transition: Instant, defaultExpanded: true }, undefined, () => [
        h(AccordionSummary, () => 'Title'),
        false,
        [h(AccordionDetails, () => 'One'), [null, 'Two'], undefined, true],
        h(AccordionDetails, () => 'Three'),
      ])
      expect(region()!.textContent).toBe('OneTwoThree')
      expect(region()!.contains(button())).toBe(false)
    })
  })

  it('draws an empty region with no content', () => {
    mountThemed(() => h(Accordion, { transition: Instant, defaultExpanded: true }))
    expect(region()!.textContent).toBe('')
  })

  describe('open or closed', () => {
    it('is open at once with defaultExpanded', () => {
      mount({ defaultExpanded: true })
      expect(button().getAttribute('aria-expanded')).toBe('true')
    })

    it("is the owner's with isExpanded: it asks, and does not move itself", async () => {
      const onChange = vi.fn()
      const { props } = mount({ isExpanded: false, onChange })
      await press()
      expect(onChange).toHaveBeenCalledWith(expect.any(MouseEvent), true)
      expect(button().getAttribute('aria-expanded')).toBe('false')
      props.isExpanded = true
      await nextTick()
      expect(button().getAttribute('aria-expanded')).toBe('true')
    })

    it('works with v-model:isExpanded', async () => {
      const { props } = mount({ isExpanded: false })
      props['onUpdate:isExpanded'] = (next: boolean) => {
        props.isExpanded = next
      }
      await nextTick()
      await press()
      expect(button().getAttribute('aria-expanded')).toBe('true')
    })
  })

  it('stays as it is when disabled, its summary off', async () => {
    const onChange = vi.fn()
    mount({ disabled: true, onChange })
    expect(button().disabled).toBe(true)
    await press()
    expect(onChange).not.toHaveBeenCalled()
    expect(button().getAttribute('aria-expanded')).toBe('false')
  })

  it('pads the summary at the sides, and not without gutters', () => {
    mount()
    expect(rulesOf(button())).toContain('padding:var(--gild-space-2) var(--gild-space-2)')
    document.body.innerHTML = ''
    mount({ hasGutters: false })
    expect(rulesOf(button())).toContain('padding:var(--gild-space-2) 0')
  })

  it('opens and closes the region by the transition it is given', async () => {
    mount({ transition: Instant })
    expect(region()).toBeNull()
    await press()
    expect(region()).not.toBeNull()
  })

  describe('surface', () => {
    it('is square, on the paper, in the theme text, with a thin border, by default', () => {
      mount()
      const rules = rulesOf(root())
      expect(rules).toContain('overflow:hidden')
      expect(rules).toContain('background-color:var(--gild-background-paper)')
      expect(rules).toContain('color:var(--gild-text-initial)')
      expect(rules).toContain('border-radius:var(--gild-radii-sq)')
      expect(rules).toContain(
        'border:var(--gild-border-widths-thin) solid var(--gild-border-default)'
      )
    })

    it('takes a radius, a background and a text color of its own', () => {
      mount({ borderRadius: 'md', bg: 'default', textColor: 'secondary' })
      const rules = rulesOf(root())
      expect(rules).toContain('border-radius:var(--gild-radii-md)')
      expect(rules).toContain('background-color:var(--gild-background-default)')
      expect(rules).toContain('color:var(--gild-text-secondary)')
    })

    it('takes them and hasGutters from the theme, an own prop winning', () => {
      const themes = defineThemes({ light: darkTheme }, {
        Accordion: {
          defaultProps: {
            borderRadius: 'lg',
            bg: 'default',
            textColor: 'secondary',
            hasGutters: false,
          },
        },
      } satisfies ThemeComponents)
      mount({ bg: 'paper' }, themes.light)
      const rules = rulesOf(root())
      expect(rules).toContain('border-radius:var(--gild-radii-lg)')
      expect(rules).toContain('background-color:var(--gild-background-paper)')
      expect(rules).toContain('color:var(--gild-text-secondary)')
      expect(rulesOf(button())).toContain('padding:var(--gild-space-2) 0')
    })

    it('is rounded as the theme rounds its surfaces', () => {
      mount({}, createTheme(darkTheme, { defaults: { surfaceRadius: 'md' } }))
      expect(rulesOf(root())).toContain('border-radius:var(--gild-radii-md)')
    })

    it('styles the root and the region from styleOverrides and slotProps', () => {
      const themes = defineThemes({ light: darkTheme }, {
        Accordion: { styleOverrides: { root: { opacity: 0.5 }, region: { color: 'red' } } },
      } satisfies ThemeComponents)
      mount({ slotProps: { region: { 'data-part': 'region' } } }, themes.light)
      expect(rulesOf(root())).toContain('opacity:0.5')
      expect(rulesOf(region()!)).toContain('color:red')
      expect(region()!.getAttribute('data-part')).toBe('region')
    })
  })

  it('takes space props, a class, a style and attributes on its root', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    mount({
      m: 2,
      class: 'own',
      style: sheet.own,
      id: 'a',
      slotProps: { root: { className: 'slot' } },
    })
    expect(root().id).toBe('a')
    expect(root().classList).toContain('own')
    expect(root().classList).toContain('slot')
    const rules = rulesOf(root())
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(rules).toContain('color:red')
    expect(root().hasAttribute('bg')).toBe(false)
  })
})
