'use client'

import { dir } from '@umber-style/rtl'
import { type KeyboardEvent } from 'react'
import { space, type SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import {
  isSwitchToggleKey,
  switchBaseStyles,
  switchCheckedThumbStyles,
  switchClasses,
  switchEdgeStyles,
  switchInputStyles,
  switchLabelShouldForwardProp,
  switchLabelStyles,
  switchMarks,
  switchShouldForwardProp,
  switchThumbShouldForwardProp,
  switchThumbStyles,
  switchTrackShouldForwardProp,
  switchTrackStyles,
  type SwitchStyleProps,
  type SwitchThumbStyleProps,
  type SwitchTrackStyleProps,
} from '@gild-ui/shared/styles/Switch'
import type { SwitchProps } from '@gild-ui/react-core/Switch/Switch.types'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'

export type { SwitchProps } from '@gild-ui/react-core/Switch/Switch.types'

// ─── Mark icons (outside + marked) ───────────────────────────────────────────

const CheckMarkIcon = () => (
  <svg viewBox="0 0 12 12" width="0.6em" height="0.6em" fill="none" aria-hidden="true">
    <path
      d="M2 6L5 9L10 3"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const XMarkIcon = () => (
  <svg viewBox="0 0 12 12" width="0.6em" height="0.6em" fill="none" aria-hidden="true">
    <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

// ─── Styled sub-components ───────────────────────────────────────────────────

const HiddenInput = styled('input', { name: 'Switch', slot: 'input', label: 'SwitchInput' })(
  switchInputStyles
)

const SwitchTrack = styled('span', {
  name: 'Switch',
  slot: 'track',
  label: 'SwitchTrack',
  shouldForwardProp: switchTrackShouldForwardProp,
})<Omit<SwitchTrackStyleProps, 'theme'>>(switchTrackStyles)

const SwitchThumb = styled('span', {
  name: 'Switch',
  slot: 'thumb',
  label: 'SwitchThumb',
  shouldForwardProp: switchThumbShouldForwardProp,
})<Omit<SwitchThumbStyleProps, 'theme'>>(switchThumbStyles)

// The label text: the text around it, unless the field has a text color of its own.
const SwitchLabel = styled('span', {
  name: 'Switch',
  slot: 'label',
  label: 'SwitchLabel',
  shouldForwardProp: switchLabelShouldForwardProp,
})<{ textColor?: keyof Theme['text'] }>(switchLabelStyles)

const SwitchRoot = styled('label', {
  name: 'Switch',
  label: 'Switch',
  shouldForwardProp: switchShouldForwardProp,
  systemProps: [space],
})<Omit<SwitchStyleProps, 'theme'> & SpaceProps>(
  switchBaseStyles,
  switchCheckedThumbStyles({ dir }),
  switchEdgeStyles
)

// ─── Public component ─────────────────────────────────────────────────────────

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
  // The `data-*` and `aria-*` attributes go to the input, the element with the role; the style props
  // place the label around it.
  const [attributes, spaceProps] = splitAttributes(rest)
  const theme = useTheme()
  // Resolve form-field props through context (Form -> FormControl -> explicit); `color` after them
  // takes the theme's `defaultProps`, else `'default'`.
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
  const hasFixedThumb = hasFixedThumbProp ?? dp.hasFixedThumb ?? false
  const hasFixedTrack = hasFixedTrackProp ?? dp.hasFixedTrack ?? false
  const shape = shapeProp ?? dp.shape ?? 'pill'
  const describedBy = ariaDescribedby ?? fc['aria-describedby']
  const variant = variantProp ?? themeDefault(theme, 'switchVariant', 'outside')
  // outside + marked: inject default SVG mark icons unless the caller overrides them.
  const marks = switchMarks(marked, variant)
  const effectiveIcon = icon ?? (marks.thumb ? <XMarkIcon /> : null)
  const effectiveCheckedIcon = checkedIcon ?? (marks.thumb ? <CheckMarkIcon /> : null)

  // The native checkbox already toggles on Space; add Enter for ARIA switch parity.
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isSwitchToggleKey(event.key)) return
    event.preventDefault()
    event.currentTarget.click()
  }

  return (
    <SwitchRoot
      color={color}
      hasFixedThumb={hasFixedThumb}
      hasFixedTrack={hasFixedTrack}
      size={size}
      variant={variant}
      shape={shape}
      disabled={disabled}
      edge={edge}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <HiddenInput
        {...slotProps?.input}
        {...attributes}
        type="checkbox"
        role="switch"
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        id={id}
        required={required}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        aria-describedby={describedBy}
      />
      <SwitchTrack
        {...mergeOverrides({ className: switchClasses.track }, slotProps?.track)}
        size={size}
        variant={variant}
        shape={shape}
        bg={bg}
      >
        {marks.track && (
          <>
            <span className={switchClasses.trackCheck}>
              <CheckMarkIcon />
            </span>
            <span className={switchClasses.trackX}>
              <XMarkIcon />
            </span>
          </>
        )}
        <SwitchThumb
          {...mergeOverrides({ className: switchClasses.thumb }, slotProps?.thumb)}
          size={size}
          variant={variant}
          shape={shape}
        >
          {effectiveIcon != null && <span className={switchClasses.icon}>{effectiveIcon}</span>}
          {effectiveCheckedIcon != null && (
            <span className={switchClasses.checkedIcon}>{effectiveCheckedIcon}</span>
          )}
        </SwitchThumb>
      </SwitchTrack>
      {children != null && (
        <SwitchLabel textColor={fc.textColor} {...slotProps?.label}>
          {children}
        </SwitchLabel>
      )}
    </SwitchRoot>
  )
}
