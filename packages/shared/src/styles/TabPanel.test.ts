import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import { tabPanelShouldForwardProp, tabPanelStyles, tabPanelSystemProps } from './TabPanel'

describe('the styles of TabPanel', () => {
  it('keeps the style props to itself, and draws no outline', () => {
    expect(tabPanelShouldForwardProp('bg')).toBe(false)
    expect(tabPanelShouldForwardProp('role')).toBe(true)
    expect(tabPanelStyles).toEqual({ outline: 'none' })
  })

  it('reads its ground and corners from the theme', () => {
    const [, surface] = tabPanelSystemProps
    expect(surface({ theme: darkTheme, bg: 'paper', borderRadius: 'sm' })).toEqual({
      backgroundColor: darkTheme.background.paper,
      borderRadius: darkTheme.radii.sm,
    })
  })
})
