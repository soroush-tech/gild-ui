import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { accordionActionsShouldForwardProp, accordionActionsStyles } from './AccordionActions'
import { accordionDetailsShouldForwardProp, accordionDetailsStyles } from './AccordionDetails'

const theme = darkTheme as unknown as StyleTheme
const { space } = darkTheme

describe('the styles of AccordionDetails and AccordionActions', () => {
  it('pads the details, at their sides with the gutters only', () => {
    expect(accordionDetailsStyles({ theme, hasGutters: true })).toEqual({
      padding: `${space[1]} ${space[2]} ${space[2]}`,
    })
    expect(accordionDetailsStyles({ theme, hasGutters: false })).toEqual({
      padding: `${space[1]} 0 ${space[2]}`,
    })
  })

  it('sets the actions at the end of a row', () => {
    expect(accordionActionsStyles({ theme, hasGutters: true })).toEqual({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: space[1],
      padding: `${space[1]} ${space[2]}`,
    })
    expect(accordionActionsStyles({ theme, hasGutters: false }).padding).toBe(`${space[1]} 0`)
  })

  it('keeps hasGutters from the elements', () => {
    expect(accordionDetailsShouldForwardProp('hasGutters')).toBe(false)
    expect(accordionActionsShouldForwardProp('hasGutters')).toBe(false)
    expect(accordionActionsShouldForwardProp('id')).toBe(true)
  })
})
