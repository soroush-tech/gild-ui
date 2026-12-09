import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  resolveTableCell,
  tableCellAlignStyles,
  tableCellDividerStyles,
  tableCellEllipsisStyles,
  tableCellShouldForwardProp,
  tableCellSizeStyles,
  tableCellStickyBackground,
  tableCellStickyStyles,
  tableCellStyles,
  tableCellSystemProps,
} from './TableCell'

const theme = darkTheme as unknown as StyleTheme

describe('what a cell resolves', () => {
  it('is a body cell outside any section', () => {
    expect(resolveTableCell({})).toEqual({
      variant: 'body',
      isHead: false,
      isSticky: false,
      scope: undefined,
      ariaSort: undefined,
    })
  })

  it('heads its column in a head, sticking with a sticky header', () => {
    expect(resolveTableCell({ section: 'head', hasStickyHeader: true })).toMatchObject({
      variant: 'head',
      isHead: true,
      isSticky: true,
      scope: 'col',
    })
    expect(resolveTableCell({ section: 'head', scope: 'row' }).scope).toBe('row')
  })

  it('takes its own variant over its section, and nothing but a header sticks', () => {
    expect(
      resolveTableCell({ variant: 'footer', section: 'head', hasStickyHeader: true })
    ).toMatchObject({ variant: 'footer', isHead: false, isSticky: false })
  })

  it('says the sort of its column', () => {
    expect(resolveTableCell({ sortDirection: 'asc' }).ariaSort).toBe('ascending')
    expect(resolveTableCell({ sortDirection: 'desc' }).ariaSort).toBe('descending')
  })
})

describe('the styles of TableCell', () => {
  it('pads by its density, or not at all', () => {
    const md = darkTheme.sizes.md
    expect(tableCellSizeStyles({ theme })).toEqual({
      paddingTop: darkTheme.space[md.paddingTop],
      paddingBottom: darkTheme.space[md.paddingBottom],
      paddingLeft: darkTheme.space[md.paddingLeft],
      paddingRight: darkTheme.space[md.paddingRight],
      fontSize: darkTheme.fontSizes[md.fontSize],
    })
    expect(tableCellSizeStyles({ theme, size: 'sm', cellPadding: 'none' })).toEqual({
      padding: 0,
      fontSize: darkTheme.fontSizes[darkTheme.sizes.sm.fontSize],
    })
  })

  it('inherits its alignment unless given one', () => {
    expect(tableCellAlignStyles({})).toEqual({ textAlign: 'inherit' })
    expect(tableCellAlignStyles({ cellAlign: 'right' })).toEqual({ textAlign: 'right' })
  })

  it('truncates when asked', () => {
    expect(tableCellEllipsisStyles({})).toEqual({})
    expect(tableCellEllipsisStyles({ hasEllipsis: true })).toEqual({
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    })
  })

  it('divides the rows, and sticks on an opaque background', () => {
    expect(tableCellDividerStyles({ theme })).toEqual({
      borderBottomWidth: darkTheme.borderWidths.thin,
      borderBottomStyle: 'solid',
    })
    expect(tableCellStickyBackground(theme)).toBe(darkTheme.background.paper)
    expect(tableCellStickyStyles({ theme })).toEqual({})
    expect(tableCellStickyStyles({ theme, isSticky: true })).toEqual({
      position: 'sticky',
      top: 0,
      backgroundColor: darkTheme.background.paper,
    })
  })

  it('lists its styles, its style props, and keeps its own props from the element', () => {
    expect(tableCellStyles).toHaveLength(5)
    expect(tableCellSystemProps).toHaveLength(4)
    for (const prop of ['cellAlign', 'cellPadding', 'hasEllipsis', 'isSticky', 'variant', 'm']) {
      expect(tableCellShouldForwardProp(prop)).toBe(false)
    }
    expect(tableCellShouldForwardProp('colSpan')).toBe(true)
  })
})
