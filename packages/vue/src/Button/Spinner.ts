import { animation } from '@umber-style/motion'
import { defineComponent, h } from 'vue'
import { keyframes, styled } from '../styled'

const VIEWBOX = 44
const THICKNESS = 3.6
const RADIUS = (VIEWBOX - THICKNESS * 2) / 2

const rotate = keyframes({
  '0%': { transform: 'rotate(0deg)' },
  '100%': { transform: 'rotate(360deg)' },
})

const dash = keyframes({
  '0%': { strokeDasharray: '1px, 200px', strokeDashoffset: '0px' },
  '50%': { strokeDasharray: '100px, 200px', strokeDashoffset: '-15px' },
  '100%': { strokeDasharray: '100px, 200px', strokeDashoffset: '-125px' },
})

// The indeterminate spinner of a loading button: the markup and the styles of `CircularProgress` of
// `@gild-ui/react` at 16px in the color of the text, under the same theme names.
const SpinnerRoot = styled('span', { name: 'CircularProgress', label: 'CircularProgress' })({
  display: 'inline-flex',
  width: 16,
  height: 16,
  flexShrink: 0,
  verticalAlign: 'middle',
  ...animation({
    keyframes: rotate,
    duration: 1400,
    easing: 'linear',
    iterations: 'infinite',
    reduce: 'none',
  }),
})

const SpinnerCircle = styled('circle', {
  name: 'CircularProgress',
  slot: 'circle',
  label: 'CircularProgressCircle',
})({
  fill: 'none',
  stroke: 'currentColor',
  strokeDasharray: '80px, 200px',
  strokeDashoffset: '0px',
  ...animation({
    keyframes: dash,
    duration: 1400,
    easing: 'ease-in-out',
    iterations: 'infinite',
    reduce: 'none',
  }),
})

export const Spinner = defineComponent(
  () => () =>
    h(SpinnerRoot, { role: 'progressbar', 'aria-label': 'Loading' }, () =>
      h(
        'svg',
        {
          viewBox: `0 0 ${VIEWBOX} ${VIEWBOX}`,
          width: '100%',
          height: '100%',
          'aria-hidden': 'true',
        },
        [
          h(SpinnerCircle, {
            cx: VIEWBOX / 2,
            cy: VIEWBOX / 2,
            r: RADIUS,
            'stroke-width': THICKNESS,
          }),
        ]
      )
    )
)
