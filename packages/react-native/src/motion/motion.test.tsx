import { render, renderHook } from '@testing-library/react'
import { keyframes as rootKeyframes, styled } from '..'
import { configureWithAnimation } from '../testing/animation'
import { painted } from '#root/vitest.react-native'
import * as motion from '.'

// `@gild-ui/react-native/motion`: the builders of the engine's motion package, its hooks for phones
// (on the animation library, which `vitest.reanimated.ts` answers in the tests) and the binding's
// `keyframes`, so an app animates through Gild UI and never imports the engine.
describe('the motion entry', () => {
  it.each(['animation', 'animations', 'transition', 'transitions', 'spring', 'stagger'])(
    'has the builder %s',
    (name) => {
      expect(motion[name as keyof typeof motion]).toBeTypeOf('function')
    }
  )

  it.each([
    'useAnimate',
    'useInView',
    'useLayoutTransition',
    'useMotionValue',
    'useScrollProgress',
    'useSpringValue',
    'useTimelineProgress',
    'useToggle',
    'useTransformValue',
  ])('has the hook %s', (name) => {
    expect(motion[name as keyof typeof motion]).toBeTypeOf('function')
  })

  it("has the binding's keyframes, the root's", () => {
    expect(motion.keyframes).toBe(rootKeyframes)
  })

  it('gives the layout transition of the motion driver, with the timing it is given', () => {
    configureWithAnimation()
    const { result } = renderHook(() => motion.useLayoutTransition({ duration: 120, delay: 30 }))
    expect(result.current.layout).toMatchObject({
      duration: 120,
      easing: expect.any(Function),
      delay: 30,
    })
  })

  it("gives a styled component's animation and transition to the motion driver", () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    configureWithAnimation()
    const fadeIn = motion.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })
    const Box = styled('div')({
      ...motion.animation({ keyframes: fadeIn, duration: 200, reduce: 'none' }),
      ...motion.transition({ property: 'transform', duration: 150 }),
    })
    render(<Box data-testid="box" />)
    expect(painted('box')).toMatchObject({
      animationName: fadeIn,
      animationDuration: 200,
      transition: 'transform 150ms ease',
    })
    vi.restoreAllMocks()
  })

  it('holds a moving value in a shared value of the animation library', () => {
    let held: { value: number } | undefined
    const Probe = () => {
      held = motion.useMotionValue(4)
      return null
    }
    render(<Probe />)
    expect(held?.value).toBe(4)
  })
})
