import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import {
  avatarImage,
  avatarImgStyles,
  avatarShouldForwardProp,
  avatarStepAfterError,
  avatarStyles,
} from './Avatar'

const [base, size, variant, ring, ringColors] = avatarStyles

describe('the styles of Avatar', () => {
  it('is a centred row that clips to its shape, of a size of theme.avatar', () => {
    expect(base).toMatchObject({ overflow: 'hidden', flexDirection: 'row' })
    expect(size({ theme: darkTheme, size: 'md' })).toEqual({
      width: darkTheme.avatar.md,
      height: darkTheme.avatar.md,
    })
    expect(variant({ theme: darkTheme, variant: 'circular' })).toEqual({ borderRadius: '50%' })
    expect(variant({ theme: darkTheme, variant: 'rounded' })).toEqual({
      borderRadius: darkTheme.radii.md,
    })
    expect(variant({ theme: darkTheme, variant: 'square' })).toEqual({ borderRadius: 0 })
  })

  it('draws a ring of the theme when asked', () => {
    expect(ring({ ring: true })).toEqual({ outlineStyle: 'solid', outlineOffset: '2px' })
    expect(ring({})).toEqual({})
    expect(ringColors({ theme: darkTheme, ringColor: 'primary', ringWidth: 'thin' })).toEqual({
      outlineColor: darkTheme.border.primary,
      outlineWidth: darkTheme.borderWidths.thin,
    })
  })

  it('fills itself with its image, and keeps its own props from the element', () => {
    expect(avatarImgStyles).toMatchObject({ width: '100%', height: '100%', objectFit: 'cover' })
    expect(avatarShouldForwardProp('ring')).toBe(false)
    expect(avatarShouldForwardProp('id')).toBe(true)
  })
})

describe('the image of Avatar', () => {
  const all = { src: 'a.png', srcSet: 'a.png 1x', fallback: 'b.png' }

  it('draws its sources, then its fallback, then none', () => {
    expect(avatarImage(all, 'primary')).toEqual({ src: 'a.png', srcSet: 'a.png 1x' })
    expect(avatarImage(all, 'fallback')).toEqual({ src: 'b.png' })
    expect(avatarImage(all, 'failed')).toBeUndefined()
    expect(avatarImage({}, 'primary')).toBeUndefined()
  })

  it('takes a fallback given alone, or with a src set alone, in their place', () => {
    expect(avatarImage({ fallback: 'b.png' }, 'primary')).toEqual({ src: 'b.png' })
    expect(avatarImage({ srcSet: 'a.png 1x', fallback: 'b.png' }, 'primary')).toEqual({
      src: undefined,
      srcSet: 'a.png 1x',
    })
  })

  it('tries the fallback once, after a primary source failed', () => {
    expect(avatarStepAfterError(all, 'primary')).toBe('fallback')
    expect(avatarStepAfterError(all, 'fallback')).toBe('failed')
    expect(avatarStepAfterError({ src: 'a.png' }, 'primary')).toBe('failed')
    expect(avatarStepAfterError({ fallback: 'b.png' }, 'primary')).toBe('failed')
  })
})
