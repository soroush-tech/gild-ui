import { asIs, defineTheme, fallback, setNonceSource, val, variable } from '@umber-style/react'
import { dir, keep, rtl } from '@umber-style/rtl'
import { describe, expect, it } from 'vitest'
import * as engine from './index'
import { configure } from './configure'
import { createCache } from './createCache'
import styleCache from './styleCache'

describe('engine', () => {
  it('re-exports setNonceSource, and its own createCache, so an app needs no engine package of its own', () => {
    expect(engine.setNonceSource).toBe(setNonceSource)
    expect(engine.createCache).toBe(createCache)
  })

  it('re-exports the marks of a theme and defineTheme, which write its $modes', () => {
    expect([engine.asIs, engine.val, engine.fallback, engine.variable, engine.defineTheme]).toEqual(
      [asIs, val, fallback, variable, defineTheme]
    )
  })

  it('re-exports the plugin that mirrors the app and the value of each direction', () => {
    expect([engine.rtl, engine.dir]).toEqual([rtl, dir])
    expect(engine.keep).toBe(keep)
  })

  it('has configure, and the default cache it uses', () => {
    expect(engine.configure).toBe(configure)
    expect(engine.styleCache).toBe(styleCache)
    expect(engine.getStyleCache()).toBe(styleCache)
  })
})
