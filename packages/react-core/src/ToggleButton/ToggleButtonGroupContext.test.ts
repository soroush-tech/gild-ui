import { renderHook } from '@testing-library/react'
import { useContext } from 'react'
import { ToggleButtonGroupContext } from './ToggleButtonGroupContext'

describe('ToggleButtonGroupContext', () => {
  it('holds nothing outside a group', () => {
    expect(renderHook(() => useContext(ToggleButtonGroupContext)).result.current).toEqual({})
  })
})
