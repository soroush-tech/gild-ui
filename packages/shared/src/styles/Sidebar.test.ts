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

  const widths = { expandedWidth: '14rem', collapsedWidth: '3.5rem', stackedWidth: '5.5rem' }

  it('lays the root out as a grid of the rail and the panel, the rail column moving', () => {
    expect(
      sidebarRootStyles({ railLayout: 'inline', isOpen: true, anchor: 'left', ...widths })
    ).toEqual({
      minHeight: 0,
      display: 'grid',
      gridTemplateAreas: '"rail panel"',
      gridTemplateColumns: '14rem auto',
      transition: 'grid-template-columns 200ms ease',
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    })
    expect(sidebarRootStyles({ railLayout: 'inline', anchor: 'left', ...widths })).toMatchObject({
      gridTemplateColumns: '3.5rem auto',
    })
  })

  it("puts the panel on the rail's inner side when anchored right", () => {
    expect(sidebarRootStyles({ railLayout: 'inline', anchor: 'right', ...widths })).toMatchObject({
      gridTemplateAreas: '"panel rail"',
      gridTemplateColumns: 'auto 3.5rem',
    })
  })

  it('gives a stacked rail one column width, and moves nothing', () => {
    expect(
      sidebarRootStyles({ railLayout: 'stacked', isOpen: true, anchor: 'left', ...widths })
    ).toEqual({
      minHeight: 0,
      display: 'grid',
      gridTemplateAreas: '"rail panel"',
      gridTemplateColumns: '5.5rem auto',
    })
  })

  it("keeps the root's and the rail's own props and the style props off the element", () => {
    for (const prop of [
      'layout',
      'isOpen',
      'railLayout',
      'expandedWidth',
      'anchor',
      'gap',
      'flexShrink',
    ]) {
      expect(sidebarRailShouldForwardProp(prop)).toBe(false)
    }
    expect(sidebarRailShouldForwardProp('aria-label')).toBe(true)
  })

  it('puts an inline rail in its column, with no width of its own, and clips it', () => {
    expect(sidebarRailStyles({ railLayout: 'inline', isOpen: true, ...widths })).toEqual({
      gridArea: 'rail',
      overflowX: 'hidden',
    })
  })

  it('centres a stacked rail in its column', () => {
    expect(sidebarRailStyles({ railLayout: 'stacked', ...widths })).toEqual({
      gridArea: 'rail',
      alignItems: 'center',
    })
  })

  it('collapses an empty panel', () => {
    expect(sidebarPanelStyles).toMatchObject({
      gridArea: 'panel',
      '&:empty': { display: 'none' },
      overflow: 'auto',
    })
  })
})
