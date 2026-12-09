import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import { imageShouldForwardProp, imageSources, imageSystemProps, nextImagePhase } from './Image'

const all = { src: 'a.png', srcSet: 'a.png 1x', fallback: 'f.png' }

describe('the styles of Image', () => {
  it('tries the src alone after the source set, then the fallback, then gives up', () => {
    expect(nextImagePhase('initial', all)).toBe('without-srcset')
    expect(nextImagePhase('without-srcset', all)).toBe('fallback')
    expect(nextImagePhase('fallback', all)).toBe('failed')
    expect(nextImagePhase('failed', all)).toBe('failed')
  })

  it('goes to the fallback, or gives up, when there is nothing else to try', () => {
    expect(nextImagePhase('initial', { src: 'a.png', fallback: 'f.png' })).toBe('fallback')
    expect(nextImagePhase('initial', { srcSet: 'a.png 1x', fallback: 'f.png' })).toBe('fallback')
    expect(nextImagePhase('initial', { src: 'a.png' })).toBe('failed')
    expect(nextImagePhase('without-srcset', { src: 'a.png' })).toBe('failed')
  })

  it('shows the sources of its phase', () => {
    expect(imageSources('initial', all)).toEqual({ src: 'a.png', srcSet: 'a.png 1x' })
    expect(imageSources('without-srcset', all)).toEqual({ src: 'a.png', srcSet: undefined })
    expect(imageSources('fallback', all)).toEqual({ src: 'f.png', srcSet: undefined })
    expect(imageSources('initial', { fallback: 'f.png' }).src).toBe('f.png')
  })

  it('forwards fetchPriority and the attributes of the element, not its own props', () => {
    expect(imageShouldForwardProp('fetchPriority')).toBe(true)
    expect(imageShouldForwardProp('alt')).toBe(true)
    expect(imageShouldForwardProp('fallback')).toBe(false)
    expect(imageShouldForwardProp('objectFit')).toBe(false)
  })

  it('writes the fit, the position and the radius of the theme', () => {
    const object = imageSystemProps[4]
    expect(
      object({ theme: darkTheme, objectFit: 'cover', objectPosition: 'top', borderRadius: 'md' })
    ).toEqual({ objectFit: 'cover', objectPosition: 'top', borderRadius: darkTheme.radii.md })
  })
})
