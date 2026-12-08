import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  computeAnchoredPosition,
  placeAnchoredSurface,
  placementRect,
  type PlacementOrigins,
} from './anchoredPlacement'

const above: PlacementOrigins = {
  anchorOrigin: { vertical: 'top', horizontal: 'center' },
  transformOrigin: { vertical: 'bottom', horizontal: 'center' },
}
const under: PlacementOrigins = {
  anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
  transformOrigin: { vertical: 'top', horizontal: 'left' },
}
const right: PlacementOrigins = {
  anchorOrigin: { vertical: 'center', horizontal: 'right' },
  transformOrigin: { vertical: 'center', horizontal: 'left' },
}
const corner: PlacementOrigins = {
  anchorOrigin: { vertical: 'top', horizontal: 'left' },
  transformOrigin: { vertical: 'top', horizontal: 'left' },
}

// A child 100 x 20 at (200, 300) of a 1000 x 800 window; a surface 60 x 20.
const context = {
  anchorRect: placementRect(300, 200, 100, 20),
  surfaceSize: { width: 60, height: 20 },
  viewport: { width: 1000, height: 800 },
  isRtl: false,
}

describe('computeAnchoredPosition', () => {
  it('keeps the gap along the axis the surface sits beside the anchor on', () => {
    expect(computeAnchoredPosition({ context, origins: above, margin: 8, gap: 8 })).toEqual({
      top: 272,
      left: 220,
    })
    expect(computeAnchoredPosition({ context, origins: right, margin: 8, gap: 8 })).toEqual({
      top: 300,
      left: 308,
    })
  })

  it('keeps it on both axes when the surface sits on neither side, and none by default', () => {
    expect(computeAnchoredPosition({ context, origins: corner, margin: 8, gap: 8 })).toEqual({
      top: 292,
      left: 192,
    })
    expect(computeAnchoredPosition({ context, origins: under, margin: 8 })).toEqual({
      top: 320,
      left: 200,
    })
  })

  it('meets a point itself, when the anchor only says the direction', () => {
    expect(
      computeAnchoredPosition({
        context,
        origins: under,
        margin: 8,
        gap: 8,
        point: { top: 50, left: 60 },
      })
    ).toEqual({ top: 50, left: 60 })
  })
})

describe('placeAnchoredSurface', () => {
  afterEach(() => {
    document.body.replaceChildren()
  })

  const surfaceOf = (width = 0, landed?: () => DOMRect) => {
    const surface = document.createElement('div')
    Object.defineProperty(surface, 'offsetWidth', { value: width })
    Object.defineProperty(surface, 'offsetHeight', { value: 20 })
    if (landed) surface.getBoundingClientRect = landed
    document.body.append(surface)
    return surface
  }
  const anchorAt = (left: number, top: number) => {
    const anchor = document.createElement('button')
    anchor.getBoundingClientRect = () => new DOMRect(left, top, 100, 20)
    document.body.append(anchor)
    return anchor
  }

  it('does nothing without a surface, and hides one with nothing to go by', () => {
    const getOrigins = vi.fn(() => under)
    expect(placeAnchoredSurface({ anchor: null, surface: null, getOrigins, margin: 8 })).toBeNull()
    const surface = surfaceOf()
    expect(placeAnchoredSurface({ anchor: null, surface, getOrigins, margin: 8 })).toBeNull()
    expect(surface.style.visibility).toBe('hidden')
    expect(getOrigins).not.toHaveBeenCalled()
  })

  it('places it against its anchor, and shows it', () => {
    const surface = surfaceOf()
    const placed = placeAnchoredSurface({
      anchor: anchorAt(200, 300),
      surface,
      getOrigins: () => under,
      margin: 8,
    })
    expect(placed).toMatchObject({ top: 320, left: 200, isRtl: false })
    expect(placed?.anchorRect).toEqual(placementRect(300, 200, 100, 20))
    expect(surface.style).toMatchObject({ top: '320px', left: '200px', visibility: 'visible' })
  })

  it('places it at a point, beside an anchor or as one of no size', () => {
    const surface = surfaceOf()
    placeAnchoredSurface({
      anchor: anchorAt(200, 300),
      point: { top: 40, left: 50 },
      surface,
      getOrigins: () => under,
      margin: 8,
      gap: 8,
    })
    expect(surface.style).toMatchObject({ top: '40px', left: '50px' })
    const placed = placeAnchoredSurface({
      anchor: null,
      point: { top: 40, left: 50 },
      surface,
      getOrigins: () => under,
      margin: 8,
      gap: 8,
    })
    // The gap is kept from the point, as from an element.
    expect(placed).toMatchObject({ top: 48, left: 50 })
  })

  it('moves back by what a containing block of its own shifted it', () => {
    const surface = surfaceOf(60, () => new DOMRect(230, 340, 60, 20))
    placeAnchoredSurface({
      anchor: anchorAt(200, 300),
      surface,
      getOrigins: () => under,
      margin: 8,
    })
    // Landed 20 down and 30 right of where it was put: put back by as much.
    expect(surface.style).toMatchObject({ top: '300px', left: '170px' })
  })

  it('stays where it was put when its box is not its own, or did not move', () => {
    const scaled = surfaceOf(60, () => new DOMRect(230, 340, 120, 40))
    placeAnchoredSurface({
      anchor: anchorAt(200, 300),
      surface: scaled,
      getOrigins: () => under,
      margin: 8,
    })
    expect(scaled.style).toMatchObject({ top: '320px', left: '200px' })
    const still = surfaceOf(60, () => new DOMRect(200, 320, 60, 20))
    placeAnchoredSurface({
      anchor: anchorAt(200, 300),
      surface: still,
      getOrigins: () => under,
      margin: 8,
    })
    expect(still.style).toMatchObject({ top: '320px', left: '200px' })
  })
})
