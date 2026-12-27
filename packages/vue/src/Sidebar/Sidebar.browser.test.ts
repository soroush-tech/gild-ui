import { h, ref } from 'vue'
import { finishMoves, pauseTrackMove } from '@gild-ui/shared/testing/gridTrack'
import { mountThemed, must } from '../testing/css'
import { Sidebar } from './Sidebar'
import { SidebarItem } from './SidebarItem'
import type { SidebarProps } from './Sidebar.types'

// Real layout, as the web's: the root is a grid whose rail column moves between the two widths, and the
// page's content beside it follows the track.

const COLLAPSED = 56 // 3.5rem
const EXPANDED = 224 // 14rem

const nav = () => must(document.querySelector('nav'))
const rail = () => must(nav().firstElementChild)
const byTestId = (testId: string) => must(document.querySelector(`[data-testid="${testId}"]`))
const box = (element: Element) => element.getBoundingClientRect()

/**
 * Mounts a `Sidebar` with `props` beside the page's content, in a shell of `dir`, with a panel given in
 * place when `hasPanel`; whether it is open is the ref it returns, which a test sets to move it.
 */
const mount = (
  initial: Partial<SidebarProps> = {},
  dir: 'ltr' | 'rtl' = 'ltr',
  hasPanel = false
) => {
  const isOpen = ref(initial.isOpen ?? false)
  mountThemed(() =>
    h(
      'div',
      { dir, 'data-testid': 'shell', style: { display: 'flex', width: '800px', height: '300px' } },
      [
        h(
          Sidebar,
          { 'aria-label': 'Primary', ...initial, isOpen: isOpen.value },
          {
            default: () =>
              h(SidebarItem, {
                icon: 'folder',
                label: 'A label much wider than the collapsed rail',
              }),
            ...(hasPanel && { panel: () => h('p', 'Detail') }),
          }
        ),
        h('main', { 'data-testid': 'content', style: { flex: '1' } }, 'Content'),
      ]
    )
  )
  return isOpen
}

/** The rail's width, and the content's start edge and width, against the shell's start edge. */
const geometry = (dir: 'ltr' | 'rtl') => {
  const shell = box(byTestId('shell'))
  const main = box(byTestId('content'))
  return {
    rail: box(rail()).width,
    start: dir === 'ltr' ? main.left - shell.left : shell.right - main.right,
    width: main.width,
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('Sidebar in a browser', () => {
  it.each(['ltr', 'rtl'] as const)(
    'moves the rail column open and closed, the content following it (%s)',
    async (dir) => {
      const isOpen = mount({}, dir)
      expect(geometry(dir)).toEqual({ rail: COLLAPSED, start: COLLAPSED, width: 800 - COLLAPSED })

      isOpen.value = true
      const opening = await pauseTrackMove('grid-template-columns', 100)
      const open = COLLAPSED + (EXPANDED - COLLAPSED) * opening
      const midway = geometry(dir)
      expect(midway.rail).toBeCloseTo(open, 0)
      expect(midway.start).toBeCloseTo(open, 0)
      expect(midway.width).toBeCloseTo(800 - open, 0)
      // The rail clips the labels it has no room for yet.
      expect(getComputedStyle(rail()).overflowX).toBe('hidden')
      finishMoves()
      expect(geometry(dir)).toEqual({ rail: EXPANDED, start: EXPANDED, width: 800 - EXPANDED })

      isOpen.value = false
      const closing = await pauseTrackMove('grid-template-columns', 100)
      const shut = EXPANDED - (EXPANDED - COLLAPSED) * closing
      expect(geometry(dir).rail).toBeCloseTo(shut, 0)
      expect(geometry(dir).start).toBeCloseTo(shut, 0)
      finishMoves()
      expect(geometry(dir)).toEqual({ rail: COLLAPSED, start: COLLAPSED, width: 800 - COLLAPSED })
    }
  )

  it('is as wide as the rail alone when anchored right with no panel', () => {
    mount({ anchor: 'right', isOpen: true })
    expect(box(nav()).width).toBe(EXPANDED)
    expect(box(rail()).left).toBe(box(nav()).left)
    expect(box(byTestId('content')).left).toBe(box(nav()).right)
  })

  it('puts a panel beside the rail, on its inner side, and the content beside both', () => {
    mount({ anchor: 'right', panelWidth: '100px' }, 'ltr', true)
    const panel = box(must(document.querySelector('section')))
    expect(box(nav()).width).toBe(COLLAPSED + 100)
    // Anchored right, the panel is the rail's inner side: the left.
    expect(panel.left).toBe(box(nav()).left)
    expect(box(rail()).left).toBe(box(nav()).left + 100)
    expect(box(byTestId('content')).left).toBe(box(nav()).right)
  })

  it('has one width stacked, and moves nothing', () => {
    mount({ layout: 'stacked', isOpen: true })
    expect(box(rail()).width).toBe(88) // 5.5rem
    expect(document.getAnimations()).toHaveLength(0)
  })
})
