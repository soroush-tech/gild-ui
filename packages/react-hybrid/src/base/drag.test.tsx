import type { ComponentType } from 'react'
import { drag } from '../../test/drag'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { Direction } from '../engine/styleEngine'
import { styled } from '../style/styled'
import { BaseView, useDrag, type Drag, type DragOptions } from '.'

const Box = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>

// What each render of the harness read: the drag, and its direction while it rendered.
const drags: Drag[] = []
const directions: boolean[] = []
const latest = () => drags.at(-1)!

function Dragged(options: Partial<DragOptions>) {
  const dragged = useDrag({
    isDisabled: false,
    onStart: () => true,
    onMove: () => {},
    onEnd: () => {},
    ...options,
  })
  drags.push(dragged)
  directions.push(dragged.isRtl())
  return (
    <Box data-testid="box" {...dragged.rootProps}>
      {dragged.probe}
      <Box data-testid="inner" onPointerDown={(event: Event) => event.preventDefault()} />
    </Box>
  )
}

const handlers = () => ({ onStart: vi.fn(() => true), onMove: vi.fn(), onEnd: vi.fn() })
const box = { width: 200, height: 20 }

beforeEach(() => {
  drags.length = 0
  directions.length = 0
})

describe('useDrag', () => {
  it('follows a press, its moves and its release, from the element box', () => {
    const { onStart, onMove, onEnd } = handlers()
    renderThemed(<Dragged onStart={onStart} onMove={onMove} onEnd={onEnd} />)
    expect(directions[0]).toBe(false)
    drag.layout('box', box)
    drag.down('box', { x: 50, y: 10 })
    expect(onStart).toHaveBeenCalledWith(
      { x: 50, y: 10, width: 200, height: 20, isRtl: false },
      expect.anything()
    )
    drag.move('box', { x: 120, y: 5 })
    expect(onMove).toHaveBeenCalledWith(
      { x: 120, y: 5, width: 200, height: 20, isRtl: false },
      expect.anything()
    )
    drag.up('box')
    expect(onEnd).toHaveBeenCalledTimes(1)
    // Released, it follows nothing.
    drag.move('box', { x: 10, y: 5 })
    drag.up('box')
    expect(onMove).toHaveBeenCalledTimes(1)
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('ends when the platform takes the press, and no scroll takes it over', () => {
    const { onStart, onMove, onEnd } = handlers()
    renderThemed(<Dragged onStart={onStart} onMove={onMove} onEnd={onEnd} />)
    drag.layout('box', box)
    expect(drag.yields('box')).toBe(false)
    drag.down('box', { x: 50, y: 10 })
    drag.up('box', { how: 'cancel' })
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('follows nothing that `onStart` did not take', () => {
    const { onMove, onEnd } = handlers()
    renderThemed(<Dragged onStart={() => false} onMove={onMove} onEnd={onEnd} />)
    drag.layout('box', box)
    drag.down('box', { x: 50, y: 10 })
    drag.move('box', { x: 60, y: 10 })
    drag.up('box')
    expect(onMove).not.toHaveBeenCalled()
    expect(onEnd).not.toHaveBeenCalled()
  })

  it('takes no press while disabled', () => {
    const { onStart } = handlers()
    renderThemed(<Dragged isDisabled onStart={onStart} />)
    drag.layout('box', box)
    drag.down('box', { x: 50, y: 10 })
    expect(onStart).not.toHaveBeenCalled()
  })

  it('reads the direction: the web from `dir`, a phone from where its probe lays out', () => {
    const { onStart } = handlers()
    renderThemed(
      <Direction dir="rtl">
        <Dragged onStart={onStart} />
      </Direction>
    )
    drag.layout('box', box, { isRtl: true })
    expect(latest().isRtl()).toBe(true)
    drag.down('box', { x: 50, y: 10 })
    expect(onStart).toHaveBeenCalledWith(
      expect.objectContaining({ isRtl: true }),
      expect.anything()
    )
  })

  describe('on the web', () => {
    // A phone's finger has no buttons and one pointer: these are the web's pointer alone.
    const onWeb = (act: () => void) => platform.select({ web: act, native: () => {} })()

    it('takes the primary button alone, and no press another element handled', () => {
      const { onStart } = handlers()
      renderThemed(<Dragged onStart={onStart} />)
      drag.layout('box', box)
      onWeb(() => {
        drag.down('box', { x: 50, y: 10 }, { button: 2 })
        drag.down('inner', { x: 50, y: 10 })
      })
      expect(onStart).not.toHaveBeenCalled()
    })

    it('follows its own pointer alone, and ends on a move with the button up or a lost capture', () => {
      const { onMove, onEnd } = handlers()
      renderThemed(<Dragged onMove={onMove} onEnd={onEnd} />)
      drag.layout('box', box)
      onWeb(() => {
        drag.down('box', { x: 50, y: 10 })
        drag.move('box', { x: 60, y: 10 }, { pointerId: 2 })
        expect(onMove).not.toHaveBeenCalled()
        drag.move('box', { x: 60, y: 10 }, { isButtonUp: true })
        expect(onEnd).toHaveBeenCalledTimes(1)
        drag.down('box', { x: 50, y: 10 })
        drag.up('box', { how: 'lost' })
        expect(onEnd).toHaveBeenCalledTimes(2)
      })
    })

    it('follows a pointer that cannot be captured', () => {
      const { onMove, onEnd } = handlers()
      renderThemed(<Dragged onMove={onMove} onEnd={onEnd} />)
      drag.layout('box', box)
      onWeb(() => {
        drag.down('box', { x: 50, y: 10 }, { pointerId: 99 })
        drag.move('box', { x: 60, y: 10 }, { pointerId: 99 })
        drag.up('box', { pointerId: 99 })
        expect(onMove).toHaveBeenCalledTimes(1)
        expect(onEnd).toHaveBeenCalledTimes(1)
      })
    })
  })
})
