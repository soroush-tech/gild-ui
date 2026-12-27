'use client'

import { useContext, useId, useRef, type ReactNode } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { FormControlContext } from '@gild-ui/react-core/FormControl/FormControlContext'
import { Icon } from '../Icon'
import { useRating } from './hooks/useRating'
import { mergeOverrides, type SlotProps } from '@gild-ui/react-core/style/overrides'
import {
  getRatingSteps,
  isRatingFilled,
  ratingDecimalShouldForwardProp,
  ratingDecimalStyles,
  ratingEmptyLabelShouldForwardProp,
  ratingEmptyLabelStyles,
  ratingIconShouldForwardProp,
  ratingIconStyles,
  ratingItemShouldForwardProp,
  ratingItemStyles,
  ratingRootStyles,
  ratingShouldForwardProp,
  ratingSystemProps,
  ratingVisuallyHidden,
  type RatingIconStyleProps,
  type RatingItemStyleProps,
  type RatingRootStyleProps,
} from '@gild-ui/shared/styles/Rating'
import type { RatingProps, RatingSlot } from '@gild-ui/react-core/Rating/Rating.types'

export type { RatingProps } from '@gild-ui/react-core/Rating/Rating.types'

const RatingRoot = styled('span', {
  name: 'Rating',
  label: 'Rating',
  shouldForwardProp: ratingShouldForwardProp,
  systemProps: ratingSystemProps,
})<RatingRootStyleProps>(ratingRootStyles)

const RatingItem = styled('label', {
  name: 'Rating',
  slot: 'item',
  label: 'RatingItem',
  shouldForwardProp: ratingItemShouldForwardProp,
})<RatingItemStyleProps>(ratingItemStyles)

// The "no rating" radio has no item of its own: its ring is drawn round the whole rating.
const RatingEmptyLabel = styled('label', {
  name: 'Rating',
  slot: 'emptyLabel',
  label: 'RatingEmptyLabel',
  shouldForwardProp: ratingEmptyLabelShouldForwardProp,
})<{ color: keyof Theme['palette'] }>(ratingEmptyLabelStyles)

const RatingInput = styled('input', {
  name: 'Rating',
  slot: 'input',
  label: 'RatingInput',
})(ratingVisuallyHidden)

const RatingText = styled('span', {
  name: 'Rating',
  slot: 'text',
  label: 'RatingText',
})(ratingVisuallyHidden)

const RatingIcon = styled('span', {
  name: 'Rating',
  slot: 'icon',
  label: 'RatingIcon',
  shouldForwardProp: ratingIconShouldForwardProp,
})<RatingIconStyleProps>(ratingIconStyles)

// A fractional item: one icon's room shared by the steps in it, each labelling its own part.
const RatingDecimal = styled('span', {
  name: 'Rating',
  slot: 'decimal',
  label: 'RatingDecimal',
  shouldForwardProp: ratingDecimalShouldForwardProp,
})<{ isActive: boolean }>(ratingDecimalStyles)

type RatingState = ReturnType<typeof useRating>

interface ItemProps {
  itemValue: number
  isFilled: boolean
  isActive: boolean
  isChecked: boolean
  isInteractive: boolean
  label: string
  partialWidth?: string
  slotProps?: SlotProps<RatingSlot>
  icon: ReactNode
  emptyIcon: ReactNode
  name: string
  required: boolean
  disabled: boolean
  color: keyof Theme['palette']
  isError: boolean
  state: Pick<RatingState, 'handleChange' | 'handleClear' | 'handleFocus' | 'handleBlur'>
}

function Item({
  itemValue,
  isFilled,
  isActive,
  isChecked,
  isInteractive,
  label,
  partialWidth,
  slotProps,
  icon,
  emptyIcon,
  name,
  required,
  disabled,
  color,
  isError,
  state,
}: Readonly<ItemProps>) {
  const glyph = (
    <RatingIcon
      color={color}
      isFilled={isFilled}
      isActive={isActive}
      isError={isError}
      {...slotProps?.icon}
    >
      {isFilled ? icon : emptyIcon}
    </RatingIcon>
  )
  if (!isInteractive) {
    return (
      <RatingItem as="span" color={color} partialWidth={partialWidth} {...slotProps?.item}>
        {glyph}
      </RatingItem>
    )
  }
  return (
    <RatingItem color={color} partialWidth={partialWidth} {...slotProps?.item}>
      {glyph}
      <RatingText {...slotProps?.text}>{label}</RatingText>
      <RatingInput
        {...slotProps?.input}
        type="radio"
        name={name}
        value={itemValue}
        checked={isChecked}
        required={required}
        disabled={disabled}
        onChange={state.handleChange}
        onClick={state.handleClear}
        onFocus={state.handleFocus}
        onBlur={state.handleBlur}
      />
    </RatingItem>
  )
}

