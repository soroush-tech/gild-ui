import { describe, expect, it } from 'vitest'
import { camelCased, iconData, type IconName } from './icons'

const names = Object.keys(iconData) as IconName[]

describe('the icons', () => {
  it.each(names)('%s has a view box and at least one shape', (name) => {
    const { svg, shapes } = iconData[name]
    expect(svg.viewBox).toMatch(/^0 -?\d+ \d+ \d+$/)
    expect(svg.xmlns).toBe('http://www.w3.org/2000/svg')
    expect(shapes.length).toBeGreaterThan(0)
  })

  it('keeps fill="none" on the shapes of a stroked icon that have an area', () => {
    // The `fill: currentColor` of Icon reaches every shape without a fill of its own: a stroked
    // icon's path, rect, circle or polyline would be drawn filled.
    const stroked = names.filter((name) => iconData[name].svg.stroke !== undefined)
    expect(stroked.length).toBeGreaterThan(0)
    for (const name of stroked) {
      for (const [tag, attributes] of iconData[name].shapes) {
        if (tag !== 'line') expect(attributes.fill, `${name} ${tag}`).toBe('none')
      }
    }
  })

  it('writes the attributes with the names of the DOM', () => {
    expect(iconData.close.svg).toEqual({
      viewBox: '0 0 24 24',
      fill: 'currentColor',
      xmlns: 'http://www.w3.org/2000/svg',
    })
    expect(iconData.external_link.svg).toMatchObject({ 'stroke-width': 2, stroke: 'currentColor' })
  })

  it('names the attributes as React does', () => {
    expect(camelCased(iconData.external_link.svg)).toMatchObject({
      strokeWidth: 2,
      strokeLinecap: 'round',
      viewBox: '0 0 24 24',
    })
  })
})
