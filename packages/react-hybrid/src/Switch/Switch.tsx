'use client'

import { useState, type ChangeEvent } from 'react'
import { space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import {
  switchClasses,
  switchMarks,
  switchMetrics,
  switchShouldForwardProp,
} from '@gild-ui/shared/styles/Switch'
import { BaseInline, BaseText, ControlRoot } from '../base'
import { controlLabelStyles, type ControlLabelStyleProps } from '../Checkbox/Checkbox.styles'
import { CheckMark, CrossMark, Mark } from '../Checkbox/marks'
import { REDUCED_MOTION_QUERY } from '@gild-ui/shared/styles/Transition'
import {
  useLayoutTransition,
  useMediaQuery,
  useTheme,
  type StyleTheme,
} from '../engine/styleEngine'
import { useFormControl } from '../FormControl/useFormControl'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides } from '../style/overrides'
import { namesMotion } from '../style/motion'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  switchColorsOf,
  switchMoveTime,
  switchPillStyles,
  switchRootStyles,
  switchThumbShadow,
  switchThumbStyles,
  switchTrackMarkStyles,
  switchTrackStyles,
  type SwitchPartProps,
  type SwitchRootStyleProps,
} from './Switch.styles'
import type { SwitchProps } from '@gild-ui/react-core/Switch/Switch.types'

// The parts read their props to draw, and give them no element.
const isPart = createShouldForwardProp([
  'size',
  'variant',
  'shape',
  'color',
  'bg',
  'hasFixedThumb',
  'hasFixedTrack',
  'isChecked',
  'side',
])

// The root keeps its look props off the element, but `disabled`, which the control reads.
const SwitchRoot = styled(ControlRoot, {
  name: 'Switch',
  label: 'Switch',
  shouldForwardProp: (prop, isAttribute) =>
    prop === 'disabled' || switchShouldForwardProp(prop, isAttribute),
  systemProps: systemParsers([space]),
})<SwitchRootStyleProps>(switchRootStyles)

const SwitchTrack = styled(BaseInline, {
  name: 'Switch',
  slot: 'track',
  label: 'SwitchTrack',
  shouldForwardProp: isPart,
})<SwitchPartProps>(namesMotion, switchTrackStyles)

const SwitchPill = styled(BaseInline, {
  label: 'SwitchPill',
  shouldForwardProp: isPart,
})<SwitchPartProps>(namesMotion, switchPillStyles)

const SwitchThumb = styled(BaseInline, {
  name: 'Switch',
  slot: 'thumb',
  label: 'SwitchThumb',
  shouldForwardProp: isPart,
})<SwitchPartProps>(namesMotion, switchThumbStyles, switchThumbShadow)

const TrackMark = styled(BaseInline, {
  label: 'SwitchTrackMark',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'markInset' && prop !== 'markWidth' && isPart(prop, isAttribute),
})<{
  side: 'start' | 'end'
  markInset: number
  markWidth: number
}>(switchTrackMarkStyles)

const SwitchLabel = styled(BaseText, {
  name: 'Switch',
  slot: 'label',
  label: 'SwitchLabel',
  shouldForwardProp: createShouldForwardProp(['textColor']),
})<ControlLabelStyleProps>(controlLabelStyles)

/**
 * A switch: its track and thumb, on or off, and its label. On the web a label around a hidden native
 * checkbox with the role of a switch, which holds the state; on a phone the platform's pressable with
 * the role of a switch. Inside a FormControl it takes the field's state. Its props are
 * `@gild-ui/react`'s.
 */
