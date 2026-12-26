import { lengthInPoints } from './theme'

describe('hybrid/theme', () => {
  it.each([
    ['1.25rem', 20],
    ['24px', 24],
    [12, 12],
  ])('reads %s as %s points on a phone', (length, points) => {
    expect(lengthInPoints(length)).toBe(points)
  })
})
