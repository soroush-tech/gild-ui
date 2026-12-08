import { render } from '@testing-library/react'
import { drawn, forgetDrawings } from '../testing/svg'
import { Glyph } from './Glyph'

vi.mock('../platform/svg', () => import('../testing/svg'))

describe('Glyph', () => {
  afterEach(forgetDrawings)

  it('draws an icon at its size, filled with its color', () => {
    render(<Glyph name="close" size={14} color="#123456" />)
    expect(drawn('Svg')[0]).toMatchObject({
      width: 14,
      height: 14,
      color: '#123456',
      fill: '#123456',
    })
  })

  it('leaves a stroked icon unfilled, its strokes in its color', () => {
    render(<Glyph name="external_link" size={16} color="#123456" />)
    expect(drawn('Svg')[0]).toMatchObject({ color: '#123456', fill: 'none' })
  })
})
