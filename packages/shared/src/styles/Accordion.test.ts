import { describe, expect, it } from 'vitest'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  accordionRootStyles,
  accordionShouldForwardProp,
  getRegionId,
  getSummaryId,
} from './Accordion'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme

describe('the styles of Accordion', () => {
  it('ties the summary and the region by ids from one base', () => {
    expect(getSummaryId('a')).toBe('a-summary')
    expect(getRegionId('a')).toBe('a-region')
  })

  it('is a paper surface in the text of the theme, square, with a thin border', () => {
    expect(accordionRootStyles({ theme })).toEqual({
      overflow: 'hidden',
      backgroundColor: darkTheme.background.paper,
      color: darkTheme.text.initial,
      border: `${darkTheme.borderWidths.thin} solid ${darkTheme.border.default}`,
      borderRadius: darkTheme.radii.sq,
    })
  })

  it('takes its background, text and corners, and those of the theme defaults', () => {
    expect(
      accordionRootStyles({ theme, bg: 'default', textColor: 'secondary', borderRadius: 'md' })
    ).toMatchObject({
      backgroundColor: darkTheme.background.default,
      color: darkTheme.text.secondary,
      borderRadius: darkTheme.radii.md,
    })
    const themed = createTheme(darkTheme, {
      defaults: { surfaceBg: 'default', textColor: 'secondary', surfaceRadius: 'lg' },
    }) as unknown as StyleTheme
    expect(accordionRootStyles({ theme: themed })).toMatchObject({
      backgroundColor: darkTheme.background.default,
      color: darkTheme.text.secondary,
      borderRadius: darkTheme.radii.lg,
    })
  })

  it('keeps its own props from the element', () => {
    expect(accordionShouldForwardProp('bg')).toBe(false)
    expect(accordionShouldForwardProp('textColor')).toBe(false)
    expect(accordionShouldForwardProp('m')).toBe(false)
    expect(accordionShouldForwardProp('id')).toBe(true)
  })
})
