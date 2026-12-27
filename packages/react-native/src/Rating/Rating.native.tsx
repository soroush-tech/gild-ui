import { useState, type ReactNode } from 'react'
import { transition } from '@umber-style/motion'
import type { PressableProps } from 'react-native'
import { roundToPrecision } from '@gild-ui/core/utils'
import { space } from '@soroush.tech/styled-system'
import {
  getRatingDisplayValue,
  getRatingIconColor,
  getRatingSteps,
  RATING_NONE as NONE,
  ratingShouldForwardProp,
} from '@gild-ui/shared/styles/Rating'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides, type SlotOverride } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useFormControl } from '@gild-ui/react-core/FormControl/useFormControl'
import { icons } from '../Icon'
import { namesMotion } from '../transition/motion'
import type { RatingProps } from '@gild-ui/react-core/Rating/Rating.types'

// The phone's Rating, over the same props as the web's: a row of items, each an icon of the theme's
// size with one platform `Pressable` over each of its steps (the whole item, or its halves at a
// precision of 0.5), placed from the start edge, so right to left they turn around with the row. A
// press chooses its step, and a press on the chosen one clears it. To the screen reader the row is
// one adjustable element - its value is the rating, named by `getLabelText` - which the increment and
// decrement actions (a swipe up or down) step by the precision; the items are hidden from it. A
// phone has no hover: `onChangeActive` tells the item under the finger while it is down. A read-only
// rating is one image, named by its rating.

const RatingRoot = styled('div', {
  name: 'Rating',
  label: 'Rating',
  shouldForwardProp: ratingShouldForwardProp,
  systemProps: [space],
})(({ isDisabled }: { isDisabled: boolean }) => ({
  flexDirection: 'row',
  alignSelf: 'flex-start',
  ...(isDisabled ? { opacity: 0.5 } : {}),
}))

interface ItemStyle {
  sizeToken: keyof Theme['sizes']
  isActive: boolean
}

// An item: its icon's room, grown while its step is under the finger, as the web's grows under the
// pointer: a transform the motion driver eases over the web's time, at once for a user who asked for
// less motion. The motion is named in an object style, so the item is an animated view from the first
// render.
const RatingItem = styled('div', {
  name: 'Rating',
  slot: 'item',
  label: 'RatingItem',
  shouldForwardProp: (prop: string) => prop !== 'sizeToken' && prop !== 'isActive',
})<ItemStyle>(namesMotion, ({ theme, sizeToken, isActive }) => ({
  width: theme.icon[sizeToken],
  height: theme.icon[sizeToken],
  transform: isActive ? 'scale(1.2)' : 'scale(1)',
  ...transition({ property: 'transform', duration: 200 }),
}))

// The part of an item that is filled: from its start edge, as wide as the rating covers of it.
const RatingFill = styled('div', {
  name: 'Rating',
  slot: 'decimal',
  label: 'RatingFill',
  shouldForwardProp: (prop: string) => prop !== 'fraction',
})(({ fraction }: { fraction: number }) => ({
  position: 'absolute',
  top: 0,
  bottom: 0,
  start: 0,
  width: `${fraction * 100}%`,
  overflow: 'hidden',
}))

interface StepStyle extends Pick<PressableProps, 'onPressIn' | 'onPressOut' | 'onPress'> {
  /** Where the step starts, and how wide it is, as a fraction of the item. */
  from: number
  span: number
}

const RatingStep = styled('button', {
  name: 'Rating',
  slot: 'input',
  label: 'RatingStep',
  shouldForwardProp: (prop: string) => prop !== 'from' && prop !== 'span',
})<StepStyle>(({ from, span }) => ({
  position: 'absolute',
  top: 0,
  bottom: 0,
  start: `${from * 100}%`,
  width: `${span * 100}%`,
}))

interface GlyphProps {
  /** The stars are filled shapes: the empty one is its outline, drawn filled. */
  name: 'star' | 'star_border'
  sizeToken: keyof Theme['sizes']
  tone: string
  slot?: SlotOverride
}

const GlyphRoot = styled('div', {
  name: 'Rating',
  slot: 'icon',
  label: 'RatingIcon',
  shouldForwardProp: (prop: string) => prop !== 'sizeToken',
})(({ theme, sizeToken }: { theme: StyleTheme; sizeToken: keyof Theme['sizes'] }) => ({
  width: theme.icon[sizeToken],
  height: theme.icon[sizeToken],
}))

// An icon of the registry, drawn in a color of the palette: a phone's icon takes no color to inherit.
function Glyph({ name, sizeToken, tone, slot }: Readonly<GlyphProps>) {
  const Drawing = icons[name]
  return (
    <GlyphRoot sizeToken={sizeToken} aria-hidden {...mergeOverrides(slot)}>
      <Drawing width="100%" height="100%" color={tone} fill={tone} />
    </GlyphRoot>
  )
}

/** How much of the item `itemValue` the rating shown covers: all of it, a part, or none. */
const coverOf = (itemValue: number, shown: number, highlightSelectedOnly: boolean) => {
  const covered = Math.min(Math.max(shown - (itemValue - 1), 0), 1)
  if (!highlightSelectedOnly) return covered
  return Math.ceil(shown) === itemValue ? covered : 0
}

interface AccessibilityActionEvent {
  nativeEvent: { actionName: string }
}

