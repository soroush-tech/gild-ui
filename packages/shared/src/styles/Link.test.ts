import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { linkShouldForwardProp, linkStyles, linkUnderlineStyles } from './Link'

const theme = darkTheme as unknown as StyleTheme
const [underline, interaction] = linkStyles

describe('the styles of Link', () => {
  it('is underlined always by default, never, or drawn in on hover', () => {
    expect(underline({})).toEqual({ textDecoration: 'underline' })
    expect(underline({ underline: 'none' })).toEqual({ textDecoration: 'none' })
    expect(underline({ underline: 'hover' })).toBe(linkUnderlineStyles.hover)
    expect(linkUnderlineStyles.hover).toMatchObject({
      textDecoration: 'none',
      '&::after': { transform: 'scaleX(0)' },
      '&:hover::after': { transform: 'scaleX(1)' },
    })
  })

  it('takes the primary color on hover and a ring on keyboard focus', () => {
    const main = darkTheme.palette.primary.main
    expect(interaction({ theme })).toEqual({
      '&:hover': { color: main },
      '&:focus-visible': {
        outline: `2px solid ${main}`,
        outlineOffset: '4px',
        borderRadius: darkTheme.radii.sm,
      },
    })
  })

  it('keeps underline from the element', () => {
    expect(linkShouldForwardProp('underline')).toBe(false)
    expect(linkShouldForwardProp('href')).toBe(true)
  })
})
