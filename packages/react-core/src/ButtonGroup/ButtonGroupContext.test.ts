import { renderHook } from '@testing-library/react'
import { useContext } from 'react'
import { ButtonGroupContext } from './ButtonGroupContext'

describe('ButtonGroupContext', () => {
  it('holds nothing outside a group', () => {
    expect(renderHook(() => useContext(ButtonGroupContext)).result.current).toEqual({})
  })
})
