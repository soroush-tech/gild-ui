import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { darkTheme } from '@gild-ui/core/theme'
import { keyframes as rootKeyframes } from '..'
import { getStyleCache } from '../engine'
import { mountThemed } from '../testing/css'
import { styled } from '../styled'
import * as motion from '.'

// `@gild-ui/vue/motion`: the builders of the engine's motion package, its composables and the engine's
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
    'useMotionValue',
    'useSpringValue',
    'useToggle',
    'useTransformValue',
  ])('has the composable %s', (name) => {
    expect(motion[name as keyof typeof motion]).toBeTypeOf('function')
  })

  it("has the engine's keyframes, the root's", () => {
    expect(motion.keyframes).toBe(rootKeyframes)
  })

  it('animates a styled component: its @keyframes and its animation are written', () => {
    const fadeIn = motion.keyframes(
      { from: { opacity: 0 }, to: { opacity: 1 } },
      { label: 'motionEntry' }
    )
    const Box = styled('div')({
      ...motion.animation({ keyframes: fadeIn, duration: 200 }),
      ...motion.transition({ property: 'transform', duration: 150 }),
    })
    mountThemed(() => h(Box), darkTheme)
    const { css } = getStyleCache().extract()
    expect(css).toContain(`@keyframes ${fadeIn}`)
    expect(css).toContain(`animation-name:${fadeIn}`)
    expect(css).toContain('animation-duration:200ms')
    expect(css).toMatch(/transition:transform 150ms/)
  })

  it('flips a toggle with a composable', async () => {
    const Toggle = defineComponent(() => {
      const [isOn, flip] = motion.useToggle()
      return () => h('button', { onClick: flip }, isOn.value ? 'on' : 'off')
    })
    const wrapper = mount(Toggle)
    expect(wrapper.text()).toBe('off')
    await wrapper.find('button').trigger('click')
    expect(wrapper.text()).toBe('on')
  })
})
