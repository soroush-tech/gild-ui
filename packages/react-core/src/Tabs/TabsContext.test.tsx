import type { ReactNode } from 'react'
import { renderHook } from '@testing-library/react'
import { useContext } from 'react'
import { TabListContext, useTabList } from './TabListContext'
import { TabIndexContext, TabsContext, useTabsContext, type TabsContextValue } from './TabsContext'
import { useTabsValue } from './TabsValueContext'

describe('useTabsContext', () => {
  it('says a Tab must be inside Tabs outside them', () => {
    expect(() => renderHook(() => useTabsContext())).toThrow('A Tab must be inside Tabs.')
  })

  it('is the Tabs around it', () => {
    const tabs = { value: 'a' } as unknown as TabsContextValue
    const wrapper = ({ children }: { children?: ReactNode }) => (
      <TabsContext.Provider value={tabs}>{children}</TabsContext.Provider>
    )
    expect(renderHook(() => useTabsContext(), { wrapper }).result.current).toBe(tabs)
  })
})

describe('the other contexts of the tabs', () => {
  it('are none outside the tabs, and the first index', () => {
    expect(renderHook(() => useTabList()).result.current).toBeNull()
    expect(renderHook(() => useContext(TabListContext)).result.current).toBeNull()
    expect(renderHook(() => useTabsValue()).result.current).toBeNull()
    expect(renderHook(() => useContext(TabIndexContext)).result.current).toBe(0)
  })
})
