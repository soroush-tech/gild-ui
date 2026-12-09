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
const content = () => document.querySelector('p')

/** Mounts a `Collapse` around a paragraph with reactive `props`; the first move has begun when it resolves. */
const mount = async (initial: Record<string, unknown> = {}, theme?: Theme) => {
  const props: Record<string, unknown> = reactive({ 'data-testid': 'collapse', ...initial })
  mountThemed(() => h(Collapse, props, { default: () => h('p', 'Content') }), theme)
  await tick(0)
  return props
}

describe('Collapse', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // jsdom lays nothing out: the content is 120 tall and 80 wide.
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(120)
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(80)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('closed', () => {
    it('is nothing tall, hidden and cut off, with its content in the tree', async () => {
      await mount()
      expect(rulesOf(root())).toContain('height:0px')
      expect(rulesOf(root())).toContain('overflow:hidden')
      expect(rulesOf(root())).toContain('visibility:hidden')
      expect(content()).not.toBeNull()
    })

    it('keeps a collapsed size in pixels, and stays visible', async () => {
      await mount({ collapsedSize: 40 })
      expect(rulesOf(root())).toContain('height:40px')
      expect(rulesOf(root())).not.toContain('visibility')
    })

    it('keeps a collapsed size as it is given', async () => {
      await mount({ collapsedSize: '3rem' })
      expect(rulesOf(root())).toContain('height:3rem')
    })

    it('narrows, not shortens, when horizontal', async () => {
      await mount({ orientation: 'horizontal', collapsedSize: 10 })
      expect(rulesOf(root())).toContain('width:10px')
      expect(rulesOf(root())).not.toContain('height')
    })
  })

  describe('open', () => {
    it('is as big as its content, at once, when shown and it need not appear', async () => {
      await mount({ isShown: true, shouldAppear: false })
      expect(root().style.height).toBe('')
      expect(rulesOf(root())).not.toContain('height:0px')
      expect(rulesOf(root())).not.toContain('visibility')
    })

    it('opens to the height of its content, then leaves the height to the content', async () => {
      const props = await mount()
      props.isShown = true
      await settle()
      expect(root().style.height).toBe('120px')
      await tick(standard)
      expect(root().style.height).toBe('')
    })

    it('closes from the height of its content to its collapsed size', async () => {
      const props = await mount({ isShown: true, shouldAppear: false })
      Object.assign(props, { isShown: false, collapsedSize: 30 })
      await settle()
      expect(root().style.height).toBe('30px')
      await tick(standard)
      expect(root().style.height).toBe('')
      expect(rulesOf(root())).toContain('height:30px')
    })

    it('opens by its width, not its height, when horizontal', async () => {
      const props = await mount({ orientation: 'horizontal' })
      props.isShown = true
      await settle()
      expect(root().style.width).toBe('80px')
      expect(root().style.height).toBe('')
      expect(rulesOf(root())).toContain('width:max-content')
      await tick(standard)
      props.isShown = false
      await settle()
      expect(root().style.width).toBe('0px')
    })

    it('moves over the standard time and easing of the theme, or the ones it is given', async () => {
      const props = await mount()
      expect(rulesOf(root())).toContain(
        `transition:height ${standard}ms ${darkTheme.transitions.easing.standard}`
      )
      Object.assign(props, { timeout: 90, easing: 'exit' })
      await settle()
      expect(rulesOf(root())).toContain(
        `transition:height 90ms ${darkTheme.transitions.easing.exit}`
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
      expect(root().style.width).toBe('')
      expect(rulesOf(root())).toContain(
        `transition:width 77ms ${darkTheme.transitions.easing.enter}`
      )
      Object.assign(props, { isShown: false, orientation: 'vertical', collapsedSize: 5 })
      await settle()
      await tick(77)
      expect(rulesOf(root())).toContain('height:5px')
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
