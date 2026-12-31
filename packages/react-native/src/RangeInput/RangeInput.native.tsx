import { useId, useRef, useState, type ReactNode } from 'react'
import type { ViewProps } from 'react-native'
import { alpha } from '@umber-style/react-native'
import {
  findClosest,
  getKeyValue,
  getValueAtPoint,
  isRangeMarkActive,
  moveThumb,
  normalizeValues,
  rangeInputRailThickness,
  rangeInputShouldForwardProp,
  rangeInputSystemProps,
  valueToPercent,
  areValuesEqual,
} from '@gild-ui/shared/styles/RangeInput'
import type { RangeInputOrientation } from '@gild-ui/shared/props/RangeInput'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { ariaAttributesOf, resolveRangeInput } from '@gild-ui/shared/logic/RangeInput'
import { clamp } from '@gild-ui/core/utils'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { controlThumbShadow } from '../Paper/elevation'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useFormControl } from '@gild-ui/react-core/FormControl/useFormControl'
import type { RangeInputProps } from '@gild-ui/react-core/RangeInput/RangeInput.types'

// The phone's RangeInput, over the same props as the web's: a view as long as its room - and, along a
// column, 12rem high - with a rail, a track, the marks and their labels, and a round thumb for each
// value, drawn from the start edge (from the bottom when vertical). A finger presses and drags through
// the gesture responder of the root, which takes the nearest thumb and keeps it until it lifts. To the
// screen reader each thumb is an adjustable element - its value the scaled value, its name
// `getAriaLabel` or `aria-label` - which the increment and decrement actions step as the web's arrow
// keys do. The values, the steps, the marks and the thumbs' passing are the web's (`@gild-ui/shared`).

type Orientation = RangeInputOrientation

/** What the platform's views take that the web's elements do not: the touch, the layout, the screen reader. */
type NativeProps = Pick<
  ViewProps,
  | 'pointerEvents'
  | 'onLayout'
  | 'accessible'
  | 'accessibilityRole'
  | 'accessibilityActions'
  | 'onAccessibilityAction'
  | 'onStartShouldSetResponder'
  | 'onMoveShouldSetResponder'
  | 'onResponderTerminationRequest'
  | 'onResponderGrant'
  | 'onResponderMove'
  | 'onResponderRelease'
  | 'onResponderTerminate'
>

interface AxisStyle extends NativeProps {
  sizeToken: keyof Theme['sizes']
  orientation: Orientation
}

const axisProps = new Set([
  'sizeToken',
  'orientation',
  'color',
  'isInverted',
  'isActive',
  'percent',
  'from',
  'span',
  'isLifted',
])
const isViewProp = (prop: string) => !axisProps.has(prop)

const RangeInputRoot = styled('div', {
  name: 'RangeInput',
  label: 'RangeInput',
  shouldForwardProp: (prop: string) => rangeInputShouldForwardProp(prop) && isViewProp(prop),
  systemProps: rangeInputSystemProps,
})<AxisStyle & { isDisabled: boolean }>(({ theme, sizeToken, orientation, isDisabled }) => {
  const thumb = lengthInPoints(theme.icon[sizeToken])
  return {
    position: 'relative',
    // The thumbs hang half their width over the ends; this room keeps them inside the layout.
    ...(orientation === 'vertical'
      ? { width: thumb, height: '12rem', marginVertical: thumb / 2 }
      : { alignSelf: 'stretch', height: thumb, marginHorizontal: thumb / 2 }),
    ...(isDisabled ? { opacity: 0.5 } : {}),
  }
})

// A line along the axis, across its middle: the rail, or the track over a part of it.
const line = (
  theme: StyleTheme,
  { sizeToken, orientation }: AxisStyle,
  from: string,
  span: string
) => {
  const thickness = lengthInPoints(rangeInputRailThickness(theme, sizeToken))
  return orientation === 'vertical'
    ? { bottom: from, height: span, start: '50%', width: thickness, marginStart: -thickness / 2 }
    : { start: from, width: span, top: '50%', height: thickness, marginTop: -thickness / 2 }
}

