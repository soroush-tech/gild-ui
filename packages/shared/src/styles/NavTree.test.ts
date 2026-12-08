import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { navTreeStyles } from './NavTree'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of NavTree', () => {
  it('is a column, its parts a space apart', () => {
    expect(navTreeStyles({ theme })).toEqual({ flexDirection: 'column', gap: darkTheme.space[1] })
  })
})
