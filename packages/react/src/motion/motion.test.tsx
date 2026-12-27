import { render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { keyframes as engineKeyframes } from '../entries/keyframes'
import styleCache from '../engine/styleCache'
import { styled } from '@gild-ui/react-core/style/styled'
import { ThemeProvider } from '../theme/ThemeProvider'
import * as motion from '.'

// `@gild-ui/react/motion`: the builders of the engine's motion package, its React hooks and the
// engine's `keyframes`, so an app animates through Gild UI and never imports the engine.
describe('the motion entry', () => {
  it.each(['animation', 'animations', 'transition', 'transitions', 'spring', 'stagger'])(
    'has the builder %s',
    (name) => {
      expect(motion[name as keyof typeof motion]).toBeTypeOf('function')
    }
  )

  it('has the easings, as CSS easing functions', () => {
    expect(motion.easeOut).toBe('cubic-bezier(0, 0, 0.58, 1)')
  })

  it.each([
    'useAnimate',
    'useInView',
    'useMotionValue',
    'useSpringValue',
    'useToggle',
    'useTransformValue',
  ])('has the hook %s', (name) => {
    expect(motion[name as keyof typeof motion]).toBeTypeOf('function')
  })

  it("has the engine's keyframes, the one of @gild-ui/react/keyframes", () => {
    expect(motion.keyframes).toBe(engineKeyframes)
  })

  it('animates a styled component: its @keyframes and its animation are written', () => {
    const fadeIn = motion.keyframes(
      { from: { opacity: 0 }, to: { opacity: 1 } },
      { label: 'motionEntry' }
    )
    const Box = styled('div')({
      ...motion.animation({ keyframes: fadeIn, duration: 200, easing: motion.easeOut }),
      ...motion.transition({ property: 'transform', duration: 150 }),
    })
    render(
      <ThemeProvider theme={darkTheme}>
        <Box data-testid="box" />
      </ThemeProvider>
    )
    const { css } = styleCache.extract()
    expect(css).toContain(`@keyframes ${fadeIn}`)
    expect(css).toContain(`animation-name:${fadeIn}`)
    expect(css).toContain('animation-duration:200ms')
    expect(css).toMatch(/transition:transform 150ms/)
  })
})
