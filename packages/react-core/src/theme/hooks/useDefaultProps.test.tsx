import { renderHook } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import type { ReactNode } from 'react'
import { ThemeProvider } from '#root/test/ThemeProvider'
import { useDefaultProps } from './useDefaultProps'
import { themeWith } from '#root/test/themeWith'

describe('useDefaultProps', () => {
  it('returns an empty object when the theme has no components config', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider>{children}</ThemeProvider>
    )
    const { result } = renderHook(() => useDefaultProps('Widget'), { wrapper })
    expect(result.current).toEqual({})
  })

  it('returns an empty object when the component entry has no defaultProps', () => {
    const theme = themeWith({ Widget: { styleOverrides: {} } })
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    )
    const { result } = renderHook(() => useDefaultProps('Widget'), { wrapper })
    expect(result.current).toEqual({})
  })

  it('returns the theme-contributed default props', () => {
    const theme = themeWith({ Widget: { defaultProps: { size: 'sm', shape: 'rounded' } } })
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    )
    const { result } = renderHook(() => useDefaultProps('Widget'), { wrapper })
    expect(result.current).toEqual({ size: 'sm', shape: 'rounded' })
  })
})