export function Switch({
  checked,
  defaultChecked,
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
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<SwitchProps>) {
  const theme = useTheme()
  // The `data-*` and `aria-*` attributes go to the element with the role (the input on the web, the
  // pressable on a phone); the style props place the root.
  const [attributes, spaceProps] = splitAttributes(rest)
  const fc = useFormControl({
    id: idProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    textColor: textColorProp,
  })
  const { id, disabled, required, size } = fc
  const dp = useDefaultProps('Switch')
  const color = colorProp ?? fc.color ?? dp.color ?? 'default'
  const fixed = {
    hasFixedThumb: hasFixedThumbProp ?? dp.hasFixedThumb ?? false,
    hasFixedTrack: hasFixedTrackProp ?? dp.hasFixedTrack ?? false,
  }
  const variant = variantProp ?? themeDefault(theme, 'switchVariant', 'outside')
  const shape = shapeProp ?? dp.shape ?? 'pill'
  // The state a phone draws and tells; the web's input keeps its own, which its selectors draw.
  const [own, setOwn] = useState(defaultChecked ?? false)
  const isChecked = checked ?? own
  const marks = switchMarks(marked, variant)
  // The colours of the marks, as functions of the theme of the styles: the web's follow a switch of themes.
  const paint =
    (part: 'icon' | 'checkedIcon' | 'trackMark' | 'trackX') => (styleTheme: StyleTheme) =>
      String(switchColorsOf(styleTheme, color, bg, fixed)[part])
  const { thumb, thumbStart } = switchMetrics(size, variant)
  // A mark is 0.6 of the thumb's side, in the thumb and on the track alike.
  const mark = thumb * 0.6
  const part = { size, variant, shape, color, bg, isChecked, ...fixed }
  // A phone animates the thumb's move from one end of the track to the other, a change of its frame, over
  // the web's time (none on the web, whose transform moves). Optional: an app with no motion driver sees
  // it move at once, and is not warned; nor does a user who asked for less motion.
  const isReduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const thumbMove = useLayoutTransition({
    duration: isReduced ? 0 : switchMoveTime(variant),
    easing: 'ease',
    isOptional: true,
  })
  // outside + marked: the default marks in the thumb, unless the app gives its own icons.
  const thumbIcon = icon ?? (marks.thumb ? <CrossMark tone={paint('icon')} side={mark} /> : null)
  const thumbCheckedIcon =
    checkedIcon ?? (marks.thumb ? <CheckMark tone={paint('checkedIcon')} side={mark} /> : null)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setOwn(event.target.checked)
    onChange?.(event)
  }

  return (
    <SwitchRoot
      type="checkbox"
      themeName="Switch"
      role="switch"
      checked={checked}
      defaultChecked={defaultChecked}
      isChecked={isChecked}
      disabled={disabled}
      required={required}
      id={id}
      color={color}
      {...fixed}
      size={size}
      variant={variant}
      shape={shape}
      edge={edge}
      labelledBy={children == null ? fc.labelId : undefined}
      inputProps={{
        ...slotProps?.input,
        ...attributes,
        'aria-describedby': ariaDescribedby ?? fc['aria-describedby'],
      }}
      onChange={handleChange}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <SwitchTrack
        {...part}
        {...mergeOverrides({ className: switchClasses.track }, slotProps?.track)}
      >
        {variant === 'outside' && <SwitchPill {...part} className="sw-pill" />}
        {marks.track && (
          <>
            <TrackMark
              side="start"
              markInset={thumbStart}
              markWidth={thumb}
              className={switchClasses.trackCheck}
            >
              <CheckMark tone={paint('trackMark')} side={mark} />
            </TrackMark>
            <TrackMark
              side="end"
              markInset={thumbStart}
              markWidth={thumb}
              className={switchClasses.trackX}
            >
              <CrossMark tone={paint('trackX')} side={mark} />
            </TrackMark>
          </>
        )}
        <SwitchThumb
          {...part}
          {...thumbMove}
          {...mergeOverrides({ className: switchClasses.thumb }, slotProps?.thumb)}
        >
          {thumbIcon != null && (
            <Mark className={switchClasses.icon} isShown={!isChecked}>
              {thumbIcon}
            </Mark>
          )}
          {thumbCheckedIcon != null && (
            <Mark className={switchClasses.checkedIcon} isShown={isChecked}>
              {thumbCheckedIcon}
            </Mark>
          )}
        </SwitchThumb>
      </SwitchTrack>
      {children != null && (
        <SwitchLabel textColor={fc.textColor} {...mergeOverrides(slotProps?.label)}>
          {children}
        </SwitchLabel>
      )}
    </SwitchRoot>
  )
}
