import * as library from 'react-native-svg'
import { Circle, Line, Path, Polyline, Rect, Svg } from './svg'

describe('the drawing elements', () => {
  it('are the elements of the vector drawing library', () => {
    expect({ Circle, Line, Path, Polyline, Rect, Svg }).toEqual({
      Circle: library.Circle,
      Line: library.Line,
      Path: library.Path,
      Polyline: library.Polyline,
      Rect: library.Rect,
      Svg: library.Svg,
    })
  })
})
