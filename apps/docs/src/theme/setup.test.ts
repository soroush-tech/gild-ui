import { renderHook } from '@testing-library/react'
import { useTheme } from '@gild-ui/react/useTheme'
import { describe, expect, it } from 'vitest'
import { setup } from './setup'
import themes from './themes'

// What a component reads with no provider above it is the theme `setup` gave the engine.
const readTheme = () => renderHook(() => useTheme()).result.current

describe('setup', () => {
  it('gives the engine the dark theme: what a server component reads with no provider above it', () => {
    expect(readTheme()).toMatchObject({ name: themes.dark.name })
  })

  it('does nothing when it is called again, so every entry of the app may call it', () => {
    expect(() => setup()).not.toThrow()
    expect(readTheme()).toMatchObject({ name: themes.dark.name })
  })
})
