import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  pressableShouldForwardProp,
  pressableStyles,
  pressableSystemProps,
  type PressableStyleProps,
} from './Pressable'

const theme = darkTheme as unknown as StyleTheme
const [base, feedback, focusVisible] = pressableStyles
const resolved: PressableStyleProps = {
  theme,
  feedback: 'none',
  color: 'primary',
  activeOpacity: 0.7,
  isDisabled: false,
}

describe('the styles of Pressable', () => {
  it('strips every native look and presses like a control', () => {
    expect(base).toMatchObject({
      margin: 0,
      padding: 0,
      border: 'none',
      backgroundColor: 'transparent',
      cursor: 'pointer',
      display: 'inline-flex',
      '&:disabled, &[aria-disabled="true"]': { cursor: 'not-allowed' },
    })
  })

  it('shows no feedback for none, or while disabled', () => {
    expect(feedback(resolved)).toEqual({})
    expect(feedback({ ...resolved, feedback: 'opacity', isDisabled: true })).toEqual({})
  })

  it('dims the content or tints the surface while held', () => {
    expect(feedback({ ...resolved, feedback: 'opacity', activeOpacity: 0.4 })).toEqual({
      '&:active': { opacity: 0.4 },
    })
    expect(feedback({ ...resolved, feedback: 'highlight', color: 'secondary' })).toEqual({
      '&:active': { backgroundColor: alpha(darkTheme.palette.secondary.main, 0.125) },
    })
  })

  it('shows a ring in the primary color on keyboard focus', () => {
    expect(focusVisible({ theme })).toEqual({
      '&:focus-visible': {
        outline: `2px solid ${darkTheme.palette.primary.main}`,
        outlineOffset: '2px',
      },
    })
  })

  it('keeps its own props from the element and takes the style props', () => {
    expect(pressableShouldForwardProp('feedback')).toBe(false)
    expect(pressableShouldForwardProp('activeOpacity')).toBe(false)
    expect(pressableShouldForwardProp('isDisabled')).toBe(false)
    expect(pressableShouldForwardProp('m')).toBe(false)
    expect(pressableShouldForwardProp('href')).toBe(true)
    expect(pressableSystemProps).toHaveLength(4)
  })
})
