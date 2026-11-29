import { describe, expect, it } from 'vitest'
import { baseTheme } from './baseTheme'
import { tokenModes } from './tokenModes'

describe('tokenModes', () => {
  it('names only keys of the base theme, each a real value', () => {
    for (const [path, mode] of Object.entries(tokenModes)) {
      expect(mode).toBe('raw')
      const value = path.split('.').reduce<unknown>((at, key) => (at as never)?.[key], baseTheme)
      expect(value, path).toBeDefined()
    }
  })
})
