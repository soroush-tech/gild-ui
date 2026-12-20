import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  resolveTableSortIconHidden,
  TABLE_SORT_ICON_REVEALED_OPACITY,
  tableSortIconOpacity,
  tableSortLabelIconShouldForwardProp,
  tableSortLabelIconStyles,
  tableSortLabelShouldForwardProp,
  tableSortLabelStyles,
  tableSortLabelSystemProps,
} from './TableSortLabel'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of TableSortLabel', () => {
  it('hides the inactive icon by its own prop, else its table, else hidden', () => {
    expect(resolveTableSortIconHidden()).toBe(true)
    expect(resolveTableSortIconHidden(undefined, false)).toBe(false)
    expect(resolveTableSortIconHidden(true, false)).toBe(true)
  })

  it('shows the active icon, hides or dims the others', () => {
    expect(tableSortIconOpacity({ isActive: true, shouldHideSortIcon: true })).toBe(1)
    expect(tableSortIconOpacity({ shouldHideSortIcon: true })).toBe(0)
    expect(tableSortIconOpacity({ shouldHideSortIcon: false })).toBe(0.5)
  })

  it('is a lean button with a focus ring, revealing a hidden icon', () => {
    const [base, focus, reveal] = tableSortLabelStyles
    expect(base).toMatchObject({ display: 'inline-flex', cursor: 'pointer', color: 'inherit' })
    expect(focus({ theme })).toEqual({
      '&:focus-visible': {
        outline: `2px solid ${darkTheme.palette.primary.main}`,
        outlineOffset: '2px',
      },
    })
    expect(reveal({ shouldHideSortIcon: true })).toEqual({
      '&:hover .sort-icon, &:focus-visible .sort-icon': {
        opacity: TABLE_SORT_ICON_REVEALED_OPACITY,
      },
    })
    expect(reveal({ isActive: true, shouldHideSortIcon: true })).toEqual({})
  })

  it('turns the icon for a descending sort, and fades it by its state', () => {
    const [transition, turn, fade] = tableSortLabelIconStyles
    expect(transition).toEqual({ transition: 'transform 200ms ease, opacity 200ms ease' })
    expect(turn({ isDescending: true })).toEqual({ transform: 'rotate(180deg)' })
    expect(turn({})).toEqual({ transform: 'none' })
    expect(fade({ isActive: true })).toEqual({ opacity: 1 })
  })

  it('keeps its states from the elements', () => {
    expect(tableSortLabelSystemProps).toHaveLength(1)
    expect(tableSortLabelShouldForwardProp('isActive')).toBe(false)
    expect(tableSortLabelShouldForwardProp('shouldHideSortIcon')).toBe(false)
    expect(tableSortLabelShouldForwardProp('type')).toBe(true)
    for (const prop of ['isDescending', 'isActive', 'shouldHideSortIcon']) {
      expect(tableSortLabelIconShouldForwardProp(prop)).toBe(false)
    }
    expect(tableSortLabelIconShouldForwardProp('m')).toBe(true)
  })
})
