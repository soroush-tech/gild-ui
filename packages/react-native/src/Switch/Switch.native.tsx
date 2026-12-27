import { transition } from '@umber-style/motion'
import { useLayoutTransition } from '@umber-style/motion/react-native/layout'
import { space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import type {
  SwitchColor,
  SwitchEdge,
  SwitchSize,
  SwitchVariant,
  SwitchShape,
} from '@gild-ui/shared/props/Switch'
import {
  SWITCH_TRACK_EDGE,
  switchColors,
  type SwitchFixed,
  type SwitchTheme,
  switchMarks,
  switchMetrics,
  switchRoundedCorners,
  type SwitchMetrics,
  switchShouldForwardProp,
} from '@gild-ui/shared/styles/Switch'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import type { SwitchProps } from '@gild-ui/react-core/Switch/Switch.types'
import { controlThumbShadow } from '../Paper/elevation'
import {
  changeEvent,
  controlLabelShouldForwardProp,
  controlLabelStyles,
  controlRootShouldForwardProp,
  controlRootStyles,
  useChecked,
} from '../Checkbox/selectionControl'
import { CheckMark, CrossMark } from '../Checkbox/marks'
import { namesMotion, useReducedMotion } from '../transition/motion'

// The phone's Switch, over the same props as the web's: a platform `Pressable`, a switch to the screen
// reader (`role="switch"`, `aria-checked`), a row of its track and its label, in the web's sizes and
// colors. A phone has no `<input>`: the Pressable is the element with the role, so the `data-*` and
// `aria-*` attributes and `slotProps.input`'s go to it, and its state is the component's - `checked`
// when given, else its own from `defaultChecked`. The thumb sits at the start of the track and moves to
// its end when checked, laid out by the track (so it follows `Direction` with no transform); `edge`
// pulls the switch to the start or the end. The marks and the thumb's shadow are drawn with views and
// the platform's shadow. The label is a `Text` in the field's text color, else the theme's. `id`
// reaches `onChange` as `event.target`. A phone has no `aria-describedby`, Enter key or focus ring.
// The thumb's move is animated by the platform, as a change of its frame (the layout transition of the
// motion driver, over the web's time), so it moves the way the track lays it out in either direction;
// the colours of the track and the thumb fade over the same time, as on the web. A user who asked for
// less motion sees both at once. `disableRipple` is accepted and not used, as on the web.

/** The time of the moves of a variant, the web's: the thumb's, and the fade of the colours. */
const moveTime = (variant: SwitchVariant) => (variant === 'inside' ? 300 : 150)

/** The fade of a part's colour, over the time of its variant. */
const colorFade = (variant: SwitchVariant) =>
  transition({ property: 'background-color', duration: moveTime(variant), easing: 'ease' })

/** What the parts of a switch read to draw it. */
interface PartProps extends SwitchFixed {
  theme: StyleTheme
  size: SwitchSize
  variant: SwitchVariant
  shape: SwitchShape
  color: SwitchColor
  bg?: keyof Theme['background']
  isChecked: boolean
}

/**
 * The corners of a switch's track and thumb: a pill and a circle, or a rounded switch's, from the theme's
 * radius (`defaults.borderRadius`, else `md`), as the web's.
 */
const cornersOf = ({ theme, variant, shape }: PartProps, metrics: SwitchMetrics) =>
  shape === 'rounded'
    ? switchRoundedCorners(
        Number.parseFloat(String(theme.radii[themeDefault(theme, 'borderRadius', 'md')])),
        metrics,
        variant
      )
    : { track: 9999, thumb: 9999 }

/** The colors of a switch - off, the controls' group; on, its palette color - on its surface or the theme's. */
const colorsOf = ({
  theme,
  color,
  bg,
  hasFixedThumb,
  hasFixedTrack,
}: Pick<PartProps, 'color' | 'bg' | 'hasFixedThumb' | 'hasFixedTrack'> & {
  theme: SwitchTheme & Pick<Theme, 'defaults'>
}) => switchColors(theme, color, bg ?? theme.defaults?.bg, { hasFixedThumb, hasFixedTrack })

/**
 * The edge of an unchecked track in a surface of its own, so it reads on the same surface: a border of
 * `control.track`, in the checked colour once checked, so the thumb stays where it is. None with no surface.
 */
const edgeOf = (colors: ReturnType<typeof colorsOf>, isChecked: boolean) =>
  colors.trackEdge === undefined
    ? {}
    : {
        borderWidth: SWITCH_TRACK_EDGE,
        borderColor: isChecked ? colors.checkedTrack : colors.trackEdge,
      }

const SwitchRoot = styled('button', {
  name: 'Switch',
  label: 'Switch',
  shouldForwardProp: controlRootShouldForwardProp(switchShouldForwardProp),
  systemProps: [space],
})<{
  color?: SwitchColor
  size: SwitchSize
  variant: SwitchVariant
  disabled: boolean
  edge: SwitchEdge
}>(controlRootStyles, ({ variant, edge }: { variant: SwitchVariant; edge?: SwitchEdge }) => ({
  ...(variant === 'outside' && {
    paddingTop: 4,
    paddingBottom: 4,
    paddingLeft: 8,
    paddingRight: 8,
  }),
  ...(edge === 'start' && { marginStart: -8 }),
  ...(edge === 'end' && { marginEnd: -8 }),
}))

// The track lays the thumb out: at its start, or at its end when checked. An outside track is the
// thumb's height, the pill drawn behind; an inside one is the pill.
const SwitchTrack = styled('div', { name: 'Switch', slot: 'track', label: 'SwitchTrack' })(
  namesMotion,
  (props: PartProps) => {
    const metrics = switchMetrics(props.size, props.variant)
    const { trackWidth, trackHeight, thumb } = metrics
    const colors = colorsOf(props)
    const layout = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: props.isChecked ? 'flex-end' : 'flex-start',
      flexShrink: 0,
      width: trackWidth,
    }
    if (props.variant === 'outside') return { ...layout, height: thumb }
    return {
      ...layout,
      height: trackHeight,
      borderRadius: cornersOf(props, metrics).track,
      backgroundColor: props.isChecked ? colors.checkedTrack : colors.track,
      ...edgeOf(colors, props.isChecked),
      ...colorFade(props.variant),
    }
  }
)

