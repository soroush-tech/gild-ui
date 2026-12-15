import { describe, expect, it } from 'vitest'
import { alpha, negate } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  buttonGroupDividerColor,
  buttonGroupItemPosition,
  buttonGroupRadius,
  buttonGroupShouldForwardProp,
  buttonGroupStyles,
  buttonGroupSystemProps,
} from './ButtonGroup'

const theme = darkTheme as unknown as StyleTheme
const { primary, secondary } = darkTheme.palette
const [base, orientation, divider, fullWidth] = buttonGroupStyles
const overlap = negate(darkTheme.borderWidths.thin)

describe('the styles of ButtonGroup', () => {
  it('is an inline row', () => {
    expect(base).toEqual({ display: 'inline-flex' })
  })

  it('rounds the outer corners of a row on its start and end sides', () => {
    const r = darkTheme.radii.md
    expect(orientation({ theme })).toEqual({
      flexDirection: 'row',
      '& > *:first-of-type': {
        borderStartStartRadius: r,
        borderEndStartRadius: r,
        borderStartEndRadius: 0,
        borderEndEndRadius: 0,
      },
      '& > *:last-of-type': {
        borderStartEndRadius: r,
        borderEndEndRadius: r,
        borderStartStartRadius: 0,
        borderEndStartRadius: 0,
      },
      '& > *:not(:first-of-type):not(:last-of-type)': { borderRadius: 0 },
      '& > *:only-child': { borderRadius: r },
      '& > *:not(:first-of-type)': { marginInlineStart: overlap },
    })
  })

  it('rounds the top and the bottom of a column, with its own radius', () => {
    const r = darkTheme.radii.lg
    expect(orientation({ theme, orientation: 'vertical', borderRadius: 'lg' })).toEqual({
      flexDirection: 'column',
      '& > *:first-of-type': {
        borderTopLeftRadius: r,
        borderTopRightRadius: r,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
      },
      '& > *:last-of-type': {
        borderBottomLeftRadius: r,
        borderBottomRightRadius: r,
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
      },
      '& > *:not(:first-of-type):not(:last-of-type)': { borderRadius: 0 },
      '& > *:only-child': { borderRadius: r },
      '& > *:not(:first-of-type)': { marginTop: overlap },
    })
  })

  it('draws one seam between two buttons, on the start or top edge of the second', () => {
    expect(divider({ theme })).toEqual({
      '& > *:not(:first-of-type)': { borderInlineStartColor: 'transparent' },
    })
    expect(divider({ theme, orientation: 'vertical', variant: 'contained' })).toEqual({
      '& > *:not(:first-of-type)': { borderTopColor: primary.dark },
    })
  })

  it('colors the seam by the variant and the color', () => {
    expect(buttonGroupDividerColor(theme)).toBe('transparent')
    expect(buttonGroupDividerColor(theme, 'contained', 'secondary')).toBe(secondary.dark)
    expect(buttonGroupDividerColor(theme, 'text')).toEqual(alpha(primary.main, 0.5))
    // A platform's own translucent color.
    const translucent = (color: string, opacity: number) => `${color}/${opacity}`
    expect(buttonGroupDividerColor(theme, 'text', 'secondary', translucent)).toBe(
      `${secondary.main}/0.5`
    )
  })

  it('takes the radius of the theme by default', () => {
    expect(buttonGroupRadius(theme)).toBe(darkTheme.radii.md)
    expect(buttonGroupRadius(theme, 'sm')).toBe(darkTheme.radii.sm)
  })

  it('fills its container and shares the width', () => {
    expect(fullWidth({ fullWidth: true })).toEqual({
      display: 'flex',
      width: '100%',
      '& > *': { flex: 1 },
    })
    expect(fullWidth({})).toEqual({})
  })

  it('keeps its own props from the element and takes the space props', () => {
    for (const prop of ['orientation', 'fullWidth', 'variant']) {
      expect(buttonGroupShouldForwardProp(prop)).toBe(false)
    }
    expect(buttonGroupShouldForwardProp('id')).toBe(true)
    expect(buttonGroupSystemProps[0]({ theme, m: 1 })).toEqual({ margin: darkTheme.space[1] })
  })
})

describe('buttonGroupItemPosition', () => {
  it('places a lone child, the first, the ones between and the last', () => {
    expect(buttonGroupItemPosition(0, 1)).toBe('only')
    expect([0, 1, 2].map((index) => buttonGroupItemPosition(index, 3))).toEqual([
      'first',
      'middle',
      'last',
    ])
  })
})
