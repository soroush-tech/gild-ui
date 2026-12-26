import type { ReactNode } from 'react'
import { renderHook } from '@testing-library/react'
import { useContext } from 'react'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { ThemeProvider } from '#root/test/ThemeProvider'
import { MenuActivationContext } from './MenuActivationContext'
import { MenuContext, useMenuContext, type MenuContextValue } from './MenuContext'
import { MenuListContext, useMenuListContext } from './MenuListContext'

describe('useMenuContext', () => {
  it('is a menu at the start, a step of space away, outside a Menu', () => {
    const { result } = renderHook(() => useMenuContext(), { wrapper: ThemeProvider })
    expect(result.current).toEqual({
      align: 'start',
      margin: Number.parseFloat(String(darkTheme.space[2])),
      elevation: 8,
      layer: 'modal',
    })
  })

  it('is the menu around it', () => {
    const menu = { align: 'end', margin: 2, elevation: 4, layer: 'popover' } as MenuContextValue
    const wrapper = ({ children }: { children?: ReactNode }) => (
      <ThemeProvider>
        <MenuContext.Provider value={menu}>{children}</MenuContext.Provider>
      </ThemeProvider>
    )
    expect(renderHook(() => useMenuContext(), { wrapper }).result.current).toBe(menu)
  })
})

describe('the list and the activation of a menu', () => {
  it('are none outside a menu', () => {
    expect(renderHook(() => useMenuListContext()).result.current).toBeNull()
    expect(renderHook(() => useContext(MenuListContext)).result.current).toBeNull()
    expect(renderHook(() => useContext(MenuActivationContext)).result.current).toBeNull()
  })
})