interface LineStyle extends AxisStyle {
  color: keyof Theme['palette']
  isInverted: boolean
  from: number
  span: number
}

const RangeInputRail = styled('div', {
  name: 'RangeInput',
  slot: 'rail',
  label: 'RangeInputRail',
  shouldForwardProp: isViewProp,
})<Omit<LineStyle, 'from' | 'span'>>(({ theme, color, isInverted, ...axis }) => ({
  position: 'absolute',
  borderRadius: theme.radii.sm,
  // Inverted, the rail is the line and the track the gap between the thumbs. Unfilled, it is the
  // controls' track, as a Switch that is off.
  backgroundColor: isInverted ? theme.palette[color].main : theme.control.track,
  ...line(theme, axis, '0%', '100%'),
}))

const RangeInputTrack = styled('div', {
  name: 'RangeInput',
  slot: 'track',
  label: 'RangeInputTrack',
  shouldForwardProp: isViewProp,
})<LineStyle>(({ theme, color, isInverted, from, span, ...axis }) => ({
  position: 'absolute',
  borderRadius: theme.radii.sm,
  backgroundColor: isInverted ? theme.control.track : theme.palette[color].main,
  ...line(theme, axis, `${from}%`, `${span}%`),
}))

interface MarkStyle extends AxisStyle {
  color: keyof Theme['palette']
  isActive: boolean
  percent: number
}

const RangeInputMark = styled('div', {
  name: 'RangeInput',
  slot: 'mark',
  label: 'RangeInputMark',
  shouldForwardProp: isViewProp,
})<MarkStyle>(({ theme, sizeToken, orientation, color, isActive, percent }) => {
  const thickness = lengthInPoints(rangeInputRailThickness(theme, sizeToken))
  return {
    position: 'absolute',
    opacity: isActive ? 0.5 : 1,
    backgroundColor: isActive ? theme.palette[color].contrastText : theme.text.disabled,
    ...(orientation === 'vertical'
      ? {
          bottom: `${percent}%`,
          start: '50%',
          width: thickness,
          height: 2,
          marginStart: -thickness / 2,
          marginBottom: -1,
        }
      : {
          start: `${percent}%`,
          top: '50%',
          width: 2,
          height: thickness,
          marginTop: -thickness / 2,
          marginStart: -1,
        }),
  }
})

// A mark's label, centered under it (beside it when vertical) in a box three thumbs wide.
const RangeInputMarkLabel = styled('span', {
  name: 'RangeInput',
  slot: 'markLabel',
  label: 'RangeInputMarkLabel',
  shouldForwardProp: isViewProp,
})<AxisStyle & { percent: number }>(({ theme, sizeToken, orientation, percent }) => {
  const thumb = lengthInPoints(theme.icon[sizeToken])
  return {
    position: 'absolute',
    fontSize: theme.fontSizes[0],
    color: theme.text.secondary,
    ...(orientation === 'vertical'
      ? { bottom: `${percent}%`, start: '50%', marginStart: thumb, marginBottom: -thumb / 4 }
      : {
          start: `${percent}%`,
          top: '50%',
          marginTop: thumb / 2,
          width: thumb * 3,
          marginStart: -thumb * 1.5,
          textAlign: 'center',
        }),
  }
})

interface ThumbStyle extends AxisStyle {
  color: keyof Theme['palette']
  percent: number
  isActive: boolean
  /** The thumb that was used last is over the others. */
  isLifted: boolean
}

