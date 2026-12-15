import { describe, expect, it } from 'vitest'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  breadcrumbsCollapsedIconStyles,
  breadcrumbsCollapsedStyles,
  breadcrumbsItemStyles,
  breadcrumbsListStyles,
  breadcrumbsSeparatorStyles,
  isBreadcrumbsCollapsed,
  resolveBreadcrumbs,
} from './Breadcrumbs'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme

describe('the styles of Breadcrumbs', () => {
  it('resolves its props: the given one, the theme default, then the built-in one', () => {
    expect(resolveBreadcrumbs({}, {})).toEqual({
      maxItems: 8,
      itemsBeforeCollapse: 1,
      itemsAfterCollapse: 1,
      expandLabel: undefined,
      color: 'secondary',
    })
    expect(
      resolveBreadcrumbs(
        { maxItems: 3, color: 'error' },
        {
          maxItems: 2,
          itemsBeforeCollapse: 2,
          itemsAfterCollapse: 3,
          expandLabel: 'Show',
          color: 'primary',
        }
      )
    ).toEqual({
      maxItems: 3,
      itemsBeforeCollapse: 2,
      itemsAfterCollapse: 3,
      expandLabel: 'Show',
      color: 'error',
    })
  })

  it('collapses past maxItems, only when it hides something, and not once expanded', () => {
    const resolved = resolveBreadcrumbs({}, {})
    expect(isBreadcrumbsCollapsed(9, resolved, false)).toBe(true)
    expect(isBreadcrumbsCollapsed(8, resolved, false)).toBe(false)
    expect(isBreadcrumbsCollapsed(9, resolved, true)).toBe(false)
    const wide = resolveBreadcrumbs(
      { maxItems: 3, itemsBeforeCollapse: 2, itemsAfterCollapse: 2 },
      {}
    )
    expect(isBreadcrumbsCollapsed(4, wide, false)).toBe(false)
  })

  it('lays the crumbs out in a row, a separator between two, its icon mirrored as given', () => {
    expect(breadcrumbsListStyles).toMatchObject({ display: 'flex', flexWrap: 'wrap' })
    expect(breadcrumbsItemStyles['& > *']).toEqual({ marginBlock: 0 })
    expect(breadcrumbsSeparatorStyles('mirrored')({ theme })).toEqual({
      display: 'flex',
      userSelect: 'none',
      marginInline: darkTheme.space[1],
      '& svg': { transform: 'mirrored' },
    })
    expect(breadcrumbsCollapsedIconStyles).toEqual({ display: 'inline-flex' })
  })

  it('draws the button in the color of the theme', () => {
    const button = breadcrumbsCollapsedStyles({ theme })
    expect(button).toMatchObject({
      marginInline: darkTheme.space[0.5],
      padding: `0 ${darkTheme.space[0.5]}`,
      borderRadius: darkTheme.radii.sm,
      backgroundColor: darkTheme.background.paper,
      '&:focus-visible': {
        outline: `${darkTheme.borderWidths.base} solid ${darkTheme.palette.primary.main}`,
      },
    })
    expect(String(button['&:hover'].backgroundColor)).toContain('color-mix')
    const secondary = createTheme(darkTheme, {
      defaults: { color: 'secondary' },
    }) as unknown as StyleTheme
    expect(breadcrumbsCollapsedStyles({ theme: secondary })['&:focus-visible'].outline).toContain(
      darkTheme.palette.secondary.main
    )
  })
})
