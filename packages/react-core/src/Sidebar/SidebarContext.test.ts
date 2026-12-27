import { renderHook } from '@testing-library/react'
import { useContext } from 'react'
import { sidebarContextDefault } from '@gild-ui/shared/styles/Sidebar'
import { SidebarContext } from './SidebarContext'

describe('SidebarContext', () => {
  it('is the default of a sidebar outside one', () => {
    expect(renderHook(() => useContext(SidebarContext)).result.current).toBe(sidebarContextDefault)
  })
})
