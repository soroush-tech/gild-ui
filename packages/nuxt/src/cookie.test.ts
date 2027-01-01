import * as engine from '@umber-style/server/cookie'
import { describe, expect, it } from 'vitest'
import { themeCookie } from './cookie'

describe('the theme cookies', () => {
  it("are the engine's plugin, re-exported as it is", () => {
    expect(themeCookie).toBe(engine.themeCookie)
    expect(themeCookie().name).toBe('theme-cookie')
  })
})