/**
 * @description A rating: a row of icons the user sets - or, `readOnly`, shows. A group of visually
 * hidden native radio inputs, so keys (Tab to the rating, the arrows to change it), assistive
 * technology and forms work as the platform's; hovering previews the value, and pressing the
 * chosen item clears it. In a `FormControl` it takes the field's size, color, error and
 * disabled state, and its `FormLabel` names it.
 */
export function Rating({
  value,
  defaultValue,
  onChange,
  onChangeActive,
  max: maxProp,
  precision: precisionProp,
  highlightSelectedOnly: highlightSelectedOnlyProp,
  icon: iconProp,
  emptyIcon: emptyIconProp,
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
  const color = fc.color ?? 'warning'
  const max = maxProp ?? dp.max ?? 5
  const precision = precisionProp ?? dp.precision ?? 1
  const highlightSelectedOnly = highlightSelectedOnlyProp ?? dp.highlightSelectedOnly ?? false
  const icon = iconProp ?? <Icon name="star" size="1em" color="inherit" />
  const emptyIcon = emptyIconProp ?? <Icon name="star_border" size="1em" color="inherit" />
  const generatedName = useId()
  const name = nameProp ?? generatedName
  // A display draws no radios; a disabled rating draws them off, so a form skips them.
  const isInput = !readOnly

  const rootRef = useRef<HTMLSpanElement>(null)
  const state = useRating({
    value,
    defaultValue,
    precision,
    max,
    rootRef,
    onChange,
    onChangeActive,
  })
  const shown = state.displayValue ?? 0

  const renderItem = (itemValue: number, partialWidth?: string, isActive = false) => (
    <Item
      key={itemValue}
      itemValue={itemValue}
      isFilled={isRatingFilled(itemValue, shown, highlightSelectedOnly)}
      isActive={isActive}
      isChecked={itemValue === state.rounded}
      isInteractive={isInput}
      label={getLabelText(itemValue)}
      partialWidth={partialWidth}
      slotProps={slotProps}
      icon={icon}
      emptyIcon={emptyIcon}
      name={name}
      required={fc.required}
      disabled={fc.disabled}
      color={color}
      isError={fc.error}
      state={state}
    />
  )

  const items = Array.from({ length: max }, (_, index) => {
    const itemValue = index + 1
    const isActive = state.isActive && itemValue === Math.ceil(shown)
    if (precision >= 1) return renderItem(itemValue, undefined, isActive)
    // Below 1, an item holds the steps in it: each label spans just its own part of the icon.
    return (
      <RatingDecimal key={itemValue} isActive={isActive} {...slotProps?.decimal}>
        {getRatingSteps(itemValue, precision, state.displayValue).map((step) =>
          renderItem(step.value, step.partialWidth)
        )}
      </RatingDecimal>
    )
  })

  // A display is one image, named by its rating.
  const displayLabel = isInput ? undefined : getLabelText(state.rounded ?? 0)
  const groupProps = isInput
    ? {
        role: 'radiogroup',
        'aria-labelledby': ariaLabelledby ?? fc.labelId,
        'aria-describedby': ariaDescribedby ?? fc['aria-describedby'],
        'aria-required': fc.required || undefined,
        'aria-invalid': fc.error || undefined,
        onMouseMove: state.handleMouseMove,
        onMouseLeave: state.handleMouseLeave,
      }
    : { role: 'img', 'aria-labelledby': ariaLabelledby }

  return (
    <RatingRoot
      ref={rootRef}
      id={fc.id}
      size={fc.size}
      color={color}
      isDisabled={fc.disabled}
      isReadOnly={readOnly}
      isInField={isInField}
      {...mergeOverrides(slotProps?.root, { style, className })}
      data-testid={dataTestid}
      aria-label={ariaLabel ?? displayLabel}
      {...groupProps}
      {...spaceProps}
    >
      {items}
      {isInput && !fc.disabled && emptyLabelText !== undefined && (
        <RatingEmptyLabel color={color} {...slotProps?.emptyLabel}>
          <RatingInput
            {...slotProps?.input}
            type="radio"
            name={name}
            value=""
            checked={state.rounded === null}
            onChange={state.handleChange}
          />
          <RatingText {...slotProps?.text}>{emptyLabelText}</RatingText>
        </RatingEmptyLabel>
      )}
    </RatingRoot>
  )
}
