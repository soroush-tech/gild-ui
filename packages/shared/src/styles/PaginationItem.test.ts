import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  paginationEllipsisStyles,
  paginationGlyphTransform,
  paginationItemDimensions,
  paginationItemShouldForwardProp,
  paginationItemStyles,
  paginationItemSystemProps,
  paginationNavIcons,
} from './PaginationItem'

const theme = darkTheme as unknown as StyleTheme
const { primary, secondary } = darkTheme.palette
const [base, size, shape, color, focusVisible] = paginationItemStyles

describe('the item of Pagination', () => {
  it('starts from a reset button, faded when disabled', () => {
    expect(base).toMatchObject({
      appearance: 'none',
      display: 'inline-flex',
      backgroundColor: 'transparent',
      '&:disabled': { cursor: 'not-allowed', opacity: 0.5 },
    })
  })

  it('takes the side of its density, the md side for a size of its own', () => {
    expect(size({ theme, size: 'sm' })).toEqual({
      minWidth: '1.75rem',
      height: '1.75rem',
      fontSize: theme.fontSizes[theme.sizes.sm.fontSize],
    })
    expect(size({ theme }).height).toBe(paginationItemDimensions.md)
    const sized = {
      ...theme,
      sizes: { ...theme.sizes, xl: theme.sizes.lg },
    } as unknown as StyleTheme
    expect(size({ theme: sized, size: 'xl' as never }).height).toBe('2rem')
  })

  it('is a pill, or rounded by the radius of grouped controls', () => {
    expect(shape({ theme })).toEqual({ borderRadius: '9999px' })
    expect(shape({ theme, shape: 'rounded' })).toEqual({ borderRadius: theme.radii.md })
    const themed = createTheme(darkTheme, {
      defaults: { paginationShape: 'rounded' },
    }) as unknown as StyleTheme
    expect(shape({ theme: themed })).toEqual({ borderRadius: themed.radii.md })
  })

  it('fills the selected item with its color, stroked when outlined', () => {
    expect(color({ theme, isSelected: true })).toEqual({
      backgroundColor: primary.main,
      color: primary.contrastText,
      border: `${theme.borderWidths.thin} solid transparent`,
      '&:hover:not(:disabled)': { backgroundColor: primary.dark },
    })
    expect(
      color({ theme, isSelected: true, variant: 'outlined', color: 'secondary' })
    ).toMatchObject({ border: `${theme.borderWidths.thin} solid ${secondary.main}` })
  })

  it('draws the others as text, tinted under the pointer', () => {
    expect(color({ theme })).toEqual({
      color: theme.text.primary,
      border: `${theme.borderWidths.thin} solid transparent`,
      '&:hover:not(:disabled)': { backgroundColor: alpha(primary.main, 0.08) },
    })
    expect(color({ theme, variant: 'outlined' }).border).toBe(
      `${theme.borderWidths.thin} solid ${theme.border.light}`
    )
  })

  it('rings the focus', () => {
    expect(focusVisible({ theme })).toEqual({
      '&:focus-visible': { outline: `2px solid ${primary.main}`, outlineOffset: '2px' },
    })
  })

  it('turns the glyphs right to left, and names them', () => {
    expect(paginationGlyphTransform).toEqual({ rtl: 'scaleX(-1)' })
    expect(paginationNavIcons).toEqual({
      first: 'first_page',
      previous: 'chevron_left',
      next: 'chevron_right',
      last: 'last_page',
    })
  })

  it('draws an ellipsis as large as an item, in the secondary text', () => {
    const [own, sized, tone] = paginationEllipsisStyles
    expect(own).toEqual({ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' })
    expect(sized).toBe(size)
    expect(tone({ theme })).toEqual({ color: theme.text.secondary })
  })

  it('keeps its own props and the style props off the element', () => {
    for (const prop of ['isSelected', 'variant', 'shape', 'size', 'm']) {
      expect(paginationItemShouldForwardProp(prop)).toBe(false)
    }
    expect(paginationItemShouldForwardProp('aria-current')).toBe(true)
    expect(paginationItemSystemProps).toHaveLength(1)
  })
})
