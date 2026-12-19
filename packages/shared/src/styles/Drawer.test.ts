import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { drawerPanelStyles, drawerShouldForwardProp } from './Drawer'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of Drawer', () => {
  it.each([
    ['left', { top: 0, left: 0, bottom: 0, height: '100%' }],
    ['right', { top: 0, right: 0, bottom: 0, height: '100%' }],
    ['top', { top: 0, left: 0, right: 0, width: '100%' }],
    ['bottom', { bottom: 0, left: 0, right: 0, width: '100%' }],
  ] as const)('pins the panel to its %s edge and slides it in from there', (anchor, place) => {
    const styles = drawerPanelStyles({ theme, anchor, duration: 225, hasBackdrop: true })
    expect(styles).toMatchObject({ position: 'fixed', ...place })
    expect(styles['&:popover-open']).toMatchObject({
      animationName: expect.stringMatching(/^keyframes-\w+$/),
      animationDuration: 225,
      animationTimingFunction: 'ease-out',
      animationIterationCount: 1,
    })
  })

  it('slides in from each edge by an animation of its own', () => {
    const animation = (anchor: 'left' | 'right' | 'top' | 'bottom') =>
      drawerPanelStyles({ theme, anchor, duration: 1, hasBackdrop: true })['&:popover-open']
        .animationName
    expect(
      new Set([animation('left'), animation('right'), animation('top'), animation('bottom')]).size
    ).toBe(4)
  })

  it('dims the page behind it unless told not to', () => {
    const dimmed = drawerPanelStyles({ theme, anchor: 'left', duration: 1, hasBackdrop: true })
    const clear = drawerPanelStyles({ theme, anchor: 'left', duration: 1, hasBackdrop: false })
    expect(dimmed['&::backdrop'].backgroundColor).toBe(darkTheme.background.backdrop)
    expect(clear['&::backdrop'].backgroundColor).toBe('transparent')
  })

  it('keeps its own props from the element', () => {
    expect(drawerShouldForwardProp('anchor')).toBe(false)
    expect(drawerShouldForwardProp('duration')).toBe(false)
    expect(drawerShouldForwardProp('hasBackdrop')).toBe(false)
    expect(drawerShouldForwardProp('id')).toBe(true)
  })
})