/**
 * @description A rating: a row of icons the user sets with a press - or, `readOnly`, shows. One
 * adjustable element to the screen reader, stepped by its actions. In a `FormControl` it takes the
 * field's size, color, error and disabled state, and its `FormLabel` names it.
 */
export function Rating({
  value: valueProp,
  defaultValue,
  onChange,
  onChangeActive,
  max: maxProp,
  precision: precisionProp,
  highlightSelectedOnly: highlightSelectedOnlyProp,
  icon,
  emptyIcon,
  getLabelText = String,
  emptyLabelText,
  readOnly = false,
  size: sizeProp,
  color: colorProp,
  disabled: disabledProp,
  required: requiredProp,
  error: errorProp,
  // No form submits a phone's rating, nor names its radios: accepted and not used.
  name: _name,
  id: idProp,
  className,
  style,
  slotProps,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<RatingProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('Rating')
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp ?? dp.size,
    color: colorProp ?? dp.color,
  })
  const color: keyof Theme['palette'] = fc.color ?? 'warning'
  const max = maxProp ?? dp.max ?? 5
  const precision = precisionProp ?? dp.precision ?? 1
  const highlightSelectedOnly = highlightSelectedOnlyProp ?? dp.highlightSelectedOnly ?? false

  const [ownValue, setOwnValue] = useState<number | null>(defaultValue ?? null)
  const value = valueProp === undefined ? ownValue : valueProp
  const rounded = roundToPrecision(value, precision)
  const [active, setActive] = useState(NONE)
  const shown = getRatingDisplayValue(active, rounded) ?? 0
  const isInput = !readOnly && !fc.disabled

  const choose = (event: unknown, next: number | null) => {
    setOwnValue(next)
    onChange?.(event as Parameters<NonNullable<RatingProps['onChange']>>[0], next)
  }
  const tellActive = (event: unknown, next: number) => {
    setActive(next)
    onChangeActive?.(event as Parameters<NonNullable<RatingProps['onChangeActive']>>[0], next)
  }

  // The screen reader's swipes step by the precision, from 0 to `max`; below the first step is none,
  // when a "no rating" is named, as the web's keys reach its radio.
  const handleAction = (event: AccessibilityActionEvent) => {
    const direction = event.nativeEvent.actionName === 'increment' ? 1 : -1
    const next = roundToPrecision((rounded ?? 0) + direction * precision, precision)!
    if (next > max) return
    if (next >= precision) return choose(event, next)
    if (emptyLabelText !== undefined && rounded !== null) choose(event, null)
  }

  const glyphOf = (filled: boolean) => {
    const node: ReactNode = filled ? icon : emptyIcon
    if (node != null) return node
    const tone = getRatingIconColor(theme, { color, isFilled: filled, isError: fc.error })
    return (
      <Glyph
        name={filled ? 'star' : 'star_border'}
        sizeToken={fc.size}
        tone={tone}
        slot={slotProps?.icon}
      />
    )
  }

  const items = Array.from({ length: max }, (_, index) => {
    const itemValue = index + 1
    const cover = coverOf(itemValue, shown, highlightSelectedOnly)
    const steps = getRatingSteps(itemValue, precision, null)
    return (
      <RatingItem
        key={itemValue}
        sizeToken={fc.size}
        isActive={active !== NONE && itemValue === Math.ceil(shown)}
        aria-hidden
        {...mergeOverrides(slotProps?.item)}
      >
        {glyphOf(cover === 1)}
        {cover > 0 && cover < 1 && (
          <RatingFill fraction={cover} {...mergeOverrides(slotProps?.decimal)}>
            {glyphOf(true)}
          </RatingFill>
        )}
        {isInput &&
          steps.map((step, place) => (
            <RatingStep
              key={step.value}
              from={place / steps.length}
              span={1 / steps.length}
              aria-label={getLabelText(step.value)}
              {...mergeOverrides(slotProps?.input)}
              onPressIn={(event: unknown) => tellActive(event, step.value)}
              onPressOut={(event: unknown) => tellActive(event, NONE)}
              // A press on the chosen step clears it.
              onPress={(event: unknown) =>
                choose(event, step.value === rounded ? null : step.value)
              }
            />
          ))}
      </RatingItem>
    )
  })

  const valueText =
    rounded === null && emptyLabelText !== undefined ? emptyLabelText : getLabelText(rounded ?? 0)
  const groupProps = readOnly
    ? { role: 'img', 'aria-label': ariaLabel ?? getLabelText(rounded ?? 0) }
    : {
        accessible: true,
        accessibilityRole: 'adjustable',
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledby ?? fc.labelId,
        'aria-describedby': ariaDescribedby ?? fc['aria-describedby'],
        'aria-disabled': fc.disabled || undefined,
        'aria-required': fc.required || undefined,
        'aria-invalid': fc.error || undefined,
        'aria-valuemin': 0,
        'aria-valuemax': max,
        'aria-valuenow': rounded ?? 0,
        'aria-valuetext': valueText,
        accessibilityActions: fc.disabled ? [] : [{ name: 'increment' }, { name: 'decrement' }],
        onAccessibilityAction: handleAction,
      }

  return (
    <RatingRoot
      id={fc.id}
      isDisabled={fc.disabled}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...groupProps}
      {...rest}
    >
      {items}
    </RatingRoot>
  )
}
