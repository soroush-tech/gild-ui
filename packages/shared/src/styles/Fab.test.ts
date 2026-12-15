import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  fabLabelShouldForwardProp,
  fabLabelStyles,
  fabLabelTextStyles,
  fabRootStyles,
  fabShouldForwardProp,
  fabSystemProps,
} from './Fab'

const theme = darkTheme as unknown as StyleTheme
const side = darkTheme.avatar.md
const { duration, easing } = darkTheme.transitions

describe('the styles of Fab', () => {
  it('is a raised circle as tall as an avatar of its size', () => {
    const styles = fabRootStyles({ theme, size: 'md', fabVariant: 'circular', isCollapsed: false })
    expect(styles).toMatchObject({
      height: side,
      width: side,
      minWidth: side,
      padding: 0,
      borderRadius: '50%',
      boxShadow: darkTheme.shadows[6],
      '&:hover:not(:disabled)': { boxShadow: darkTheme.shadows[8] },
      '&:active:not(:disabled)': { boxShadow: darkTheme.shadows[6] },
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      '& > span': { minWidth: 0 },
    })
    expect(styles.transition).toContain(`box-shadow ${duration.standard}ms ${easing.standard}`)
    expect(styles['&::after']).toMatchObject({
      minWidth: darkTheme.space[6],
      minHeight: darkTheme.space[6],
    })
  })

  it('is a pill with room around its label when extended, and none collapsed', () => {
    expect(
      fabRootStyles({ theme, size: 'md', fabVariant: 'extended', isCollapsed: false })
    ).toMatchObject({
      minWidth: side,
      paddingLeft: darkTheme.space[2],
      paddingRight: darkTheme.space[3],
      borderRadius: '9999px',
      maxWidth: '100%',
    })
    expect(
      fabRootStyles({ theme, size: 'md', fabVariant: 'extended', isCollapsed: true })
    ).toMatchObject({ paddingLeft: 0, paddingRight: 0 })
  })

  it('moves the label column between its width and none', () => {
    expect(fabLabelStyles({ theme, isCollapsed: false })).toMatchObject({
      display: 'grid',
      gridTemplateColumns: '1fr',
      transition: `grid-template-columns ${duration.standard}ms ${easing.standard}`,
    })
    expect(fabLabelStyles({ theme, isCollapsed: true }).gridTemplateColumns).toBe('0fr')
  })

  it('cuts the label on one line, a step after the icon', () => {
    expect(fabLabelTextStyles({ theme })).toEqual({
      display: 'block',
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      textIndent: darkTheme.space[1.5],
      whiteSpace: 'nowrap',
    })
  })

  it('keeps its own props from the button and the element, and takes the space props', () => {
    expect(fabShouldForwardProp('fabVariant')).toBe(false)
    expect(fabShouldForwardProp('isCollapsed')).toBe(false)
    expect(fabShouldForwardProp('size')).toBe(true)
    expect(fabLabelShouldForwardProp('isCollapsed')).toBe(false)
    expect(fabLabelShouldForwardProp('id')).toBe(true)
    expect(fabSystemProps[0]({ theme, p: 1 })).toEqual({ padding: darkTheme.space[1] })
  })
})
