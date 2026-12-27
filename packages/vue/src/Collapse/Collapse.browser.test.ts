import { h, nextTick, reactive } from 'vue'
import { userEvent } from 'vitest/browser'
import { finishMoves, pauseTrackMove } from '@gild-ui/shared/testing/gridTrack'
import { mountThemed, must } from '../testing/css'
import { Collapse } from '.'

// Real layout, as the web's: the root is a grid whose one track moves from `0fr` to `1fr`, and what
// follows it moves with it.

const byTestId = (testId: string) =>
  must(document.querySelector<HTMLElement>(`[data-testid="${testId}"]`))
const box = (testId: string) => byTestId(testId).getBoundingClientRect()
const wrapper = () => must(byTestId('collapse').firstElementChild)
const button = (name: string) =>
  must([...document.querySelectorAll('button')].find((element) => element.textContent === name))

/** Mounts a `Collapse` with reactive `props` among buttons and boxes: below it, or beside it horizontal. */
const mount = (initial: Record<string, unknown> = {}) => {
  const props: Record<string, unknown> = reactive({
    'data-testid': 'collapse',
    timeout: 40,
    ...initial,
  })
  const collapse = () =>
    h(Collapse, props, {
      default: () =>
        h('div', { 'data-testid': 'content', style: { width: '120px', height: '60px' } }, [
          h('button', { type: 'button' }, 'Inside'),
        ]),
    })
  mountThemed(() =>
    h('div', [
      h('button', { type: 'button' }, 'Before'),
      props.orientation === 'horizontal'
        ? h('div', { style: { display: 'flex' } }, [
            collapse(),
            h('div', { 'data-testid': 'beside' }, 'Beside'),
          ])
        : collapse(),
      h('div', { 'data-testid': 'below' }, 'Below'),
    ])
  )
  return props
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('Collapse in a browser', () => {
  it('is nothing tall closed, with what follows it where the root starts', () => {
    mount()
    expect(box('collapse').height).toBe(0)
    expect(box('below').top).toBe(box('collapse').top)
  })

  it('opens to the height of its content, moving what follows it over the way', async () => {
    const props = mount({ timeout: 1000 })
    const top = box('collapse').top
    props.isShown = true
    const progress = await pauseTrackMove('grid-template-rows', 500)
    expect(box('collapse').height).toBeCloseTo(60 * progress, 0)
    expect(box('below').top).toBeCloseTo(top + 60 * progress, 0)
    // The content keeps its own height: the root cuts it off.
    expect(box('content').height).toBe(60)
    finishMoves()
    expect(box('collapse').height).toBe(60)
    expect(box('below').top).toBe(top + 60)
  })

  it('closes from the height of its content to nothing, over the way', async () => {
    const props = mount({ timeout: 1000, isShown: true, shouldAppear: false })
    const top = box('collapse').top
    expect(box('collapse').height).toBe(60)
    props.isShown = false
    const progress = await pauseTrackMove('grid-template-rows', 500)
    expect(box('collapse').height).toBeCloseTo(60 * (1 - progress), 0)
    expect(box('below').top).toBeCloseTo(top + 60 * (1 - progress), 0)
    finishMoves()
    expect(box('collapse').height).toBe(0)
    expect(box('below').top).toBe(top)
  })

  it('is inert closed at nothing, so focus cannot enter it, and not once it opens', async () => {
    const props = mount()
    expect(wrapper().hasAttribute('inert')).toBe(true)
    button('Inside').focus()
    expect(document.activeElement).not.toBe(button('Inside'))
    button('Before').focus()
    await userEvent.tab()
    expect(document.activeElement).not.toBe(button('Inside'))
    props.isShown = true
    await vi.waitFor(() => expect(wrapper().hasAttribute('inert')).toBe(false))
    button('Before').focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(button('Inside'))
  })

  it('closes to its collapsed size, and is not inert then', async () => {
    const props = mount({ isShown: true, shouldAppear: false })
    expect(box('collapse').height).toBe(60)
    Object.assign(props, { isShown: false, collapsedSize: 20 })
    await vi.waitFor(() => expect(box('collapse').height).toBe(20))
    expect(box('below').top).toBe(box('collapse').top + 20)
    expect(wrapper().hasAttribute('inert')).toBe(false)
  })

  it('opens by the width of its content when horizontal, moving what is beside it', async () => {
    const props = mount({ orientation: 'horizontal', timeout: 1000 })
    const left = box('collapse').left
    expect(box('collapse').width).toBe(0)
    expect(box('beside').left).toBe(left)
    props.isShown = true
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
    mount({ isShown: true, shouldAppear: false })
    await nextTick()
    byTestId('content').style.height = '90px'
    expect(box('collapse').height).toBe(90)
    expect(box('below').top).toBe(box('collapse').top + 90)
  })
})
