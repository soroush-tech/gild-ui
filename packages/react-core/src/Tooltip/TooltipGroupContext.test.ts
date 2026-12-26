import { renderHook } from '@testing-library/react'
import { useContext } from 'react'
import { TooltipGroupContext } from './TooltipGroupContext'

describe('TooltipGroupContext', () => {
  it('holds no group outside one', () => {
    expect(renderHook(() => useContext(TooltipGroupContext)).result.current).toBeNull()
  })
})