const SwitchPill = styled('div', { label: 'SwitchPill' })(namesMotion, (props: PartProps) => {
  const metrics = switchMetrics(props.size, props.variant)
  const { trackHeight, thumb } = metrics
  const colors = colorsOf(props)
  return {
    position: 'absolute',
    left: 0,
    right: 0,
    top: (thumb - trackHeight) / 2,
    height: trackHeight,
    borderRadius: cornersOf(props, metrics).track,
    backgroundColor: props.isChecked ? colors.checkedTrack : colors.track,
    ...edgeOf(colors, props.isChecked),
    ...colorFade(props.variant),
  }
})

const SwitchThumb = styled('div', { name: 'Switch', slot: 'thumb', label: 'SwitchThumb' })(
  namesMotion,
  (props: PartProps) => {
    const metrics = switchMetrics(props.size, props.variant)
    const { thumb, thumbStart } = metrics
    const colors = colorsOf(props)
    // An inside track lays the thumb out inside its edge: it keeps its place from the outer edge.
    const hasEdge = props.variant === 'inside' && colors.trackEdge !== undefined
    return {
      width: thumb,
      height: thumb,
      marginHorizontal: hasEdge ? thumbStart - SWITCH_TRACK_EDGE : thumbStart,
      borderRadius: cornersOf(props, metrics).thumb,
      backgroundColor: props.isChecked ? colors.checkedThumb : colors.thumb,
      alignItems: 'center',
      justifyContent: 'center',
      // No `overflow: 'hidden'`: iOS draws no shadow outside a view that clips, and a light thumb on a
      // light page is outlined by its shadow alone. Its marks fit inside it.
      zIndex: 1,
      ...controlThumbShadow(props.theme),
      ...colorFade(props.variant),
    }
  }
)

/**
 * A mark of an inside track, at its start or its end, centered across it and in the half of the track the
 * thumb leaves.
 */
const TrackMark = styled('div', {
  label: 'SwitchTrackMark',
  shouldForwardProp: (prop) => prop !== 'side' && prop !== 'inset' && prop !== 'width',
})(({ side, inset, width }: { side: 'start' | 'end'; inset: number; width: number }) => ({
  position: 'absolute',
  top: 0,
  bottom: 0,
  [side]: inset,
  width,
  alignItems: 'center',
  justifyContent: 'center',
}))

const SwitchLabel = styled('span', {
  name: 'Switch',
  slot: 'label',
  label: 'SwitchLabel',
  shouldForwardProp: controlLabelShouldForwardProp,
})(controlLabelStyles)

/**
 * @description A switch: its track and thumb, on or off, and its label. Its field's state comes from
 * the `FormControl` and `Form` around it.
 */
