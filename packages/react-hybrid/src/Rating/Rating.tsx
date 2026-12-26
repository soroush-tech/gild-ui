'use client'

import {
  useContext,
  useId,
  useState,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { space } from '@soroush.tech/styled-system'
import { roundToPrecision } from '@gild-ui/core/utils'
import {
  getRatingDisplayValue,
  getRatingSteps,
  parseRating,
  RATING_NONE as NONE,
  ratingShouldForwardProp,
} from '@gild-ui/shared/styles/Rating'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  adjustableProps,
  BaseInline,
  ColorScope,
  ControlRoot,
  pointerPreview,
  select,
  type ControlRootProps,
} from '../base'
import { useTheme } from '../engine/styleEngine'
import { FormControlContext } from '../FormControl/FormControlContext'
import { useFormControl } from '../FormControl/useFormControl'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { Icon } from '../Icon'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { namesMotion } from '../style/motion'
import { systemParsers } from '../style/systemProps'
import {
  ratingCover,
  ratingFillStyles,
  ratingIconStyles,
  ratingItemStyles,
  ratingRootStyles,
  ratingStepStyles,
  ratingStepTo,
  ratingTone,
  type RatingFillProps,
  type RatingIconProps,
  type RatingItemProps,
  type RatingRootProps,
  type RatingStepProps,
} from './Rating.styles'
import type { RatingProps } from '@gild-ui/react-core/Rating/Rating.types'

const RatingRoot = styled(BaseInline, {
  name: 'Rating',
  label: 'Rating',
  shouldForwardProp: ratingShouldForwardProp,
  systemProps: systemParsers([space]),
})<RatingRootProps>(ratingRootStyles)

const RatingItem = styled(BaseInline, {
  name: 'Rating',
  slot: 'item',
  label: 'RatingItem',
  shouldForwardProp: createShouldForwardProp(['size', 'isActive']),
})<RatingItemProps>(namesMotion, ratingItemStyles)

const RatingFill = styled(BaseInline, {
  name: 'Rating',
  slot: 'decimal',
  label: 'RatingFill',
  shouldForwardProp: createShouldForwardProp(['cover']),
})<RatingFillProps>(ratingFillStyles)

const RatingIcon = styled(BaseInline, {
  name: 'Rating',
  slot: 'icon',
  label: 'RatingIcon',
  shouldForwardProp: createShouldForwardProp(['size', 'color', 'isFilled', 'isError']),
})<RatingIconProps>(ratingIconStyles)

// A step keeps its look props off the element, but `disabled`, which the control reads.
const RatingStep = styled(ControlRoot, {
  label: 'RatingStep',
  shouldForwardProp: createShouldForwardProp(['from', 'span', 'color', 'pointerEvents']),
})<RatingStepProps>(ratingStepStyles)

// The web's "no rating" radio has no item of its own: its step is the whole row, the slot `emptyLabel`.
const RatingEmptyStep = styled(RatingStep, {
  name: 'Rating',
  slot: 'emptyLabel',
  label: 'RatingEmptyLabel',
})<RatingStepProps>()

