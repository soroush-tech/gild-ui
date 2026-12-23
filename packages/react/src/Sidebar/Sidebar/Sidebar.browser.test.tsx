import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { finishMoves, pauseTrackMove } from '@gild-ui/shared/testing/gridTrack'
import { renderWithTheme } from '../../utils/test/renderWithTheme'
import { Sidebar, type SidebarProps } from './Sidebar'
import { SidebarItem } from '../SidebarItem'

// Real layout: the root is a grid whose rail column moves between the two widths, and the page's content
// beside it follows the track.

const COLLAPSED = 56 // 3.5rem
const EXPANDED = 224 // 14rem

const rail = () => screen.getByRole('navigation').firstElementChild as HTMLElement
const box = (element: Element) => element.getBoundingClientRect()
const content = () => screen.getByTestId('content')
const view = (props: Partial<SidebarProps> = {}, dir: 'ltr' | 'rtl' = 'ltr') => (
  <div dir={dir} data-testid="shell" style={{ display: 'flex', width: '800px', height: '300px' }}>
    <Sidebar aria-label="Primary" {...props}>
      <SidebarItem icon="folder" label="A label much wider than the collapsed rail" />
    </Sidebar>
    <main data-testid="content" style={{ flex: 1 }}>
      Content
    </main>
  </div>
)

/** The rail's width, and the content's start edge and width, against the shell's start edge. */
const geometry = (dir: 'ltr' | 'rtl' = 'ltr') => {
  const shell = box(screen.getByTestId('shell'))
  const main = box(content())
  return {
    rail: box(rail()).width,
    start: dir === 'ltr' ? main.left - shell.left : shell.right - main.right,
    width: main.width,
  }
}

describe('Sidebar in a browser', () => {
  it.each(['ltr', 'rtl'] as const)(
    'moves the rail column open and closed, the content following it (%s)',
    async (dir) => {
      const { rerender } = renderWithTheme(view({}, dir))
      expect(geometry(dir)).toEqual({ rail: COLLAPSED, start: COLLAPSED, width: 800 - COLLAPSED })

      rerender(view({ isOpen: true }, dir))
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

      rerender(view({}, dir))
      const closing = await pauseTrackMove('grid-template-columns', 100)
      const shut = EXPANDED - (EXPANDED - COLLAPSED) * closing
      expect(geometry(dir).rail).toBeCloseTo(shut, 0)
      expect(geometry(dir).start).toBeCloseTo(shut, 0)
      finishMoves()
      expect(geometry(dir)).toEqual({ rail: COLLAPSED, start: COLLAPSED, width: 800 - COLLAPSED })
    }
  )

  it('is as wide as the rail alone when anchored right with no panel', () => {
    renderWithTheme(view({ anchor: 'right', isOpen: true }))
    const nav = box(screen.getByRole('navigation'))
    expect(nav.width).toBe(EXPANDED)
    expect(box(rail()).left).toBe(nav.left)
    expect(box(content()).left).toBe(nav.right)
  })

  it('puts a panel beside the rail, on its inner side, and the content beside both', () => {
    renderWithTheme(
      view({ anchor: 'right', panel: <p>Detail</p>, panelWidth: '100px', isOpen: false })
    )
    const nav = box(screen.getByRole('navigation'))
    const panel = box(screen.getByText('Detail').parentElement!)
    expect(nav.width).toBe(COLLAPSED + 100)
    // Anchored right, the panel is the rail's inner side: the left.
    expect(panel.left).toBe(nav.left)
    expect(box(rail()).left).toBe(nav.left + 100)
    expect(box(content()).left).toBe(nav.right)
  })

  it('has one width stacked, and moves nothing', () => {
    renderWithTheme(view({ layout: 'stacked', isOpen: true }))
    expect(box(rail()).width).toBe(88) // 5.5rem
    expect(document.getAnimations()).toHaveLength(0)
  })
})
