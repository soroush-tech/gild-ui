import type { ReactNode } from 'react'
import { renderHook } from '@testing-library/react'
import { FabMenuContext, useFabMenu, type FabMenuContextValue } from './FabMenuContext'

describe('useFabMenu', () => {
  it('says the part must be inside a FabMenu outside one', () => {
    expect(() => renderHook(() => useFabMenu('FabMenuItem'))).toThrow(
      'A FabMenuItem must be inside a FabMenu.'
    )
  })

  it('is the menu around the part', () => {
    const menu = { isOpen: true } as unknown as FabMenuContextValue
    const wrapper = ({ children }: { children?: ReactNode }) => (
      <FabMenuContext.Provider value={menu}>{children}</FabMenuContext.Provider>
    )
    expect(renderHook(() => useFabMenu('FabMenuItem'), { wrapper }).result.current).toBe(menu)
  })
})
