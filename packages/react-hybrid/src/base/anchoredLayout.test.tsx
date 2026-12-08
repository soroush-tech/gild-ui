import { act, render } from '@testing-library/react'
import type { ComponentType } from 'react'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { styled } from '../style/styled'
import {
  AnchorLayer,
  BaseView,
  useAnchoredLayout,
  type AnchoredLayout,
  type AnchoredLayoutContext,
  type AnchoredLayoutOptions,
  type AnchoredLayoutPlacement,
} from '.'

type Placement = AnchoredLayoutPlacement & { context?: AnchoredLayoutContext }

// The surface styles its placement on a phone, as a component does; the web's is written on it.
const Surface = styled(BaseView)<{ placement: Placement | null }>(({ placement }) => ({
  native: placement?.top == null ? {} : { top: placement.top, left: placement.left! },
})) as unknown as ComponentType<Record<string, unknown>>

/** Below the anchor (or at the point), at its start. */
const below = (context: AnchoredLayoutContext): Placement => ({
  top: context.anchorRect?.bottom ?? context.point!.top,
  left: context.anchorRect?.left ?? context.point!.left,
  context,
})

// What the hook gave on each render, the last at the end.
const seen: AnchoredLayout<Placement>[] = []
const latest = () => seen.at(-1)
function Placed({
  hasSurface = true,
  ...options
}: Partial<AnchoredLayoutOptions<Placement>> & { hasSurface?: boolean }) {
  const layout = useAnchoredLayout<Placement>({ isOpen: true, compute: below, ...options })
  seen.push(layout)
  const { placement, surfaceRef, surfaceProps, layerProps } = layout
  return (
    <AnchorLayer {...layerProps}>
      {hasSurface && (
        <Surface data-testid="surface" ref={surfaceRef} placement={placement} {...surfaceProps} />
      )}
    </AnchorLayer>
  )
}

const surface = { width: 100, height: 50 }
const window = { top: 0, left: 0, width: 400, height: 800 }
const anchorRect = { top: 10, left: 20, width: 30, height: 40 }

afterEach(() => {
  overlay.setRtl(false)
  platform.resizeWindow()
})

describe('useAnchoredLayout', () => {
  it('places the surface against the anchor, in the layer, once laid out', () => {
    const anchor = overlay.anchorAt(anchorRect)
    render(<Placed anchor={anchor} />)
    overlay.layOut('surface', { surface, layer: window })
    expect(overlay.placedAt('surface')).toEqual({ top: 50, left: 20 })
    expect(latest()!.placement!.context).toEqual({
      anchorRect: { ...anchorRect, right: 50, bottom: 50 },
      point: null,
      surfaceSize: surface,
      viewport: { width: 400, height: 800 },
      isRtl: false,
    })
  })

  it('takes an anchor from a function, and a point of the window in the layer', () => {
    const anchor = overlay.anchorAt(anchorRect)
    const { rerender } = render(<Placed anchor={() => anchor} />)
    overlay.layOut('surface', { surface, layer: window })
    expect(overlay.placedAt('surface')).toEqual({ top: 50, left: 20 })
    rerender(<Placed point={{ top: 100, left: 60 }} />)
    // A phone's layer can sit anywhere in the window: the point is turned into its coordinates.
    overlay.layOut('surface', {
      surface,
      layer: platform.select({ web: window, native: { ...window, top: 30, left: 10 } }),
    })
    expect(latest()!.placement!.context!.anchorRect).toBeNull()
    expect(overlay.placedAt('surface')).toEqual(
      platform.select({ web: { top: 100, left: 60 }, native: { top: 70, left: 50 } })
    )
  })

  it("reads right to left: the anchor's page on the web, the app on a phone", () => {
    overlay.setRtl(true)
    render(<Placed anchor={overlay.anchorAt(anchorRect)} />)
    overlay.layOut('surface', { surface, layer: window })
    expect(latest()!.placement!.context!.isRtl).toBe(true)
  })

  it('is not placed while it has nothing to be placed by, and writes only what it is given', () => {
    const { rerender } = render(<Placed compute={() => null} />)
    overlay.layOut('surface', { surface, layer: window })
    expect(latest()!.placement).toBeNull()
    expect(overlay.placedAt('surface')).toEqual({})
    rerender(<Placed compute={() => ({ top: null, left: null, transformOrigin: '1px 2px' })} />)
    overlay.layOut('surface', { surface, layer: window })
    expect(latest()!.placement).toEqual({ top: null, left: null, transformOrigin: '1px 2px' })
    expect(overlay.placedAt('surface')).toEqual(
      platform.select({ web: { transformOrigin: '1px 2px' }, native: {} })
    )
  })

  it('is placed afresh after it closes, and again on `update`', () => {
    const anchor = overlay.anchorAt(anchorRect)
    const { rerender } = render(<Placed anchor={anchor} />)
    overlay.layOut('surface', { surface, layer: window })
    rerender(<Placed anchor={anchor} isOpen={false} />)
    expect(latest()!.placement).toBeNull()
    rerender(<Placed anchor={anchor} isOpen />)
    overlay.placeHost('surface', { ...anchorRect, width: 100, height: 50 })
    const moved = overlay.anchorAt({ ...anchorRect, top: 100 })
    rerender(<Placed anchor={moved} />)
    latest()!.update()
    expect(latest()!.placement).toMatchObject({ top: 140, left: 20 })
  })

  it('moves the surface back by what a containing block shifts it, on the web', () => {
    const anchor = overlay.anchorAt(anchorRect)
    render(<Placed anchor={anchor} />)
    // Where it landed: 5 below and 3 right of where it was put, measured as its own box.
    overlay.placeHost('surface', { top: 55, left: 23, width: 100, height: 50 })
    overlay.layOut('surface', { surface, layer: window })
    expect(overlay.placedAt('surface')).toEqual(
      platform.select({ web: { top: 45, left: 17 }, native: { top: 50, left: 20 } })
    )
    // Landed where it was put, along one axis or both: it stays.
    overlay.placeHost('surface', { top: 50, left: 23, width: 100, height: 50 })
    latest()!.update()
    expect(overlay.placedAt('surface')).toEqual(
      platform.select({ web: { top: 50, left: 17 }, native: { top: 50, left: 20 } })
    )
    overlay.placeHost('surface', { top: 50, left: 20, width: 100, height: 50 })
    latest()!.update()
    expect(overlay.placedAt('surface')).toEqual({ top: 50, left: 20 })
  })

  it('places nothing once the surface is gone, and stops listening once closed', () => {
    const anchor = overlay.anchorAt(anchorRect)
    const { rerender, unmount } = render(<Placed anchor={anchor} />)
    overlay.layOut('surface', { surface, layer: window })
    rerender(<Placed anchor={anchor} hasSurface={false} />)
    expect(() => latest()!.update()).not.toThrow()
    unmount()
    platform.resizeWindow({ width: 300, height: 600 })
  })

  it('re-places on a scroll of the page, on the web', () => {
    const anchor = overlay.anchorAt(anchorRect)
    render(<Placed anchor={anchor} />)
    overlay.layOut('surface', { surface, layer: window })
    platform.select({
      web: () => {
        ;(anchor as HTMLElement).dataset.testid = 'anchor'
        overlay.placeHost('anchor', { ...anchorRect, top: 100 })
        act(() => {
          document.dispatchEvent(new Event('scroll'))
        })
      },
      native: () => {},
    })()
    expect(latest()!.placement!.top).toBe(platform.select({ web: 140, native: 50 }))
  })
})
