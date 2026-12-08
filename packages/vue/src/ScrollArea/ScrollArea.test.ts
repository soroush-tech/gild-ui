import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { ScrollArea } from './ScrollArea'

/**
 * Gives jsdom's boxes the sizes a browser would measure: `content` long and `view` in view on both
 * axes, with every track as long as the view.
 */
const sized = (content: number, view: number) => {
  for (const name of ['scrollHeight', 'scrollWidth'] as const) {
    vi.spyOn(HTMLElement.prototype, name, 'get').mockReturnValue(content)
  }
  for (const name of ['clientHeight', 'clientWidth'] as const) {
    vi.spyOn(HTMLElement.prototype, name, 'get').mockReturnValue(view)
  }
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    top: 0,
    left: 0,
    right: view,
    height: view,
    width: view,
  } as DOMRect)
}

// jsdom has no ResizeObserver: a stub that watches nothing.
beforeEach(() =>
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  )
)
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const content = { default: () => h('p', 'Content') }
const mountArea = async (props: Record<string, unknown> = {}) => {
  const wrapper = mountComponent(ScrollArea, { 'data-testid': 'area', ...props }, content)
  await nextTick()
  return wrapper
}
const viewport = () => document.querySelector<HTMLElement>('[data-scroll-viewport]') as HTMLElement
const trackOn = (axis: 'x' | 'y') =>
  document.querySelector<HTMLElement>(`[data-scroll-track="${axis}"]`)
const thumbOn = (axis: 'x' | 'y') =>
  document.querySelector<HTMLElement>(`[data-scroll-track="${axis}"] [data-scroll-thumb]`)

/** The value the live variable of a property of the element holds now. */
const liveValueOf = (element: HTMLElement, property: string) => {
  const name = new RegExp(String.raw`${property}:var\((--[\w-]+)`).exec(rulesOf(element))?.[1]
  const declared = Array.from(document.styleSheets)
    .flatMap((sheet) => Array.from(sheet.cssRules))
    .map((rule) => rule.cssText)
    .join('')
  return new RegExp(String.raw`${name}: ([^;]+);`).exec(declared)?.[1]
}

const pointer = (type: string, init: Record<string, number>) =>
  Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
    button: 0,
    pointerId: 1,
    clientX: 0,
    clientY: 0,
    ...init,
  })

