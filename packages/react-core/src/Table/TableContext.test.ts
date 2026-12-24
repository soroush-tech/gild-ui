import { renderHook } from '@testing-library/react'
import { useContext } from 'react'
import { TableContext } from './TableContext'
import { TableSectionContext } from './TableSectionContext'

describe('the contexts of a table', () => {
  it('hold nothing outside a table, and no section outside one', () => {
    expect(renderHook(() => useContext(TableContext)).result.current).toEqual({})
    expect(renderHook(() => useContext(TableSectionContext)).result.current).toBeUndefined()
  })
})
