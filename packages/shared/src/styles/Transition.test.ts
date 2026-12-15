import { describe, expect, it } from 'vitest'
import {
  getInitialTransitionStatus,
  getTransitionDuration,
  isTransitionIn,
  REDUCED_MOTION_QUERY,
} from './Transition'

const props = {
  isShown: false,
  shouldAppear: true,
  shouldMountOnEnter: false,
  shouldUnmountOnExit: false,
}

describe('the transitions', () => {
  it('are in while entering and entered, and out otherwise', () => {
    expect(isTransitionIn('entering')).toBe(true)
    expect(isTransitionIn('entered')).toBe(true)
    expect(isTransitionIn('exiting')).toBe(false)
    expect(isTransitionIn('exited')).toBe(false)
    expect(isTransitionIn('unmounted')).toBe(false)
  })

  it('start out when shown and to appear, and in when shown and not', () => {
    expect(getInitialTransitionStatus({ ...props, isShown: true })).toBe('exited')
    expect(getInitialTransitionStatus({ ...props, isShown: true, shouldAppear: false })).toBe(
      'entered'
    )
  })

  it('start out of the tree when not shown and mounted only once shown, or unmounted once out', () => {
    expect(getInitialTransitionStatus(props)).toBe('exited')
    expect(getInitialTransitionStatus({ ...props, shouldMountOnEnter: true })).toBe('unmounted')
    expect(getInitialTransitionStatus({ ...props, shouldUnmountOnExit: true })).toBe('unmounted')
  })

  it('take one time both ways, or one for each', () => {
    expect(getTransitionDuration(200, true)).toBe(200)
    expect(getTransitionDuration(200, false)).toBe(200)
    expect(getTransitionDuration({ enter: 100, exit: 300 }, true)).toBe(100)
    expect(getTransitionDuration({ enter: 100, exit: 300 }, false)).toBe(300)
  })

  it('end at once for a user who asked for less motion', () => {
    expect(REDUCED_MOTION_QUERY).toBe('(prefers-reduced-motion: reduce)')
  })
})
