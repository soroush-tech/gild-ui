import { render } from '@testing-library/react'
import { createRef } from 'react'
import { platform } from '../../test/platform'
import { probe } from '../../test/probe'
import { configureWithMotion } from '../../test/transition'
import { View } from '../View'
import { MotionTarget, useWindowSize } from '.'

describe('MotionTarget', () => {
  beforeEach(configureWithMotion)

  it('draws the move on its child on the web, on a view around it on a phone', () => {
    const nodeRef = createRef<unknown>()
    render(
      <MotionTarget nodeRef={nodeRef} motion={{ opacity: 0.5 }} isHidden={false}>
        <View data-testid="child" />
      </MotionTarget>
    )
    const { painted, props, node } = platform.mover('child')
    expect(painted).toMatchObject({ opacity: 0.5, transitionProperty: 'all' })
    expect(props['aria-hidden']).toBeUndefined()
    expect(nodeRef.current).toBe(node)
  })

  it('hides the view around the child from the screen reader while out, on a phone', () => {
    render(
      <MotionTarget nodeRef={createRef()} motion={{}} isHidden>
        <View data-testid="child" />
      </MotionTarget>
    )
    expect(platform.mover('child').props['aria-hidden']).toBe(
      platform.select({ web: undefined, native: true })
    )
  })

  it('gives the node to the ref of the child too, on the web', () => {
    const nodeRef = createRef<unknown>()
    const childRef = vi.fn()
    render(
      <MotionTarget nodeRef={nodeRef} motion={{}} isHidden={false}>
        <View data-testid="child" ref={childRef} />
      </MotionTarget>
    )
    expect(childRef).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
  })
})

describe('useWindowSize', () => {
  afterEach(() => platform.resizeWindow())

  it('is the size of the window, followed as it changes', () => {
    const { Probe, last } = probe(useWindowSize)
    render(<Probe />)
    expect(last()).toEqual(
      platform.select({ web: { width: 1024, height: 768 }, native: { width: 400, height: 800 } })
    )
    platform.resizeWindow({ width: 320, height: 640 })
    expect(last()).toEqual({ width: 320, height: 640 })
  })

  it('is nothing on a server, which has no window, on the web', () => {
    const { Probe, last } = probe(useWindowSize)
    platform.renderToString(<Probe />)
    expect(last()).toEqual(
      platform.select({ web: { width: 0, height: 0 }, native: { width: 400, height: 800 } })
    )
  })
})
