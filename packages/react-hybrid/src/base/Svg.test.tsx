import { drawing } from '../../test/drawing'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { BaseCircle, BaseLine, BasePath, BasePolyline, BaseRect, BaseSvg } from './Svg'

const Drawing = styled(BaseSvg, { label: 'Drawing' })({ opacity: 0.5 })

describe('the drawing base elements', () => {
  it('draw an svg and its shapes: the elements on the web, the drawing library on a phone', () => {
    renderThemed(
      <BaseSvg data-testid="drawing" viewBox="0 0 24 24" fill="none" aria-hidden>
        <BasePath d="M0 0h24" />
        <BaseCircle cx={12} cy={12} r={4} />
        <BaseRect x={1} y={2} width={3} height={4} />
        <BaseLine x1={0} y1={0} x2={24} y2={24} />
        <BasePolyline points="1 2 3 4" />
      </BaseSvg>
    )
    expect(platform.hostName('drawing')).toBe(platform.select({ web: 'svg', native: 'View' }))
    expect(drawing('drawing')).toEqual([
      {
        name: 'svg',
        props: {
          viewBox: '0 0 24 24',
          fill: 'none',
          ...platform.select<Record<string, unknown>>({
            web: { 'aria-hidden': 'true' },
            native: { width: '100%', height: '100%' },
          }),
        },
      },
      { name: 'path', props: { d: 'M0 0h24' } },
      { name: 'circle', props: { cx: 12, cy: 12, r: 4 } },
      { name: 'rect', props: { x: 1, y: 2, width: 3, height: 4 } },
      { name: 'line', props: { x1: 0, y1: 0, x2: 24, y2: 24 } },
      { name: 'polyline', props: { points: '1 2 3 4' } },
    ])
    // A screen reader reads the view on a phone, not the drawing.
    expect(platform.hostProps('drawing')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
  })

  it('give a phone the colour `currentColor` stands for, which the web takes from CSS', () => {
    renderThemed(<BaseSvg data-testid="drawing" currentColor="#123456" width={10} />)
    expect(drawing('drawing')[0].props).toEqual(
      platform.select<Record<string, unknown>>({
        web: { width: 10 },
        native: { color: '#123456', width: 10, height: '100%' },
      })
    )
  })

  it('leave the web its class and its `data-*`, which the drawing library does not take', () => {
    renderThemed(
      <Drawing
        data-testid="drawing"
        className="art"
        data-kind="logo"
        xmlns="http://www.w3.org/2000/svg"
      >
        <BaseCircle className="dot" data-kind="dot" r={1} />
      </Drawing>
    )
    expect(platform.painted('drawing')).toMatchObject({ opacity: 0.5 })
    const [svg, circle] = drawing('drawing')
    expect(svg.props).toEqual(
      platform.select<Record<string, unknown>>({
        web: { 'data-kind': 'logo', xmlns: 'http://www.w3.org/2000/svg' },
        native: { width: '100%', height: '100%' },
      })
    )
    expect(circle.props).toEqual(
      platform.select<Record<string, unknown>>({
        web: { 'data-kind': 'dot', r: 1 },
        native: { r: 1 },
      })
    )
  })
})
