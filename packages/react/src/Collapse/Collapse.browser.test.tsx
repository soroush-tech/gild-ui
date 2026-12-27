import { describe, it, expect, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { screen } from '@testing-library/react'
import { finishMoves, pauseTrackMove } from '@gild-ui/shared/testing/gridTrack'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { Collapse, type CollapseProps } from './Collapse'

// Real layout: the root is a grid whose one track moves from `0fr` to `1fr`, and what follows it moves
// with it.

const root = () => screen.getByTestId('collapse')
const wrapper = () => root().firstElementChild as HTMLElement
const box = (testId: string) => screen.getByTestId(testId).getBoundingClientRect()
const view = (props: Partial<CollapseProps> = {}) => (
  <div>
    <button type="button">Before</button>
    <div style={{ display: 'flex' }}>
      <Collapse data-testid="collapse" timeout={40} {...props}>
        <div data-testid="content" style={{ width: '120px', height: '60px' }}>
          <button type="button">Inside</button>
        </div>
      </Collapse>
      <div data-testid="beside">Beside</div>
    </div>
    <div data-testid="below">Below</div>
  </div>
)
// The column of a vertical root is the page's: its own row only holds it.
const verticalView = (props: Partial<CollapseProps> = {}) => (
  <div>
    <button type="button">Before</button>
    <Collapse data-testid="collapse" timeout={40} {...props}>
      <div data-testid="content" style={{ width: '120px', height: '60px' }}>
        <button type="button">Inside</button>
      </div>
    </Collapse>
    <div data-testid="below">Below</div>
  </div>
)

describe('Collapse in a browser', () => {
  it('is nothing tall closed, with what follows it where the root starts', () => {
    renderWithTheme(verticalView())
    expect(box('collapse').height).toBe(0)
    expect(box('below').top).toBe(box('collapse').top)
  })

  it('opens to the height of its content, moving what follows it over the way', async () => {
    const { rerender } = renderWithTheme(verticalView({ timeout: 1000 }))
    const top = box('collapse').top
    rerender(verticalView({ timeout: 1000, isShown: true }))
    const progress = await pauseTrackMove('grid-template-rows', 500)
    // Midway: the track is the eased part of the content's height, and what follows is below it.
    expect(box('collapse').height).toBeCloseTo(60 * progress, 0)
    expect(box('below').top).toBeCloseTo(top + 60 * progress, 0)
    // The content keeps its own height: the root cuts it off.
    expect(box('content').height).toBe(60)
    finishMoves()
    expect(box('collapse').height).toBe(60)
    expect(box('below').top).toBe(top + 60)
  })

  it('closes from the height of its content to nothing, over the way', async () => {
    const { rerender } = renderWithTheme(
      verticalView({ timeout: 1000, isShown: true, shouldAppear: false })
    )
    const top = box('collapse').top
    expect(box('collapse').height).toBe(60)
    rerender(verticalView({ timeout: 1000, isShown: false }))
    const progress = await pauseTrackMove('grid-template-rows', 500)
    expect(box('collapse').height).toBeCloseTo(60 * (1 - progress), 0)
    expect(box('below').top).toBeCloseTo(top + 60 * (1 - progress), 0)
    finishMoves()
    expect(box('collapse').height).toBe(0)
    expect(box('below').top).toBe(top)
  })

  it('is inert closed at nothing, so focus cannot enter it, and not once it opens', async () => {
    const { rerender } = renderWithTheme(verticalView())
    const inside = screen.getByRole('button', { name: 'Inside', hidden: true })
    expect(wrapper()).toHaveAttribute('inert')
    inside.focus()
    expect(inside).not.toHaveFocus()
    screen.getByRole('button', { name: 'Before' }).focus()
    await userEvent.tab()
    expect(inside).not.toHaveFocus()
    rerender(verticalView({ isShown: true }))
    await vi.waitFor(() => expect(wrapper()).not.toHaveAttribute('inert'))
    screen.getByRole('button', { name: 'Before' }).focus()
    await userEvent.tab()
    expect(inside).toHaveFocus()
  })

  it('closes to its collapsed size, and is not inert then', async () => {
    const { rerender } = renderWithTheme(verticalView({ isShown: true, shouldAppear: false }))
    expect(box('collapse').height).toBe(60)
    rerender(verticalView({ isShown: false, collapsedSize: 20 }))
    await vi.waitFor(() => expect(box('collapse').height).toBe(20))
    expect(box('below').top).toBe(box('collapse').top + 20)
    expect(wrapper()).not.toHaveAttribute('inert')
    rerender(verticalView({ isShown: true, collapsedSize: 20 }))
    await vi.waitFor(() => expect(box('collapse').height).toBe(60))
    rerender(verticalView({ isShown: false }))
    await vi.waitFor(() => expect(box('collapse').height).toBe(0))
  })

  it('opens by the width of its content when horizontal, moving what is beside it', async () => {
    const { rerender } = renderWithTheme(view({ orientation: 'horizontal', timeout: 1000 }))
    const left = box('collapse').left
    expect(box('collapse').width).toBe(0)
    expect(box('beside').left).toBe(left)
    rerender(view({ orientation: 'horizontal', timeout: 1000, isShown: true }))
    const progress = await pauseTrackMove('grid-template-columns', 500)
    // Midway: the root shows the eased part of the content's width, and the content keeps its own.
    expect(box('collapse').width).toBeCloseTo(120 * progress, 0)
    expect(box('beside').left).toBeCloseTo(left + 120 * progress, 0)
    expect(box('content').width).toBe(120)
    expect(box('content').height).toBe(60)
    finishMoves()
    expect(box('collapse').width).toBe(120)
    expect(box('beside').left).toBe(left + 120)
  })

  it('keeps showing content that grows once it is open', async () => {
    const { rerender } = renderWithTheme(verticalView())
    rerender(verticalView({ isShown: true }))
    await vi.waitFor(() => expect(box('collapse').height).toBe(60))
    screen.getByTestId('content').style.height = '90px'
    expect(box('collapse').height).toBe(90)
    expect(box('below').top).toBe(box('collapse').top + 90)
  })
})
