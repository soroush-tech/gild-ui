import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import { viewShouldForwardProp, viewSystemProps } from './View'

describe('the styles of View', () => {
  it('keeps its style props from the element', () => {
    expect(viewShouldForwardProp('cursor')).toBe(false)
    expect(viewShouldForwardProp('id')).toBe(true)
  })

  it('resolves its colors against the theme, and writes the rest as they are', () => {
    const colors = viewSystemProps[4]
    expect(colors({ theme: darkTheme, bg: 'paper', cursor: 'pointer' })).toEqual({
      backgroundColor: darkTheme.background.paper,
      cursor: 'pointer',
    })
  })
})
