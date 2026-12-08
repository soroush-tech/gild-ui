import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  buttonIconStyles,
  buttonLabelStyles,
  buttonLoaderStyles,
  buttonShouldForwardProp,
  buttonStyles,
  buttonSystemProps,
} from './Button'

const theme = darkTheme as unknown as StyleTheme
const { primary, secondary } = darkTheme.palette
const [base, size, variant, shape, fullWidth, focusVisible] = buttonStyles

describe('the parts of Button', () => {
  it('hides the label, kept for the accessible name, behind a centred indicator', () => {
    expect(buttonLabelStyles({ invisible: true })).toMatchObject({ opacity: 0 })
    expect(buttonLabelStyles({})).not.toHaveProperty('opacity')
  })

  it('centres the indicator and lines up the icons', () => {
    expect(buttonLoaderStyles).toMatchObject({ position: 'absolute', display: 'flex' })
    expect(buttonIconStyles).toMatchObject({ display: 'inline-flex', flexShrink: 0 })
  })
})

describe('the root of Button', () => {
  it('starts from a reset button', () => {
    expect(base).toMatchObject({
      appearance: 'none',
      cursor: 'pointer',
      textTransform: 'uppercase',
    })
  })

  it('pads and sizes its text by the size token', () => {
    const md = darkTheme.sizes.md
    expect(size({ theme, size: 'md' })).toEqual({
      paddingTop: darkTheme.space[md.paddingTop],
      paddingBottom: darkTheme.space[md.paddingBottom],
      paddingLeft: darkTheme.space[md.paddingLeft],
      paddingRight: darkTheme.space[md.paddingRight],
      fontSize: darkTheme.fontSizes[md.fontSize],
    })
  })

  it('fills a contained button with its color, the primary one by default', () => {
    expect(variant({ theme, size: 'md' })).toEqual({
      backgroundColor: primary.main,
      color: primary.contrastText,
      border: `${darkTheme.borderWidths.thin} solid transparent`,
      '&:hover:not(:disabled)': { backgroundColor: primary.dark },
      '&:active:not(:disabled)': { backgroundColor: primary.dark },
    })
  })

  it('draws an outlined or a text button in its color, over a tint when it is used', () => {
    const tints = {
      '&:hover:not(:disabled)': { backgroundColor: alpha(secondary.main, 0.08) },
      '&:active:not(:disabled)': { backgroundColor: alpha(secondary.main, 0.125) },
    }
    expect(variant({ theme, size: 'md', variant: 'outlined', color: 'secondary' })).toEqual({
      backgroundColor: 'transparent',
      color: secondary.main,
      border: `${darkTheme.borderWidths.thin} solid ${secondary.main}`,
      ...tints,
    })
    expect(variant({ theme, size: 'md', variant: 'text', color: 'secondary' })).toMatchObject({
      border: `${darkTheme.borderWidths.thin} solid transparent`,
      ...tints,
    })
  })

  it('has square corners by default, rounded ones from the theme, or a pill', () => {
    expect(shape({ theme, size: 'md' })).toEqual({ borderRadius: 0 })
    expect(shape({ theme, size: 'md', shape: 'rounded' })).toEqual({
      borderRadius: darkTheme.radii.md,
    })
    expect(shape({ theme, size: 'md', shape: 'pill' })).toEqual({ borderRadius: '9999px' })
  })

  it('fills its row when asked, and shows a ring on keyboard focus', () => {
    expect(fullWidth({ theme, size: 'md', fullWidth: true })).toEqual({ width: '100%' })
    expect(fullWidth({ theme, size: 'md' })).toEqual({})
    expect(focusVisible({ theme, size: 'md' })).toEqual({
      '&:focus-visible': { outline: `2px solid ${primary.main}`, outlineOffset: '2px' },
    })
  })

  it('takes the layout style props, but not its size token for one', () => {
    const layout = buttonSystemProps[1]
    expect(layout({ theme: darkTheme, size: 'md', width: '10rem' })).toEqual({ width: '10rem' })
  })

  it('keeps its own props from the element', () => {
    expect(buttonShouldForwardProp('loading')).toBe(false)
    expect(buttonShouldForwardProp('startIcon')).toBe(false)
    expect(buttonShouldForwardProp('type')).toBe(true)
  })
})
