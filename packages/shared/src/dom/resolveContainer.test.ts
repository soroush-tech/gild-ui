import { describe, expect, it } from 'vitest'
import { resolveContainer } from './resolveContainer'

describe('resolveContainer', () => {
  it('is the element given, or the one a function gives', () => {
    const element = document.createElement('section')
    expect(resolveContainer(element)).toBe(element)
    expect(resolveContainer(() => element)).toBe(element)
  })

  it('is null for nothing, which is the document body', () => {
    expect(resolveContainer(undefined)).toBeNull()
    expect(resolveContainer(null)).toBeNull()
    expect(resolveContainer(() => null)).toBeNull()
  })
})
