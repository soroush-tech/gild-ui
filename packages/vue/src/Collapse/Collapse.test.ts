import { h, reactive } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountThemed, rulesOf } from '../testing/css'
import { settle, tick } from '../testing/transition'
import { Collapse } from '.'
import type { Theme } from '@gild-ui/shared/theme/themes'

const standard = darkTheme.transitions.duration.standard
const sheet = StyleSheet.create({
  first: { color: 'rgb(1, 2, 3)' },
  second: { color: 'rgb(4, 5, 6)' },
})

const root = () => document.querySelector<HTMLElement>('[data-testid="collapse"]')!
const wrapper = () => root().firstElementChild as HTMLElement
const content = () => document.querySelector('p')

/** Mounts a `Collapse` around a paragraph with reactive `props`; the first move has begun when it resolves. */
const mount = async (initial: Record<string, unknown> = {}, theme?: Theme) => {
  const props: Record<string, unknown> = reactive({ 'data-testid': 'collapse', ...initial })
  mountThemed(() => h(Collapse, props, { default: () => h('p', 'Content') }), theme)
  await tick(0)
  return props
}

describe('Collapse', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  describe('closed', () => {
    it('is a grid with a track of nothing, cut off, and its content inert in the tree', async () => {
      await mount()
      expect(rulesOf(root())).toContain('display:grid')
      expect(rulesOf(root())).toContain('overflow:hidden')
      expect(rulesOf(root())).toContain('grid-template-rows:0fr')
      expect(wrapper().hasAttribute('inert')).toBe(true)
      expect(content()).not.toBeNull()
    })

    it('keeps a collapsed size in pixels as the least size of the wrapper, and is not inert', async () => {
      await mount({ collapsedSize: 40 })
      expect(rulesOf(wrapper())).toContain('min-height:40px')
      expect(wrapper().hasAttribute('inert')).toBe(false)
    })

    it('keeps a collapsed size as it is given', async () => {
      await mount({ collapsedSize: '3rem' })
      expect(rulesOf(wrapper())).toContain('min-height:3rem')
    })

    it('narrows, not shortens, when horizontal: a column as wide as its content', async () => {
      await mount({ orientation: 'horizontal', collapsedSize: 10 })
      expect(rulesOf(root())).toContain('grid-template-columns:0fr')
      expect(rulesOf(root())).toContain('width:max-content')
      expect(rulesOf(root())).not.toContain('grid-template-rows')
      expect(rulesOf(wrapper())).toContain('min-width:10px')
      expect(rulesOf(wrapper().firstElementChild!)).toContain('width:max-content')
    })
  })

  describe('open', () => {
    it('is as big as its content, at once, when shown and it need not appear', async () => {
      await mount({ isShown: true, shouldAppear: false })
      expect(rulesOf(root())).toContain('grid-template-rows:1fr')
      expect(wrapper().hasAttribute('inert')).toBe(false)
    })

    it('opens its track to the content as it starts to move, and is not inert from then', async () => {
      const props = await mount()
      props.isShown = true
      await settle()
      expect(rulesOf(root())).toContain('grid-template-rows:1fr')
      expect(wrapper().hasAttribute('inert')).toBe(false)
      await tick(standard)
      // No size is written on any element: the track is the style's.
      expect(root().style.height).toBe('')
    })

    it('closes its track as it starts to move, and is inert once it is closed', async () => {
      const props = await mount({ isShown: true, shouldAppear: false })
      props.isShown = false
      await settle()
      expect(rulesOf(root())).toContain('grid-template-rows:0fr')
      expect(wrapper().hasAttribute('inert')).toBe(false)
      await tick(standard)
      expect(wrapper().hasAttribute('inert')).toBe(true)
    })

    it('opens by its columns, not its rows, when horizontal', async () => {
      const props = await mount({ orientation: 'horizontal' })
      props.isShown = true
      await settle()
      expect(rulesOf(root())).toContain('grid-template-columns:1fr')
      await tick(standard)
      props.isShown = false
      await settle()
      expect(rulesOf(root())).toContain('grid-template-columns:0fr')
    })

    it('moves its track over the standard time and easing of the theme, or the ones it is given', async () => {
      const props = await mount()
      expect(rulesOf(root())).toContain(
        `transition:grid-template-rows ${standard}ms ${darkTheme.transitions.easing.standard}`
      )
      Object.assign(props, { timeout: 90, easing: 'exit' })
      await settle()
      expect(rulesOf(root())).toContain(
        `transition:grid-template-rows 90ms ${darkTheme.transitions.easing.exit}`
      )
    })
  })

  it('emits each moment with the node that moves', async () => {
    const names = ['enter', 'entering', 'entered', 'exit', 'exiting', 'exited'] as const
    const calls: string[] = []
    const listeners = Object.fromEntries(
      names.map((name) => [
        `on${name[0].toUpperCase()}${name.slice(1)}`,
        (node: HTMLElement) => {
          expect(node).toBe(root())
          calls.push(name)
        },
      ])
    )
    const props = await mount(listeners)
    props.isShown = true
    await settle()
    await tick(standard)
    props.isShown = false
    await settle()
    await tick(standard)
    expect(calls).toEqual(names)
  })

  it('leaves the tree until opened and once closed, when asked', async () => {
    const props = await mount({ shouldMountOnEnter: true, shouldUnmountOnExit: true })
    expect(content()).toBeNull()
    props.isShown = true
    await settle()
    expect(content()).not.toBeNull()
    props.isShown = false
    await settle()
    await tick(standard)
    expect(content()).toBeNull()
  })

  describe('theme', () => {
    it('takes its defaults from the theme, an own prop winning', async () => {
      const themes = defineThemes(
        { light: darkTheme },
        {
          Collapse: {
            defaultProps: {
              orientation: 'horizontal' as const,
              collapsedSize: 12,
              timeout: 77,
              easing: 'enter' as const,
              shouldAppear: false,
            },
          },
        }
      )
      const props = await mount({ isShown: true }, themes.light)
      // shouldAppear is off: open at once.
      expect(rulesOf(root())).toContain('grid-template-columns:1fr')
      expect(rulesOf(root())).toContain(
        `transition:grid-template-columns 77ms ${darkTheme.transitions.easing.enter}`
      )
      Object.assign(props, { isShown: false, orientation: 'vertical', collapsedSize: 5 })
      await settle()
      await tick(77)
      expect(rulesOf(wrapper())).toContain('min-height:5px')
    })

    it('styles each slot from styleOverrides', async () => {
      const themes = defineThemes(
        { light: darkTheme },
        {
          Collapse: {
            styleOverrides: {
              root: { opacity: 0.9 },
              wrapper: { opacity: 0.8 },
              inner: { opacity: 0.7 },
            },
          },
        }
      )
      await mount({ isShown: true, shouldAppear: false }, themes.light)
      expect(rulesOf(root())).toContain('opacity:0.9')
      expect(rulesOf(root().firstElementChild!)).toContain('opacity:0.8')
      expect(rulesOf(root().firstElementChild!.firstElementChild!)).toContain('opacity:0.7')
    })
  })
})

