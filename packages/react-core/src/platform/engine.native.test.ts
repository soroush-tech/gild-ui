import { getEngine, ThemeScript, useStyleValue, useTheme } from './engine.native'

describe('the engine of the shared sources', () => {
  it('is the binding for phones', () => {
    expect(typeof useTheme).toBe('function')
  })

  it.each([
    ['getEngine', getEngine],
    ['useStyleValue', useStyleValue],
    ['ThemeScript', ThemeScript],
  ])('has no %s, which only the web has: it says so', (name, webOnly) => {
    expect(webOnly).toThrow(`${name} is not available on React Native`)
  })
})
