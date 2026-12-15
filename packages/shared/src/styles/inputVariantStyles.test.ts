import { describe, it, expect } from 'vitest'
import { darkTheme } from '../theme/themes'
import { inputVariantStyles } from './inputVariantStyles'

const resolve = (variant: string) => inputVariantStyles({ variant, theme: darkTheme })

describe('inputVariantStyles', () => {
  it('resolves the outlined box: sq radius, thin border, solid style', () => {
    expect(resolve('outlined')).toEqual({
      borderRadius: darkTheme.radii.sq,
      borderWidth: darkTheme.borderWidths.thin,
      borderStyle: 'solid',
    })
  })

  it('renders default and text as borderless with the sq radius', () => {
    const borderless = { borderRadius: darkTheme.radii.sq, borderStyle: 'none' }
    expect(resolve('default')).toEqual(borderless)
    expect(resolve('text')).toEqual(borderless)
  })

  it('renders underline as a bottom-only border', () => {
    expect(resolve('underline')).toEqual({
      borderRadius: darkTheme.radii.sq,
      borderStyle: 'none',
      borderBottomWidth: darkTheme.borderWidths.thin,
      borderBottomStyle: 'solid',
    })
  })
})
