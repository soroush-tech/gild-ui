import { describe, expect, it } from 'vitest'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { CARD_CAPTION_PROPS, CARD_TITLE_PROPS, cardVariantStyles, resolveCardVariant } from './Card'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme

describe('the styles of Card', () => {
  it('resolves its variant: the given one, the theme defaults, then paper', () => {
    expect(resolveCardVariant(darkTheme, undefined, {})).toBe('paper')
    const themed = createTheme(darkTheme, { defaults: { cardVariant: 'bracketBox' } })
    expect(resolveCardVariant(themed, undefined, {})).toBe('bracketBox')
    expect(resolveCardVariant(themed, undefined, { variant: 'interactive' })).toBe('interactive')
    expect(resolveCardVariant(themed, 'paper', { variant: 'interactive' })).toBe('paper')
  })

  it('has the built-in props of its title and caption', () => {
    expect(CARD_TITLE_PROPS).toEqual({
      variant: 'overline',
      color: 'primary',
      fontFamily: 'mono',
      mb: 1,
    })
    expect(CARD_CAPTION_PROPS).toEqual({ variant: 'caption', color: 'secondary', mb: 5 })
  })

  it('draws the brackets of a bracketBox, the hover of an interactive card, and nothing for paper', () => {
    const corner = `2px solid ${darkTheme.border.primary}`
    expect(cardVariantStyles({ theme, variant: 'bracketBox' })).toMatchObject({
      position: 'relative',
      borderTopLeftRadius: 0,
      borderBottomRightRadius: 0,
      '&::before': { top: 0, left: 0, borderTop: corner, borderLeft: corner },
      '&::after': { bottom: 0, right: 0, borderBottom: corner, borderRight: corner },
    })
    expect(cardVariantStyles({ theme, variant: 'interactive' })).toEqual({
      '&:hover': { backgroundColor: darkTheme.background.secondary },
    })
    expect(cardVariantStyles({ theme, variant: 'paper' })).toEqual({})
    expect(cardVariantStyles({ variant: 'bracketBox' })).toMatchObject({ position: 'relative' })
    expect(cardVariantStyles({ variant: 'interactive' })).toEqual({
      '&:hover': { backgroundColor: undefined },
    })
  })
})