describe('Collapse overrides', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const mark = (name: string) => ({
    className: name,
    style: sheet.first,
    'data-mark': name,
    'aria-details': name,
  })
  const expectMarked = (element: Element, name: string) => {
    expect(element.classList).toContain(name)
    expect(element.getAttribute('data-mark')).toBe(name)
    expect(element.getAttribute('aria-details')).toBe(name)
    expect(rulesOf(element)).toContain('color:rgb(1, 2, 3)')
  }

  it('puts the style, class name and attributes of each slot on its element', async () => {
    await mount({
      isShown: true,
      slotProps: { root: mark('root'), wrapper: mark('wrapper'), inner: mark('inner') },
    })
    expectMarked(root(), 'root')
    expectMarked(content()!.parentElement!, 'inner')
    expectMarked(content()!.parentElement!.parentElement!, 'wrapper')
  })

  it('lets the style prop win over slotProps.root.style, and joins the classes', async () => {
    await mount({
      isShown: true,
      class: 'own',
      style: [false, null, undefined, sheet.second],
      slotProps: { root: { className: 'slot', style: sheet.first } },
    })
    expect(root().classList).toContain('slot')
    expect(root().classList).toContain('own')
    const rules = rulesOf(root())
    expect(rules.lastIndexOf('color:rgb(4, 5, 6)')).toBeGreaterThan(
      rules.lastIndexOf('color:rgb(1, 2, 3)')
    )
  })
})
