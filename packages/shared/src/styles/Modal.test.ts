import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { modalRootStyles, modalShouldForwardProp } from './Modal'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of Modal', () => {
  it('centres the content that scrolls within itself', () => {
    expect(modalRootStyles({ theme, scroll: 'paper', layer: 'modal' })).toEqual({
      position: 'fixed',
      inset: 0,
      zIndex: darkTheme.zOrder.modal,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    })
  })

  it('scrolls the root itself for the body', () => {
    expect(modalRootStyles({ theme, scroll: 'body', layer: 'drawer' })).toEqual({
      position: 'fixed',
      inset: 0,
      zIndex: darkTheme.zOrder.drawer,
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'auto',
      '& > :not([aria-hidden="true"])': { margin: 'auto' },
    })
  })

  it('keeps its own props from the element', () => {
    expect(modalShouldForwardProp('scroll')).toBe(false)
    expect(modalShouldForwardProp('layer')).toBe(false)
    expect(modalShouldForwardProp('id')).toBe(true)
  })
})
