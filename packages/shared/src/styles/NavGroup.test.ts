import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { navGroupHeadingStyles, navGroupListStyles, navGroupSummaryStyles } from './NavGroup'

const theme = darkTheme as unknown as StyleTheme
const { space } = darkTheme

describe('the styles of NavGroup', () => {
  it('pads the heading of a plain group', () => {
    expect(navGroupHeadingStyles({ theme })).toEqual({
      margin: 0,
      padding: `${space[1]} ${space[2]}`,
    })
  })

  it('draws the summary of a folding group as a row with an arrow that turns', () => {
    const styles = navGroupSummaryStyles()({ theme })
    const main = darkTheme.palette.primary.main
    expect(styles).toMatchObject({
      display: 'flex',
      justifyContent: 'space-between',
      listStyle: 'none',
      color: darkTheme.text.initial,
      '&::-webkit-details-marker': { display: 'none' },
      '&:hover': { backgroundColor: alpha(main, 0.1) },
      '&:focus-visible': { outline: `2px solid ${main}` },
      '&::after': {
        marginRight: space[0.5],
        borderRight: '2px solid currentColor',
        transform: 'rotate(45deg) translate(-2px, -2px)',
      },
      'details[open] > &::after': { transform: 'rotate(-135deg) translate(-2px, -2px)' },
    })
  })

  it('pins the sides of the arrow with the function it is given', () => {
    const styles = navGroupSummaryStyles((value) => `pinned ${value}` as never)({ theme })
    expect(styles['&::after'].borderRight).toBe('pinned 2px solid currentColor')
    expect(styles['details[open] > &::after'].transform).toBe(
      'pinned rotate(-135deg) translate(-2px, -2px)'
    )
  })

  it('lays the links out in a column with no marker', () => {
    expect(navGroupListStyles({ theme })).toEqual({
      margin: 0,
      padding: 0,
      listStyle: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: space[0.25],
    })
  })
})
