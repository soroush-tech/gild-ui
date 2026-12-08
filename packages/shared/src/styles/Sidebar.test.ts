import { describe, expect, it } from 'vitest'
import {
  sidebarContextDefault,
  sidebarPanelStyles,
  sidebarRailShouldForwardProp,
  sidebarRailStyles,
  sidebarRootStyles,
} from './Sidebar'

describe('the styles of Sidebar', () => {
  it('gives an item outside a rail a closed, left, inline rail with no panel', () => {
    expect(sidebarContextDefault).toEqual({
      isOpen: false,
      anchor: 'left',
      variant: 'text',
      layout: 'inline',
      hasPanel: false,
    })
  })

  it('lets the root be as high as its content needs, no higher', () => {
    expect(sidebarRootStyles).toEqual({ minHeight: 0 })
  })

  it("keeps the rail's own props and the style props off the element", () => {
    for (const prop of ['layout', 'isOpen', 'railLayout', 'expandedWidth', 'gap', 'flexShrink']) {
      expect(sidebarRailShouldForwardProp(prop)).toBe(false)
    }
    expect(sidebarRailShouldForwardProp('aria-label')).toBe(true)
  })

  it('animates an inline rail between its two widths, and clips it', () => {
    const widths = { expandedWidth: '14rem', collapsedWidth: '3.5rem', stackedWidth: '5.5rem' }
    expect(sidebarRailStyles({ railLayout: 'inline', isOpen: true, ...widths })).toEqual({
      width: '14rem',
      transition: 'width 200ms ease',
      overflowX: 'hidden',
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    })
    expect(sidebarRailStyles({ railLayout: 'inline', ...widths })).toMatchObject({
      width: '3.5rem',
    })
  })

  it('gives a stacked rail one width and centres it', () => {
    expect(
      sidebarRailStyles({ railLayout: 'stacked', isOpen: true, stackedWidth: '5.5rem' })
    ).toEqual({ width: '5.5rem', alignItems: 'center' })
  })

  it('collapses an empty panel', () => {
    expect(sidebarPanelStyles).toMatchObject({ '&:empty': { display: 'none' }, overflow: 'auto' })
  })
})
