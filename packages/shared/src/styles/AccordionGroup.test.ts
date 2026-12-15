import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  ACCORDION_KEYS,
  ACCORDION_SUMMARIES,
  accordionGroupShouldForwardProp,
  accordionGroupStyles,
  getAccordionTarget,
} from './AccordionGroup'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of AccordionGroup', () => {
  it('keeps a gap between separated accordions', () => {
    expect(accordionGroupStyles({ theme, variant: 'separated' })).toEqual({
      display: 'flex',
      flexDirection: 'column',
      gap: darkTheme.space[1],
    })
  })

  it('joins attached accordions into one block', () => {
    expect(accordionGroupStyles({ theme, variant: 'attached' })).toEqual({
      display: 'flex',
      flexDirection: 'column',
      gap: 0,
      '& > *:not(:first-of-type)': {
        borderTopWidth: 0,
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
      },
      '& > *:not(:last-of-type)': { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
    })
  })

  it('moves between the summaries that are on, round the ends', () => {
    expect(ACCORDION_SUMMARIES).toBe('button[data-accordion-summary]:not(:disabled)')
    expect([...ACCORDION_KEYS]).toEqual(['ArrowDown', 'ArrowUp', 'Home', 'End'])
    const summaries = ['a', 'b', 'c']
    expect(getAccordionTarget(summaries, 0, 'ArrowDown')).toBe('b')
    expect(getAccordionTarget(summaries, 2, 'ArrowDown')).toBe('a')
    expect(getAccordionTarget(summaries, 0, 'ArrowUp')).toBe('c')
    expect(getAccordionTarget(summaries, 1, 'Home')).toBe('a')
    expect(getAccordionTarget(summaries, 1, 'End')).toBe('c')
  })

  it('keeps its own props from the element', () => {
    expect(accordionGroupShouldForwardProp('variant')).toBe(false)
    expect(accordionGroupShouldForwardProp('id')).toBe(true)
  })
})
