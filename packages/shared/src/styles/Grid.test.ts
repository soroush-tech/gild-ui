import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import { gridShouldForwardProp, gridStyles, gridSystemProps } from './Grid'

describe('the styles of Grid', () => {
  it('is a grid container, with the columns of its grid props', () => {
    expect(gridStyles).toEqual({ display: 'grid' })
    expect(gridSystemProps[1]({ gridTemplateColumns: 'repeat(3, 1fr)' })).toEqual({
      gridTemplateColumns: 'repeat(3, 1fr)',
    })
  })

  it('lays the columns of the theme out for `layout`', () => {
    const styles = gridSystemProps[0]({ theme: darkTheme, layout: true })
    expect(JSON.stringify(styles)).toContain('repeat(4')
  })

  it('keeps layout from the element', () => {
    expect(gridShouldForwardProp('layout')).toBe(false)
    expect(gridShouldForwardProp('id')).toBe(true)
  })
})
