import { act } from '@testing-library/react'
import { animationOf } from '#root/test/animation'
import { probe } from '#root/test/probe'
import { renderThemed } from '#root/test/render'
import { configureWithMotion } from '#root/test/transition'
import { BaseView } from '../base'
import { keyframes as rootKeyframes, styled } from '..'
import * as motion from '.'

// `@gild-ui/react-hybrid/motion`: the builders of the engine's motion package, its hooks of one shape on
// both platforms (the web's binding in the web run; on a phone the animation library, which
// `@gild-ui/react-native`'s `vitest.reanimated.ts` answers) and the engine's `keyframes`, so an app
// animates through Gild UI and never imports the engine.
describe('the motion entry', () => {
  it.each(['animation', 'animations', 'transition', 'transitions', 'spring', 'stagger'])(
    'has the builder %s',
    (name) => {
      expect(motion).toHaveProperty(name, expect.any(Function))
    }
  )

  it.each([
    'useAnimate',
    'useInView',
    'useMotionValue',
    'useScrollProgress',
    'useSpringValue',
    'useTimelineProgress',
    'useToggle',
    'useTransformValue',
  ])('has the hook %s', (name) => {
    expect(motion).toHaveProperty(name, expect.any(Function))
  })

  it("has the engine's keyframes, the root's", () => {
    expect(motion.keyframes).toBe(rootKeyframes)
  })

  it('gives each hook the same shape on both platforms', () => {
    const { Probe, last } = probe(() => {
      const value = motion.useMotionValue(4)
      const scroll = motion.useScrollProgress()
      return {
        value,
        percent: motion.useMotionValue('10%'),
        spring: motion.useSpringValue(value, { stiffness: 100, damping: 10, mass: 1 }),
        doubled: motion.useTransformValue(function () {
          'worklet'
          return value.get() * 2
        }),
        animate: motion.useAnimate(),
        inView: motion.useInView(),
        scroll,
        timeline: motion.useTimelineProgress(motion.view(), scroll),
        toggle: motion.useToggle(),
      }
    })
    renderThemed(<Probe />)
    const hooks = last()!
    expect(hooks.value.get()).toBe(4)
    expect(hooks.percent.get()).toBe('10%')
    expect(hooks.spring.get()).toBe(4)
    expect(hooks.doubled.get()).toBe(8)
    // A ref of the element to measure: the web's callback, a phone's ref of the animation library.
    expect(hooks.inView).toMatchObject({ isInView: false, props: { ref: expect.anything() } })
    expect(hooks.scroll).toMatchObject({ axis: 'vertical', onScroll: expect.any(Function) })
    expect([hooks.scroll.offset.get(), hooks.scroll.progress.get()]).toEqual([0, 0])
    expect(hooks.timeline.progress.get()).toBe(0)
    expect(hooks.timeline.props.ref).toBeDefined()
    expect(hooks.toggle[0]).toBe(false)
    act(() => {
      hooks.value.set(8)
    })
    expect(hooks.value.get()).toBe(8)
    const controls = hooks.animate(hooks.value, 20, { duration: 0 })
    expect(controls).toEqual({ stop: expect.any(Function), finished: expect.any(Promise) })
    controls.stop()
  })

  it("draws a styled component's animation with the entry's keyframes and animation()", () => {
    configureWithMotion()
    const fadeIn = motion.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })
    const Box = styled(BaseView)({
      ...motion.animation({ keyframes: fadeIn, duration: 200, easing: 'linear', reduce: 'none' }),
    })
    renderThemed(<Box data-testid="box" />)
    expect(animationOf('box')).toBe(`${fadeIn} 0.2s linear 1`)
  })
})