const RangeInputThumb = styled('div', {
  name: 'RangeInput',
  slot: 'thumb',
  label: 'RangeInputThumb',
  shouldForwardProp: isViewProp,
})<ThumbStyle>(({ theme, sizeToken, orientation, color, percent, isActive, isLifted }) => {
  const thumb = lengthInPoints(theme.icon[sizeToken])
  const main = theme.palette[color].main
  return {
    position: 'absolute',
    width: thumb,
    height: thumb,
    borderRadius: thumb / 2,
    backgroundColor: main,
    // Its value label is laid out from a row, centred on it. In a column the layout engine (Yoga) keeps
    // an absolute child no wider than the column: the label was as narrow as the thumb's inside, its
    // padding took all of it, and its number had no room. From a row it is as wide as its text.
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    // The ring of the pressed thumb: the web's shadow, as a border of its tint.
    ...(isActive ? { borderWidth: theme.space[1], borderColor: alpha(main, 0.2) } : {}),
    // A Switch's thumb's shadow; no `overflow: 'hidden'`, which iOS draws no shadow round.
    ...controlThumbShadow(theme),
    ...(isLifted ? { zIndex: 1 } : {}),
    ...(orientation === 'vertical'
      ? { bottom: `${percent}%`, start: '50%', marginStart: -thumb / 2, marginBottom: -thumb / 2 }
      : { start: `${percent}%`, top: '50%', marginTop: -thumb / 2, marginStart: -thumb / 2 }),
  }
})

const RangeInputValueLabel = styled('div', {
  name: 'RangeInput',
  slot: 'valueLabel',
  label: 'RangeInputValueLabel',
  shouldForwardProp: isViewProp,
})(
  ({
    theme,
    color,
    orientation,
  }: {
    theme: StyleTheme
    color: keyof Theme['palette']
    orientation: Orientation
  }) => ({
    position: 'absolute',
    paddingVertical: theme.space[0.25],
    paddingHorizontal: theme.space[1],
    borderRadius: theme.radii.sm,
    backgroundColor: theme.palette[color].main,
    // Centred on the thumb by the thumb's row (`justifyContent` across it, `alignItems` down it).
    ...(orientation === 'vertical'
      ? { start: '100%', marginStart: theme.space[1] }
      : { bottom: '100%', marginBottom: theme.space[1] }),
  })
)

const ValueLabelText = styled('span', {
  name: 'RangeInput',
  label: 'RangeInputValueLabelText',
  shouldForwardProp: isViewProp,
})(({ theme, color }: { theme: StyleTheme; color: keyof Theme['palette'] }) => ({
  fontSize: theme.fontSizes[0],
  color: theme.palette[color].contrastText,
}))

// A view at the start edge, which says by where it lays out whether the slider runs right to left.
const Origin = styled('div', { name: 'RangeInput', label: 'RangeInputOrigin' })<NativeProps>({
  position: 'absolute',
  start: 0,
  top: 0,
  width: 0,
  height: 0,
})

// No thumb pressed; none used yet.
const NONE = -1

interface Layout {
  width: number
  height: number
}
interface LayoutEvent {
  nativeEvent: { layout: Layout & { x: number } }
}
interface TouchEvent {
  nativeEvent: { locationX: number; locationY: number }
}
interface AccessibilityActionEvent {
  nativeEvent: { actionName: string }
}

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number'

/**
 * @description A slider: one value on a range, or two or more thumbs for a range of values,
 * pressed and dragged by a finger, and stepped by the screen reader's actions on each thumb. Marks,
 * a value label, a vertical layout and a track drawn or not or inverted. In a `FormControl` it takes
 * the field's size, color, error and disabled state, and its `FormLabel` names each thumb.
 */