describe('ScrollArea', () => {
  it('is a frame around a box that scrolls down, with its content', async () => {
    await mountArea()
    const box = viewport()
    expect(box.textContent).toBe('Content')
    expect(box.getAttribute('data-testid')).toBe('area')
    expect(box.getAttribute('data-scroll-viewport')).toBe('true')
    expect(box.getAttribute('role')).toBeNull()
    expect(rulesOf(box)).toContain('overflow-y:auto')
    expect(rulesOf(box)).toContain('overflow-x:hidden')
    const root = box.parentElement as HTMLElement
    expect(rulesOf(root)).toContain('position:relative')
    expect(root.getAttribute('data-testid')).toBeNull()
  })

  it('draws no track while nothing overflows', async () => {
    sized(100, 100)
    await mountArea({ axes: 'both' })
    expect(trackOn('y')).toBeNull()
    expect(trackOn('x')).toBeNull()
  })

  it.each([
    ['y', 'x'],
    ['x', 'y'],
  ] as const)('draws a track and a thumb for the %s axis it scrolls', async (axis, other) => {
    sized(400, 100)
    await mountArea({ axes: axis })
    const track = trackOn(axis) as HTMLElement
    expect(track.getAttribute('aria-hidden')).toBe('true')
    expect(thumbOn(axis)?.getAttribute('data-scroll-thumb')).toBe('true')
    expect(trackOn(other)).toBeNull()
    expect(rulesOf(thumbOn(axis) as HTMLElement)).toContain('opacity:0')
  })

  it('draws both tracks for both axes', async () => {
    sized(400, 100)
    await mountArea({ axes: 'both' })
    expect(trackOn('y')).not.toBeNull()
    expect(trackOn('x')).not.toBeNull()
  })

  it('moves the thumb as the box scrolls, through a live value', async () => {
    sized(400, 100)
    await mountArea()
    expect(liveValueOf(thumbOn('y') as HTMLElement, 'top')).toBe('0%')
    viewport().scrollTop = 300
    viewport().dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(liveValueOf(thumbOn('y') as HTMLElement, 'top')).toBe('75%')
    expect(liveValueOf(thumbOn('y') as HTMLElement, 'height')).toBe('25%')
  })

  it('pages toward a press off the thumb, and drags the thumb, shown until it is let go', async () => {
    sized(400, 100)
    await mountArea()
    const box = viewport()
    box.scrollBy = vi.fn()
    const track = trackOn('y') as HTMLElement
    track.setPointerCapture = vi.fn()
    track.dispatchEvent(pointer('pointerdown', { clientY: 80 }))
    expect(box.scrollBy).toHaveBeenLastCalledWith({ top: 100 })

    track.dispatchEvent(pointer('pointerdown', { clientY: 10 }))
    await nextTick()
    expect(rulesOf(thumbOn('y') as HTMLElement)).toContain('opacity:1')
    track.dispatchEvent(pointer('pointermove', { clientY: 35 }))
    expect(box.scrollTop).toBe(100)
    track.dispatchEvent(pointer('pointerup', { clientY: 35 }))
    await nextTick()
    expect(rulesOf(thumbOn('y') as HTMLElement)).toContain('opacity:0')
  })

  it('lets go of a drag that is still going when it unmounts', async () => {
    sized(400, 100)
    const wrapper = await mountArea()
    const track = trackOn('y') as HTMLElement
    track.setPointerCapture = vi.fn()
    const remove = vi.spyOn(track, 'removeEventListener')
    track.dispatchEvent(pointer('pointerdown', { clientY: 10 }))
    wrapper.unmount()
    expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function))
  })

  it('names the box as a region, and puts it in the tab order', async () => {
    await mountArea({ 'aria-label': 'Log', tabIndex: 0 })
    expect(viewport().getAttribute('role')).toBe('region')
    expect(viewport().getAttribute('aria-label')).toBe('Log')
    expect(viewport().getAttribute('tabindex')).toBe('0')
    document.body.replaceChildren()
    await mountArea({ 'aria-labelledby': 'title', tabindex: 0 })
    expect(viewport().getAttribute('role')).toBe('region')
    expect(viewport().getAttribute('tabindex')).toBe('0')
  })

  it('gives the box its listeners, and the frame its size, space, class and style', async () => {
    const onScroll = vi.fn()
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    await mountArea({ onScroll, maxHeight: '200px', m: 2, class: 'mine', style: sheet.own })
    viewport().dispatchEvent(new Event('scroll'))
    expect(onScroll).toHaveBeenCalled()
    const root = viewport().parentElement as HTMLElement
    expect(root.classList).toContain('mine')
    const rules = rulesOf(root)
    expect(rules).toContain('max-height:200px')
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(rules).toContain('opacity:0.5')
  })

  it('hands the scrolling box to a ref or a function', async () => {
    const box = ref<HTMLElement | null>(null)
    const wrapper = await mountArea({ viewportRef: box })
    expect(box.value).toBe(viewport())
    const seen = vi.fn()
    mountThemed(() => h(ScrollArea, { viewportRef: seen }, content))
    expect(seen).toHaveBeenCalledWith(expect.any(HTMLElement))
    wrapper.unmount()
    expect(box.value).toBeNull()
  })

  it('takes its axes from the theme, and overrides each slot', async () => {
    sized(400, 100)
    const sheet = StyleSheet.create({ thumb: { color: 'red' } })
    const themes = defineThemes({ light: darkTheme }, {
      ScrollArea: {
        defaultProps: { axes: 'x' },
        styleOverrides: { viewport: { outline: 'none' } },
      },
    } satisfies ThemeComponents)
    mountComponent(
      ScrollArea,
      {
        slotProps: {
          root: { className: 'root' },
          viewport: { 'data-v': '1' },
          track: { className: 'track' },
          thumb: { style: sheet.thumb },
        },
      },
      content,
      themes.light
    )
    await nextTick()
    expect(trackOn('x')?.classList).toContain('track')
    expect(rulesOf(trackOn('x') as HTMLElement)).toContain('position:absolute')
    expect(trackOn('y')).toBeNull()
    expect(rulesOf(thumbOn('x') as HTMLElement)).toContain('color:red')
    expect(viewport().getAttribute('data-v')).toBe('1')
    expect(rulesOf(viewport())).toContain('outline:none')
    expect(viewport().parentElement?.classList).toContain('root')
  })
})
