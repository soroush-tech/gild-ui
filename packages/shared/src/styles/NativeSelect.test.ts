import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  nativeSelectDefault,
  nativeSelectIconStyles,
  nativeSelectSelectStyles,
  nativeSelectShouldForwardProp,
  nativeSelectShouldForwardSelectProp,
  nativeSelectStyles,
  nativeSelectValueOf,
} from './NativeSelect'

const theme = darkTheme as unknown as StyleTheme
const [, , borderRadius, border, focusWithin, focusRing, surface, layout] = nativeSelectStyles
const [base, sizeVariants, selectSurface] = nativeSelectSelectStyles

describe('the styles of NativeSelect', () => {
  it('keeps its own props off the elements', () => {
    expect(nativeSelectShouldForwardProp('fullWidth')).toBe(false)
    expect(nativeSelectShouldForwardProp('m')).toBe(false)
    expect(nativeSelectShouldForwardProp('id')).toBe(true)
    expect(
      ['sizeToken', 'bg', 'textColor', 'accent'].map(nativeSelectShouldForwardSelectProp)
    ).toEqual([false, false, false, false])
    expect(nativeSelectShouldForwardSelectProp('name')).toBe(true)
  })

  it('rounds the boxed variants only', () => {
    expect(borderRadius({ theme, borderRadius: 'md' })).toEqual({
      borderRadius: darkTheme.radii.md,
    })
    expect(borderRadius({ theme, borderRadius: 'md', variant: 'underline' })).toEqual({})
    expect(borderRadius({ theme, variant: 'text', borderRadius: 'md' })).toEqual({})
    expect(borderRadius({ theme })).toEqual({})
  })

  it('takes its accent and the error color for its border and focus', () => {
    expect(border({ theme })).toEqual({ borderColor: darkTheme.palette.primary.light })
    expect(border({ theme, error: true })).toEqual({ borderColor: darkTheme.palette.error.main })
    expect(focusWithin({ theme, color: 'secondary' })).toEqual({
      '&:focus-within': { borderColor: darkTheme.palette.secondary.main },
    })
    expect(focusWithin({ theme, error: true })).toEqual({
      '&:focus-within': { borderColor: darkTheme.palette.error.main },
    })
    expect(focusRing({ theme })).toHaveProperty('&:has(:focus-visible)')
  })

  it('sets its value in its accent, or its text color, on its background', () => {
    expect(surface({ theme })).toMatchObject({
      backgroundColor: darkTheme.background.terminal,
      color: darkTheme.palette.primary.main,
    })
    expect(surface({ theme, textColor: 'secondary', bg: 'paper' })).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      color: darkTheme.text.secondary,
    })
  })

  it('fills its row when full width, and is faded and inert when disabled', () => {
    expect(layout({ theme })).not.toHaveProperty('width')
    expect(layout({ theme, fullWidth: true, disabled: true })).toMatchObject({
      display: 'flex',
      width: '100%',
      opacity: 0.5,
      pointerEvents: 'none',
    })
  })

  it('pads the select by its size, its options on its surface', () => {
    expect(base).toMatchObject({ appearance: 'none', border: 'none' })
    const { md } = darkTheme.sizes
    expect(sizeVariants({ theme, sizeToken: 'md', accent: 'primary' })).toMatchObject({
      paddingTop: darkTheme.space[md.paddingTop],
      fontSize: darkTheme.fontSizes[md.fontSize],
    })
    expect(selectSurface({ theme, sizeToken: 'md', accent: 'secondary' })).toMatchObject({
      color: darkTheme.palette.secondary.main,
      '& option': { color: darkTheme.palette.secondary.main },
    })
    expect(
      selectSurface({
        theme,
        sizeToken: 'md',
        accent: 'primary',
        textColor: 'secondary',
        bg: 'paper',
      })
    ).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      color: darkTheme.text.secondary,
    })
    expect(nativeSelectIconStyles).toMatchObject({ position: 'absolute', pointerEvents: 'none' })
  })
})

describe('the choice of a NativeSelect', () => {
  const options = [
    { label: 'Ten', value: 10 },
    { label: 'Web', value: 'web' },
  ]

  it('is the original value of the chosen option, a number staying a number', () => {
    expect(nativeSelectValueOf(options, '10')).toBe(10)
    expect(nativeSelectValueOf(options, 'web')).toBe('web')
    expect(nativeSelectValueOf(options, 'other')).toBe('other')
  })

  it('starts uncontrolled at its default, or at the placeholder, and controlled at none', () => {
    expect(nativeSelectDefault(undefined, 'web', 'Pick')).toBe('web')
    expect(nativeSelectDefault(undefined, undefined, 'Pick')).toBe('')
    expect(nativeSelectDefault(undefined, undefined, undefined)).toBeUndefined()
    expect(nativeSelectDefault(10, 'web', 'Pick')).toBeUndefined()
  })
})
