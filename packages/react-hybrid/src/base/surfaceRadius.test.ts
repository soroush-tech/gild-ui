import { platform } from '#root/test/platform'
import { surfaceRadiusOf } from './surfaceRadius'

describe('surfaceRadiusOf', () => {
  it("reads a phone's last number of corners, past a percentage, and none on the web", () => {
    const style = [
      { borderRadius: 12 },
      { opacity: 0.5 },
      [{ borderRadius: 20 }],
      { borderRadius: '50%' },
      null,
    ]
    expect(surfaceRadiusOf(style)).toBe(platform.select({ web: undefined, native: 20 }))
    expect(surfaceRadiusOf({ borderRadius: 8 })).toBe(
      platform.select({ web: undefined, native: 8 })
    )
    expect(surfaceRadiusOf(undefined)).toBeUndefined()
  })
})