export function Switch({
  checked: checkedProp,
  defaultChecked = false,
  disabled: disabledProp,
  disableRipple: _disableRipple,
  color: colorProp,
  hasFixedThumb: hasFixedThumbProp,
  hasFixedTrack: hasFixedTrackProp,
  textColor: textColorProp,
  size: sizeProp,
  variant: variantProp,
  shape: shapeProp,
  marked = false,
  bg,
  edge = false,
  icon,
  checkedIcon,
  onChange,
  id: idProp,
  required: requiredProp,
  children,
  className,
  style,
  slotProps,
  // A phone has no `aria-describedby`: accepted and not used.
  'aria-describedby': _ariaDescribedby,
  'aria-labelledby': ariaLabelledby,
  ...rest
}: Readonly<SwitchProps>) {
  const theme = useTheme()
  // The `data-*` and `aria-*` attributes go to the Pressable, the element with the role; the style
  // props place it.
  const [attributes, spaceProps] = splitAttributes(rest)
  const fc = useFormControl({
    id: idProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    textColor: textColorProp,
  })
  const { id, disabled, size } = fc
  const dp = useDefaultProps('Switch')
  const color = colorProp ?? fc.color ?? dp.color ?? 'default'
  const hasFixedThumb = hasFixedThumbProp ?? dp.hasFixedThumb ?? false
  const hasFixedTrack = hasFixedTrackProp ?? dp.hasFixedTrack ?? false
  const variant = variantProp ?? themeDefault(theme, 'switchVariant', 'outside')
  const shape = shapeProp ?? dp.shape ?? 'pill'
  const [checked, setChecked] = useChecked(checkedProp, defaultChecked)
  const marks = switchMarks(marked, variant)
  const colors = colorsOf({ theme, color, bg, hasFixedThumb, hasFixedTrack })
  const { thumb, thumbStart } = switchMetrics(size, variant)
  const { style: _inputStyle, className: _inputClass, ...inputAttributes } = slotProps?.input ?? {}
  const part = { size, variant, shape, color, bg, hasFixedThumb, hasFixedTrack, isChecked: checked }
  // The platform animates the thumb's move from one end of the track to the other, a change of its
  // frame. Optional: an app with no motion driver sees it move at once, and is not warned.
  const isReduced = useReducedMotion()
  const thumbMove = useLayoutTransition({
    duration: isReduced ? 0 : moveTime(variant),
    easing: 'ease',
    isOptional: true,
    prop: 'layoutTransition',
  })

  const toggle = (press: object) => {
    const next = !checked
    setChecked(next)
    onChange?.(changeEvent(press, { checked: next, id }))
  }

  // outside + marked: the default marks in the thumb, unless the app gives its own icons.
  let thumbIcon = icon ?? (marks.thumb ? <CrossMark tone={colors.icon} side={thumb * 0.6} /> : null)
  if (checked)
    thumbIcon =
      checkedIcon ??
      (marks.thumb ? <CheckMark tone={colors.checkedIcon} side={thumb * 0.6} /> : null)

  return (
    <SwitchRoot
      role="switch"
      aria-checked={checked}
      aria-labelledby={ariaLabelledby ?? (children == null ? fc.labelId : undefined)}
      color={color}
      size={size}
      variant={variant}
      disabled={disabled}
      edge={edge}
      onClick={toggle}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...inputAttributes}
      {...attributes}
      {...spaceProps}
    >
      <SwitchTrack {...part} {...mergeOverrides(slotProps?.track)}>
        {variant === 'outside' && <SwitchPill {...part} />}
        {marks.track && (
          <>
            <TrackMark side="start" inset={thumbStart} width={thumb}>
              <CheckMark tone={colors.trackMark} side={thumb * 0.6} />
            </TrackMark>
            <TrackMark side="end" inset={thumbStart} width={thumb}>
              <CrossMark tone={colors.trackX} side={thumb * 0.6} />
            </TrackMark>
          </>
        )}
        <SwitchThumb {...part} {...thumbMove} {...mergeOverrides(slotProps?.thumb)}>
          {thumbIcon}
        </SwitchThumb>
      </SwitchTrack>
      {children != null && (
        <SwitchLabel
          tone={theme.text[fc.textColor ?? themeDefault(theme, 'textColor', 'initial')]}
          {...mergeOverrides(slotProps?.label)}
        >
          {children}
        </SwitchLabel>
      )}
    </SwitchRoot>
  )
}
