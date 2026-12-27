import { themeDefault } from '@gild-ui/core/theme'
import type {
  LinearProgressColor,
  LinearProgressEasing,
  LinearProgressVariant,
} from '@gild-ui/shared/props/LinearProgress'
import {
  LINEAR_PROGRESS_THICKNESS,
  linearProgressBarSteps,
  linearProgressDotsSteps,
  linearProgressSecondaryBarSteps,
} from '@gild-ui/shared/styles/LinearProgress'
import type { LivePercent, Percent } from '../base'
import { byLeftSide } from '../base/leftSide'
import {
  animation,
  keyframes,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { splitLengths } from '../style/lengths'

// The bars move by a transform alone, and the dots of a buffer by a transform of their band: the steps
// of the web's.
const indeterminateBar1 = keyframes(linearProgressBarSteps)

const indeterminateBar2 = keyframes(linearProgressSecondaryBarSteps)

// The dotted edge of a buffer moves on the web alone: a phone draws it as the track.
const bufferDots = keyframes(linearProgressDotsSteps)

const travel = keyframes({
  '0%': { transform: 'translateX(0%)' },
  '100%': { transform: 'translateX(100%)' },
})

/** What the styles of a part read: the colour of its paint on a phone, and its own props. */
export interface LinearProgressPartProps {
  /** The colour of the bar, as a real value: a phone's paint. The web's is `currentColor`. */
  tone: string
  variant?: LinearProgressVariant
  easing?: LinearProgressEasing
  /** The bar follows its value at once: no transition. */
  disableTransition?: boolean
  buffer?: boolean
  /**
   * The value or the buffer, in percent of the track: a live value on the web, so a part is one class
   * whatever the value is; the percentage on a phone.
   */
  percent?: LivePercent
  isCopy?: boolean
}

/** The props of a part that only its styles read. */
export const linearProgressPartShouldForwardProp = (prop: string) =>
  !['tone', 'variant', 'easing', 'disableTransition', 'buffer', 'percent', 'isCopy'].includes(prop)

type PartStyle = SharedStyleFunction<StyleTheme, LinearProgressPartProps>

/** Over the whole track. */
const fill = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const

/** Along the whole height of the track, from its start. */
const band = { position: 'absolute', top: 0, bottom: 0, left: 0 } as const

/**
 * The parts animate a style of their props: naming a motion key in a style of each lets a phone's binding
 * make its view an animated one from the first render.
 */
export const linearProgressPartMotion: SharedStyleObject = {
  native: transition({ property: 'none', duration: 0 }),
}

/** The track behind the bars: the controls' track, as a Switch that is off, whatever the colour. */
export const linearProgressTrackStyles: PartStyle = ({ theme }) => ({
  ...fill,
  backgroundColor: theme.control.track,
})

/**
 * The dotted, moving edge of a buffer on the web, in place of the track, in the controls' track; the track
 * on a phone.
 */
export const linearProgressDashStyles: PartStyle = ({ theme }) => ({
  ...fill,
  web: {
    // Past the end by the 200px its dots run back.
    right: '-200px',
    backgroundImage: `radial-gradient(${theme.control.track} 0%, ${theme.control.track} 16%, transparent 42%)`,
    backgroundSize: '10px 10px',
    backgroundPosition: '0 -23px',
    ...animation({
      keyframes: bufferDots,
      duration: 3000,
      easing: 'linear',
      iterations: 'infinite',
      reduce: 'none',
    }),
  },
  native: { backgroundColor: theme.control.track },
})

/**
 * A bar of a value, as wide as the track, eased by a transform alone, which lays nothing out again on a
 * frame: on the web shifted back by what it does not show; on a phone scaled to its percentage from the
 * track's start edge - the side a `left` is laid out from, the right in a right-to-left app that swaps
 * left and right (`byLeftSide`), as a bar of its width grew. With `disableTransition` it follows the value
 * at once.
 */
const valueBar = (
  percent: LivePercent,
  easing: LinearProgressEasing,
  tone: string,
  disableTransition?: boolean
) =>
  ({
    ...band,
    width: '100%',
    ...(!disableTransition && transition({ property: 'transform', duration: 400, easing })),
    web: {
      backgroundColor: 'currentColor',
      transform: `translateX(calc(${percent} - 100%))`,
    },
    native: {
      backgroundColor: tone,
      transformOrigin: byLeftSide('left', 'right'),
      // A phone's percent is the percentage itself (`useLivePercent`), never a live value. The list of
      // transforms is a phone's own, so it is in this part; the web keeps its text in its own.
      transform: [{ scaleX: Number.parseFloat(percent as Percent) / 100 }],
    },
  }) satisfies SharedStyleObject

/** A bar as wide as the track that runs along it, again and again. */
const runningBar = (running: SharedStyleObject, tone: string) =>
  ({
    ...band,
    width: '100%',
    ...running,
    web: { backgroundColor: 'currentColor' },
    native: { backgroundColor: tone },
  }) satisfies SharedStyleObject

/** The bar: of the value while determinate, else running along the track. */
export const linearProgressBarStyles: PartStyle = ({
  variant,
  easing = 'linear',
  disableTransition,
  percent = '0%',
  tone,
}) =>
  variant === 'determinate'
    ? valueBar(percent, easing, tone, disableTransition)
    : runningBar(
        animation({
          keyframes: indeterminateBar1,
          duration: 2100,
          easing: 'cubic-bezier(0.65, 0.815, 0.735, 0.395)',
          iterations: 'infinite',
          reduce: 'none',
        }),
        tone
      )

/** The second bar: of the buffer, faint, with `buffer`; else running along the track after the first. */
export const linearProgressSecondaryBarStyles: PartStyle = ({
  buffer,
  easing = 'linear',
  disableTransition,
  percent = '0%',
  tone,
}) =>
  buffer
    ? { ...valueBar(percent, easing, tone, disableTransition), opacity: 0.4 }
    : runningBar(
        animation({
          keyframes: indeterminateBar2,
          duration: 2100,
          easing: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
          delay: 1150,
          iterations: 'infinite',
          reduce: 'none',
        }),
        tone
      )

// The carrier of a spinning value: two segments a track apart, moved a track along, so the copy comes in
// at the start as the first leaves at the end.
export const linearProgressTravelerStyles: SharedStyleFunction<
  StyleTheme,
  Pick<LinearProgressPartProps, 'easing'>
> = ({ easing = 'linear' }) => ({
  ...fill,
  ...animation({
    keyframes: travel,
    duration: 1400,
    easing,
    iterations: 'infinite',
    reduce: 'none',
  }),
})

/** A segment of the length of the value, or its copy a track before it. */
export const linearProgressSegmentStyles: PartStyle = ({ percent = '0%', isCopy, tone }) => ({
  ...band,
  left: isCopy ? '-100%' : 0,
  width: percent,
  web: { backgroundColor: 'currentColor' },
  native: { backgroundColor: tone },
})

/** What the styles of the root read. */
export interface LinearProgressStyleProps {
  color?: LinearProgressColor
  variant?: LinearProgressVariant
  thickness?: number | string
  round?: boolean
}

type RootStyle = SharedStyleFunction<StyleTheme, LinearProgressStyleProps>

/** A box as wide as its container, which clips the bars; a block on the web. */
const baseStyle: SharedStyleObject = {
  position: 'relative',
  overflow: 'hidden',
  width: '100%',
  web: { display: 'block' },
}

const thicknessStyle: RootStyle = ({ thickness = LINEAR_PROGRESS_THICKNESS }) => {
  const { shared, web } = splitLengths({ height: thickness })
  return { ...shared, web }
}

/** The colour of the palette, as the CSS `color` the parts' `currentColor` reads, on the web. */
const colorStyle: RootStyle = ({ color: colorProp, theme }) => {
  const color = colorProp ?? themeDefault(theme, 'color', 'primary')
  return color === 'inherit' ? null : { web: { color: theme.palette[color].main } }
}

// A query runs the indeterminate bars backwards: the whole bar is turned.
const directionStyle: RootStyle = ({ variant = 'indeterminate' }) =>
  variant === 'query' ? { transform: 'rotate(180deg)' } : null

// Pill corners; the root clips the bars to them.
const roundStyle: RootStyle = ({ round }) => (round ? { borderRadius: 9999 } : null)

/** The styles of the root, in the order they are written. */
export const linearProgressStyles = [
  baseStyle,
  thicknessStyle,
  colorStyle,
  directionStyle,
  roundStyle,
] as const