/**
 * A rating: a row of icons the user sets with a press, or, `readOnly`, shows. On the web a group of
 * visually hidden radios, so the keys, the screen reader and the form work as the platform's, and the
 * mouse previews the value; on a phone one adjustable element to the screen reader, stepped by its
 * actions, a finger held on a step previewing it. Pressing the chosen step clears it. In a FormControl
 * it takes the field's size, color, error and disabled state, and its FormLabel names it. Its props are
 * `@gild-ui/react`'s.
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
  name: nameProp,
  id: idProp,
  className,
  style,
  slotProps,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  'data-testid': dataTestid,
  ...spaceProps
}: Readonly<RatingProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('Rating')
  const isInField = useContext(FormControlContext) !== null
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
  const generatedName = useId()
  const name = nameProp ?? generatedName
  const isInput = !readOnly

  // The rating, controlled or not, rounded to its precision; and what the pointer and the focus are on.
  const [own, setOwn] = useState<number | null>(defaultValue ?? null)
  const value = valueProp === undefined ? own : valueProp
  const rounded = roundToPrecision(value, precision)
  const [{ hover, focus }, setActive] = useState({ hover: NONE, focus: NONE })
  const shown = getRatingDisplayValue(focus, rounded) ?? 0

  const choose = (event: object, next: number | null) => {
    setOwn(next)
    onChange?.(event as SyntheticEvent<HTMLInputElement>, next)
  }
  // The pointer's value wins over the key's: a press and a key at once is the press.
  const handleChange = (event: SyntheticEvent<HTMLInputElement>) =>
    choose(event, hover === NONE ? parseRating(String(event.currentTarget.value)) : hover)
  // A press on the chosen step clears it (a key's click on the web is no press).
  const handleClear = (event: MouseEvent<HTMLInputElement>) => {
    setActive({ hover: NONE, focus: NONE })
    setOwn(null)
    if (Number(event.currentTarget.value) === rounded) onChange?.(event, null)
  }
  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    const next = Number(event.currentTarget.value)
    setActive((previous) => ({ hover: previous.hover, focus: next }))
  }
  const handleBlur = () => {
    if (hover !== NONE) return
    setActive((previous) => ({ hover: previous.hover, focus: NONE }))
  }
  const preview = pointerPreview({
    max,
    precision,
    onPreview: (event, next) => {
      setActive({ hover: next, focus: next })
      if (hover !== next) onChangeActive?.(event, next)
    },
    onEnd: (event) => {
      setActive({ hover: NONE, focus: NONE })
      if (hover !== NONE) onChangeActive?.(event, NONE)
    },
  })

  const glyph = (isFilled: boolean) => {
    const state = { color, isFilled, isError: fc.error }
    const custom: ReactNode = isFilled ? icon : emptyIcon
    return (
      // The web's color is the box's CSS color, which follows a switch of themes; a phone's icons take
      // it from the scope.
      <RatingIcon size={fc.size} {...state} {...mergeOverrides(slotProps?.icon)}>
        <ColorScope color={ratingTone(theme, state)}>
          {custom ?? <Icon name={isFilled ? 'star' : 'star_border'} size="100%" color="inherit" />}
        </ColorScope>
      </RatingIcon>
    )
  }

  /** The props every step shares: a radio of the group, named `label`, in the slots of the input and the text. */
  const stepProps = (label: string | undefined): Omit<ControlRootProps, 'isChecked'> => ({
    type: 'radio',
    themeName: 'Rating',
    name,
    required: fc.required,
    disabled: fc.disabled,
    label,
    labelProps: mergeOverrides(slotProps?.text),
    inputProps: { ...slotProps?.input, onFocus: handleFocus, onBlur: handleBlur },
    onPress: handleClear,
    onChange: handleChange,
  })

  const items = Array.from({ length: max }, (_, index) => {
    const itemValue = index + 1
    const cover = ratingCover(itemValue, shown, highlightSelectedOnly)
    const steps = getRatingSteps(itemValue, precision, null)
    return (
      <RatingItem
        key={itemValue}
        size={fc.size}
        isActive={(hover !== NONE || focus !== NONE) && itemValue === Math.ceil(shown)}
        // A phone's screen reader reads the row as one adjustable element, not its items.
        aria-hidden={select({ web: undefined, native: true })}
        {...mergeOverrides(slotProps?.item)}
      >
        {glyph(cover === 1)}
        {cover > 0 && cover < 1 && (
          <RatingFill cover={cover} {...mergeOverrides(slotProps?.decimal)}>
            {glyph(true)}
          </RatingFill>
        )}
        {isInput &&
          steps.map((step, place) => (
            <RatingStep
              key={step.value}
              {...stepProps(getLabelText(step.value))}
              {...preview.step(step.value)}
              value={step.value}
              checked={step.value === rounded}
              isChecked={step.value === rounded}
              from={place / steps.length}
              span={1 / steps.length}
              color={color}
              pointerEvents="auto"
            />
          ))}
      </RatingItem>
    )
  })

  // The web's "no rating" radio, over the whole row, which the keys reach below the first step; a
  // phone's screen reader steps down to none instead.
  const hasEmpty = emptyLabelText !== undefined
  const empty = select({
    web: isInput && !fc.disabled && hasEmpty && (
      <RatingEmptyStep
        {...stepProps(emptyLabelText)}
        value=""
        checked={rounded === null}
        isChecked={rounded === null}
        onPress={undefined}
        from={0}
        span={1}
        color={color}
        pointerEvents="none"
      />
    ),
    native: null,
  })

  // A display is one image, named by its rating.
  const groupProps = isInput
    ? {
        role: select({ web: 'radiogroup', native: undefined }),
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledby ?? fc.labelId,
        'aria-describedby': ariaDescribedby ?? fc['aria-describedby'],
        'aria-required': fc.required || undefined,
        'aria-invalid': fc.error || undefined,
        ...preview.row,
        ...adjustableProps({
          value: rounded ?? 0,
          min: 0,
          max,
          text: rounded === null && hasEmpty ? emptyLabelText : getLabelText(rounded ?? 0),
          increment: ratingStepTo(rounded, 1, precision, max, hasEmpty),
          decrement: ratingStepTo(rounded, -1, precision, max, hasEmpty),
          disabled: fc.disabled,
          onChange: choose,
        }),
      }
    : {
        role: 'img',
        'aria-label': ariaLabel ?? getLabelText(rounded ?? 0),
        'aria-labelledby': ariaLabelledby,
      }

  return (
    <RatingRoot
      id={fc.id}
      size={fc.size}
      color={color}
      isDisabled={fc.disabled}
      isReadOnly={readOnly}
      isInField={isInField}
      {...mergeOverrides(slotProps?.root, { style, className })}
      data-testid={dataTestid}
      {...groupProps}
      {...spaceProps}
    >
      {items}
      {empty}
    </RatingRoot>
  )
}