export function RangeInput({
  value: valueProp,
  defaultValue,
  onChange,
  onChangeCommitted,
  min: minProp,
  max: maxProp,
  step: stepProp,
  shiftStep: shiftStepProp,
  marks: marksProp,
  orientation: orientationProp,
  track: trackProp,
  scale = (entry: number) => entry,
  valueLabel: valueLabelProp,
  formatValueLabel,
  getAriaLabel,
  getAriaValueText,
  shouldSwapThumbs: shouldSwapProp,
  size: sizeProp,
  color: colorProp,
  disabled: disabledProp,
  error: errorProp,
  name,
  id: idProp,
  className,
  style,
  slotProps,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...others
}: Readonly<RangeInputProps>) {
  const dp = useDefaultProps('RangeInput')
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    size: sizeProp ?? dp.size,
    color: colorProp ?? dp.color,
  })
  // The `aria-*` attributes go to every thumb, each adjustable; the `data-*` ones (`data-testid` is its
  // `testID`) to the first. The style props and `style` stay on the root.
  const [attributes, rest] = splitAttributes(others)
  const ariaAttributes = ariaAttributesOf(attributes)
  const {
    min,
    max,
    color,
    step,
    shiftStep,
    orientation,
    track,
    valueLabel,
    shouldSwapThumbs,
    marks,
  } = resolveRangeInput(
    {
      step: stepProp,
      shiftStep: shiftStepProp,
      orientation: orientationProp,
      track: trackProp,
      valueLabel: valueLabelProp,
      shouldSwapThumbs: shouldSwapProp,
      marks: marksProp,
      min: minProp,
      max: maxProp,
    },
    dp,
    fc
  )

  const [state, setState] = useState<number | readonly number[]>(defaultValue ?? min)
  const value = valueProp ?? state
  const isRange = typeof value !== 'number'
  const values = normalizeValues(value, min, max)
  const [active, setActive] = useState(NONE)
  const [lastUsed, setLastUsed] = useState(NONE)
  // The room the slider lays out in, and whether its start edge is on the right.
  const box = useRef<Layout>({ width: 0, height: 0 })
  const [isRtl, setRtl] = useState(false)
  // The thumb a drag holds, and what was last told, so a release with no move commits what it began with.
  const held = useRef(NONE)
  const lastChanged = useRef<number | number[]>(0)
  const isInteractive = !fc.disabled

  const toOutput = (list: readonly number[]) => (isRange ? [...list] : list[0])

  const tell = (event: unknown, list: number[], index: number) => {
    const next = toOutput(list)
    setState(next)
    if (areValuesEqual(list, values)) return
    lastChanged.current = next
    // As on the web, the event's `target` is the slider's value and name, as a form library reads it.
    onChange?.(
      { ...(event as object), target: { value: next, name } } as unknown as Event,
      next,
      index
    )
  }

  // The value under the finger, and the thumb that takes it: the nearest on a press, the held one on a drag.
  const moveTo = (event: TouchEvent, index: number) => {
    const { width, height } = box.current
    const target = getValueAtPoint({
      x: event.nativeEvent.locationX,
      y: event.nativeEvent.locationY,
      rect: { left: 0, bottom: height, width, height },
      orientation,
      isRtl,
      min,
      max,
      step,
      marks,
    })
    if (target === null) return
    const moved = moveThumb(
      values,
      index === NONE ? findClosest(values, target, lastUsed) : index,
      target,
      shouldSwapThumbs
    )
    held.current = moved.index
    setActive(moved.index)
    setLastUsed(moved.index)
    tell(event, moved.values, moved.index)
  }

  const release = (event: unknown) => {
    held.current = NONE
    setActive(NONE)
    onChangeCommitted?.(event as Event, lastChanged.current)
  }

  // The screen reader's actions move a thumb as the web's arrow keys do, and commit at once.
  const act = (index: number, event: AccessibilityActionEvent) => {
    const next = getKeyValue({
      key: event.nativeEvent.actionName === 'increment' ? 'ArrowUp' : 'ArrowDown',
      shiftKey: false,
      value: values[index],
      step,
      shiftStep,
      min,
      max,
      isRtl: false,
      marks,
    })
    if (next === null) return
    const moved = moveThumb(values, index, clamp(next, min, max), shouldSwapThumbs)
    setLastUsed(moved.index)
    tell(event, moved.values, moved.index)
    onChangeCommitted?.(event as unknown as Event, toOutput(moved.values))
  }

  const axis = { sizeToken: fc.size, orientation }
  const trackStart = valueToPercent(isRange ? values[0] : min, min, max)
  const trackEnd = valueToPercent(values.at(-1)!, min, max)
  const isInverted = track === 'inverted'
  // A thumb has no identity but its place among the thumbs: its key is its place under this slider's id.
  const baseId = useId()
  const thumbKeys = values.map((_, position) => `${baseId}-${position}`)

  return (
    <RangeInputRoot
      isDisabled={fc.disabled}
      {...axis}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
      onLayout={(event: LayoutEvent) => {
        box.current = event.nativeEvent.layout
      }}
      onStartShouldSetResponder={() => isInteractive}
      onMoveShouldSetResponder={() => isInteractive}
      // A drag keeps the finger: a scroll around the slider does not take it over.
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event: TouchEvent) => {
        lastChanged.current = toOutput(values)
        moveTo(event, NONE)
      }}
      onResponderMove={(event: TouchEvent) => moveTo(event, held.current)}
      onResponderRelease={release}
      onResponderTerminate={release}
    >
      <Origin
        aria-hidden
        pointerEvents="none"
        onLayout={(event: LayoutEvent) => setRtl(event.nativeEvent.layout.x > 0)}
      />
      <RangeInputRail
        color={color}
        isInverted={isInverted}
        pointerEvents="none"
        {...axis}
        {...mergeOverrides(slotProps?.rail)}
      />
      {track !== false && (
        <RangeInputTrack
          color={color}
          isInverted={isInverted}
          from={trackStart}
          span={trackEnd - trackStart}
          pointerEvents="none"
          {...axis}
          {...mergeOverrides(slotProps?.track)}
        />
      )}
      {marks
        .filter((mark) => mark.value >= min && mark.value <= max)
        .flatMap((mark) => {
          const percent = valueToPercent(mark.value, min, max)
          return [
            <RangeInputMark
              key={`mark-${mark.value}`}
              color={color}
              isActive={isRangeMarkActive(mark.value, values, { track, isRange })}
              percent={percent}
              pointerEvents="none"
              {...axis}
              {...mergeOverrides(slotProps?.mark)}
            />,
            mark.label != null && (
              <RangeInputMarkLabel
                key={`label-${mark.value}`}
                aria-hidden
                percent={percent}
                pointerEvents="none"
                {...axis}
                {...mergeOverrides(slotProps?.markLabel)}
              >
                {mark.label}
              </RangeInputMarkLabel>
            ),
          ]
        })}
      {values.map((thumbValue, index) => {
        const scaled = scale(thumbValue)
        const isShown = valueLabel === 'on' || (valueLabel === 'auto' && active === index)
        const label = formatValueLabel ? formatValueLabel(scaled, index) : scaled
        return (
          <RangeInputThumb
            key={thumbKeys[index]}
            color={color}
            percent={valueToPercent(thumbValue, min, max)}
            isActive={active === index}
            isLifted={lastUsed === index}
            pointerEvents="none"
            {...axis}
            {...mergeOverrides(slotProps?.thumb)}
            {...(index === 0 ? attributes : ariaAttributes)}
            id={index === 0 ? fc.id : undefined}
            accessible
            accessibilityRole="adjustable"
            aria-label={getAriaLabel?.(index) ?? ariaLabel}
            aria-labelledby={ariaLabelledby ?? fc.labelId}
            aria-describedby={ariaDescribedby ?? fc['aria-describedby']}
            aria-disabled={fc.disabled || undefined}
            aria-invalid={fc.error || undefined}
            aria-valuemin={scale(min)}
            aria-valuemax={scale(max)}
            aria-valuenow={scaled}
            aria-valuetext={getAriaValueText?.(scaled, index)}
            accessibilityActions={
              isInteractive ? [{ name: 'increment' }, { name: 'decrement' }] : []
            }
            onAccessibilityAction={(event: AccessibilityActionEvent) => act(index, event)}
          >
            {isShown && (
              <RangeInputValueLabel
                aria-hidden
                color={color}
                orientation={orientation}
                {...mergeOverrides(slotProps?.valueLabel)}
              >
                {isText(label) ? <ValueLabelText color={color}>{label}</ValueLabelText> : label}
              </RangeInputValueLabel>
            )}
          </RangeInputThumb>
        )
      })}
    </RangeInputRoot>
  )
}
