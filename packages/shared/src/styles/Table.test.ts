import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  tableAlignStyles,
  tableBorderColor,
  tableBorderStyles,
  tableCollapseStyles,
  tableContainerStyles,
  tableSectionShouldForwardProp,
  tableSectionSystemProps,
  tableShouldForwardProp,
  tableStyles,
  tableSystemProps,
} from './Table'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of Table', () => {
  it('collapses its borders, or keeps them apart under a radius', () => {
    expect(tableCollapseStyles({})).toEqual({ borderCollapse: 'collapse' })
    expect(tableCollapseStyles({ borderRadius: 'md' })).toEqual({
      borderCollapse: 'separate',
      borderSpacing: 0,
      overflow: 'hidden',
    })
  })

  it('frames itself and gives its border color to every border inside', () => {
    expect(tableBorderColor({ theme })).toBe(darkTheme.border.light)
    expect(tableBorderStyles({ theme, borderColor: 'dark' })).toEqual({
      border: `${darkTheme.borderWidths.thin} solid ${darkTheme.border.dark}`,
      '& :where(thead, tbody, tfoot, tr, td, th)': { borderColor: darkTheme.border.dark },
    })
  })

  it('aligns the text of its cells when asked', () => {
    expect(tableAlignStyles({})).toEqual({})
    expect(tableAlignStyles({ tableAlign: 'center' })).toEqual({ textAlign: 'center' })
  })

  it('fills its width first, and lists its style props', () => {
    expect(tableStyles[0]).toEqual({ width: '100%' })
    expect(tableStyles).toHaveLength(4)
    expect(tableSystemProps).toHaveLength(4)
    expect(tableSystemProps[3]({ theme, bg: 'paper' })).toEqual({
      backgroundColor: darkTheme.background.paper,
    })
  })

  it('keeps its own props and the style props from the element', () => {
    expect(tableShouldForwardProp('tableAlign')).toBe(false)
    expect(tableShouldForwardProp('m')).toBe(false)
    expect(tableShouldForwardProp('id')).toBe(true)
  })
})

describe('the styles of a section and of the container', () => {
  it('resolves the colors of a section against the theme', () => {
    expect(tableSectionSystemProps[2]({ theme, color: 'secondary', bg: 'paper' })).toEqual({
      color: darkTheme.text.secondary,
      backgroundColor: darkTheme.background.paper,
    })
    expect(tableSectionShouldForwardProp('p')).toBe(false)
    expect(tableSectionShouldForwardProp('id')).toBe(true)
  })

  it('scrolls the container across', () => {
    expect(tableContainerStyles).toEqual({ overflowX: 'auto' })
  })
})
