import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  sidebarItemJustify,
  sidebarItemPillShouldForwardProp,
  sidebarItemPillStyles,
  sidebarItemShouldForwardProp,
  sidebarItemStyles,
  type SidebarItemRootStyleProps,
} from './SidebarItem'

const theme = darkTheme as unknown as StyleTheme
const [density, layout, state] = sidebarItemStyles
const { main } = theme.palette.primary
const item: SidebarItemRootStyleProps & { theme: StyleTheme } = {
  theme,
  anchor: 'left',
  layout: 'inline',
  itemVariant: 'text',
  size: 'sm',
  color: 'primary',
}

describe('the styles of SidebarItem', () => {
  it('keeps its own props off the Pressable, and the pill its own', () => {
    for (const prop of ['anchor', 'layout', 'isSelected', 'itemVariant', 'size']) {
      expect(sidebarItemShouldForwardProp(prop)).toBe(false)
    }
    expect(sidebarItemShouldForwardProp('color')).toBe(true)
    for (const prop of ['isSelected', 'itemVariant', 'color']) {
      expect(sidebarItemPillShouldForwardProp(prop)).toBe(false)
    }
    expect(sidebarItemPillShouldForwardProp('data-sidebar-pill')).toBe(true)
  })

  it('pads an inline row by its size, on one line', () => {
    const s = theme.sizes.sm
    expect(density(item)).toEqual({
      paddingTop: theme.space[s.paddingTop],
      paddingBottom: theme.space[s.paddingBottom],
      paddingLeft: theme.space[s.paddingLeft],
      paddingRight: theme.space[s.paddingRight],
      fontSize: theme.fontSizes[s.fontSize],
      lineHeight: 1,
      whiteSpace: 'nowrap',
    })
  })

  it('makes a stacked label a caption', () => {
    expect(density({ ...item, layout: 'stacked' })).toMatchObject({
      paddingLeft: 0,
      fontSize: theme.fontSizes[0],
      lineHeight: 1.2,
    })
  })

  it('pins the content to the anchored edge, or centres it stacked', () => {
    expect(layout(item)).toEqual({
      width: '100%',
      alignItems: 'center',
      justifyContent: 'flex-start',
    })
    expect(sidebarItemJustify({ anchor: 'right', layout: 'inline' })).toBe('flex-end')
    expect(sidebarItemJustify({ anchor: 'right', layout: 'stacked' })).toBe('center')
  })

  it('tints an unselected row on hover, unless disabled', () => {
    expect(state(item)).toMatchObject({
      border: `${theme.borderWidths.thin} solid transparent`,
      '&:hover': { backgroundColor: alpha(main, 0.08) },
    })
    expect(state({ ...item, disabled: true })).not.toHaveProperty('&:hover')
    expect(state({ ...item, itemVariant: 'outlined' }).border).toContain('solid ')
    expect(state({ ...item, itemVariant: 'outlined' }).border).not.toContain('transparent')
  })

  it('fills a selected row, and an outlined one strokes in the color', () => {
    expect(state({ ...item, isSelected: true })).toMatchObject({
      backgroundColor: alpha(main, 0.16),
      color: main,
      '&:hover': { backgroundColor: alpha(main, 0.24) },
      '&:active': { backgroundColor: alpha(main, 0.24) },
    })
    expect(state({ ...item, isSelected: true, itemVariant: 'outlined' })).toMatchObject({
      borderColor: main,
    })
    const disabled = state({ ...item, isSelected: true, disabled: true })
    expect(disabled).not.toHaveProperty('&:hover')
    expect(disabled).not.toHaveProperty('&:active')
  })

  it('shows a plain selection in the text color alone', () => {
    expect(state({ ...item, itemVariant: 'plain', isSelected: true })).toMatchObject({
      color: main,
    })
    expect(state({ ...item, itemVariant: 'plain' })).not.toHaveProperty('&:hover')
    expect(state({ ...item, itemVariant: 'plain' }).color).toBe(theme.text.primary)
  })

  it('tints the pill of a stacked row on hover', () => {
    const stacked = { ...item, layout: 'stacked' as const }
    expect(state(stacked)).toMatchObject({
      fontWeight: 400,
      '&:hover [data-sidebar-pill]': { backgroundColor: alpha(main, 0.08) },
    })
    expect(state({ ...stacked, isSelected: true })).toMatchObject({
      color: main,
      fontWeight: 600,
      '&:hover [data-sidebar-pill]': { backgroundColor: alpha(main, 0.32) },
    })
    expect(state({ ...stacked, disabled: true })).not.toHaveProperty('&:hover [data-sidebar-pill]')
    expect(state({ ...stacked, itemVariant: 'plain' })).not.toHaveProperty(
      '&:hover [data-sidebar-pill]'
    )
  })

  it('fills the pill of a selected stacked item, but a plain one', () => {
    const pill = { theme, color: 'primary' as const, itemVariant: 'text' as const }
    expect(sidebarItemPillStyles({ ...pill, isSelected: true })).toMatchObject({
      width: '3.5rem',
      backgroundColor: alpha(main, 0.24),
    })
    expect(sidebarItemPillStyles(pill).backgroundColor).toBe('transparent')
    expect(
      sidebarItemPillStyles({ ...pill, isSelected: true, itemVariant: 'plain' }).backgroundColor
    ).toBe('transparent')
  })
})
