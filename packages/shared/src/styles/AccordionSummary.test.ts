import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  accordionSummaryButtonShouldForwardProp,
  accordionSummaryButtonStyles,
  accordionSummaryContentStyles,
  accordionSummaryHeadingStyles,
  accordionSummaryIconShouldForwardProp,
  accordionSummaryIconStyles,
} from './AccordionSummary'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of AccordionSummary', () => {
  it('has a heading of no look of its own, and its content takes the room left', () => {
    expect(accordionSummaryHeadingStyles).toEqual({ margin: 0, font: 'inherit' })
    expect(accordionSummaryContentStyles).toEqual({ flex: 1, minWidth: 0 })
  })

  it('pads the button at its sides with the gutters only', () => {
    const button = accordionSummaryButtonStyles({ theme, hasGutters: true })
    expect(button).toMatchObject({
      display: 'flex',
      width: '100%',
      padding: `${darkTheme.space[2]} ${darkTheme.space[2]}`,
      '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
    })
    expect(button['&:focus-visible'].outline).toBe(
      `${darkTheme.borderWidths.base} solid ${darkTheme.palette.primary.main}`
    )
    expect(accordionSummaryButtonStyles({ theme, hasGutters: false }).padding).toBe(
      `${darkTheme.space[2]} 0`
    )
  })

  it('turns the icon over while open', () => {
    expect(accordionSummaryIconStyles({ theme, isExpanded: true })).toMatchObject({
      transition: `transform ${darkTheme.transitions.duration.short}ms ease`,
      transform: 'rotate(180deg)',
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    })
    expect(accordionSummaryIconStyles({ theme, isExpanded: false }).transform).toBe('none')
  })

  it('keeps its own props from the elements', () => {
    expect(accordionSummaryButtonShouldForwardProp('hasGutters')).toBe(false)
    expect(accordionSummaryButtonShouldForwardProp('id')).toBe(true)
    expect(accordionSummaryIconShouldForwardProp('isExpanded')).toBe(false)
    expect(accordionSummaryIconShouldForwardProp('id')).toBe(true)
  })
})
