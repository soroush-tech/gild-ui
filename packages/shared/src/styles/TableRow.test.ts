import { describe, expect, it } from 'vitest'
import { createTheme, darkTheme } from '@gild-ui/core/theme'
import type { StyleTheme } from '../theme/themes'
import {
  tableRowHoverFill,
  tableRowHoverStyles,
  tableRowPalette,
  tableRowSelectedFill,
  tableRowSelectedStyles,
  tableRowShouldForwardProp,
  tableRowStyles,
  tableRowSystemProps,
} from './TableRow'

const theme = darkTheme as unknown as StyleTheme
const { primary, secondary } = darkTheme.palette

describe('the styles of TableRow', () => {
  it('takes its own color, else the theme default, else primary', () => {
    expect(tableRowPalette({ theme })).toBe(darkTheme.palette.primary)
    expect(tableRowPalette({ theme, color: 'secondary' })).toBe(secondary)
    const themed = createTheme(darkTheme, { defaults: { color: 'secondary' } })
    expect(tableRowPalette({ theme: themed as unknown as StyleTheme })).toEqual(
      themed.palette.secondary
    )
  })

  it('fills a selected row with the dark shade', () => {
    expect(tableRowSelectedFill({ theme })).toEqual({
      backgroundColor: primary.dark,
      color: primary.contrastText,
    })
    expect(tableRowSelectedStyles({ theme })).toEqual({})
    expect(tableRowSelectedStyles({ theme, isSelected: true })).toEqual(
      tableRowSelectedFill({ theme })
    )
  })

  it('shades a hoverable row with the light shade', () => {
    expect(tableRowHoverFill({ theme })).toEqual({
      backgroundColor: primary.light,
      color: primary.contrastText,
    })
    expect(tableRowHoverStyles({ theme })).toEqual({})
    expect(tableRowHoverStyles({ theme, isHoverable: true })).toEqual({
      '&:hover': tableRowHoverFill({ theme }),
    })
  })

  it('lists its styles and style props, and keeps its states from the element', () => {
    expect(tableRowStyles).toEqual([tableRowSelectedStyles, tableRowHoverStyles])
    expect(tableRowSystemProps).toHaveLength(3)
    expect(tableRowShouldForwardProp('isHoverable')).toBe(false)
    expect(tableRowShouldForwardProp('isSelected')).toBe(false)
    expect(tableRowShouldForwardProp('id')).toBe(true)
  })
})
