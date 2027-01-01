import * as engine from '@umber-style/next/cookie'
import { describe, expect, it } from 'vitest'
import { readThemeChoices, themeCookie } from './cookie'

describe('the theme cookies', () => {
  it("are the engine's, re-exported as they are", () => {
    expect(readThemeChoices).toBe(engine.readThemeChoices)
    expect(themeCookie).toBe(engine.themeCookie)
    expect(themeCookie().name).toBe('theme-cookie')
  })

  it('read the cookies in a server component alone', () => {
    // The tests load the build that everything but a server component gets.
    expect(() => readThemeChoices()).toThrow('call it in a server component')
  })
})
