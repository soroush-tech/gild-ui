import type { ReactNode } from 'react'
import { act, renderHook } from '@testing-library/react'
import { useTabsValue } from '../TabsValueContext'
import { TabContext } from './TabContext'

const wrapperOf =
  (props: Omit<Parameters<typeof TabContext>[0], 'children'>) =>
  ({ children }: { children?: ReactNode }) => <TabContext {...props}>{children}</TabContext>

describe('TabContext', () => {
  it('holds no tab by default, and the one selected, telling onChange', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useTabsValue(), { wrapper: wrapperOf({ onChange }) })
    expect(result.current?.value).toBeNull()
    expect(result.current?.baseId).toEqual(expect.any(String))
    act(() => result.current?.select('b'))
    expect(result.current?.value).toBe('b')
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('starts at its default, and follows its value when it has one', () => {
    expect(
      renderHook(() => useTabsValue(), { wrapper: wrapperOf({ defaultValue: 'a' }) }).result.current
        ?.value
    ).toBe('a')
    const { result } = renderHook(() => useTabsValue(), { wrapper: wrapperOf({ value: 'c' }) })
    act(() => result.current?.select('d'))
    expect(result.current?.value).toBe('c')
  })
})
