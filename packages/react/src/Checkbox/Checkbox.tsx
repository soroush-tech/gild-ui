'use client'

import { useEffect, useRef, type ChangeEvent, type ReactNode } from 'react'
import { useFormControl } from '../FormControl'
import type { SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '../style/styled'
import { type StyleTheme, type Theme } from '../theme/themes'
import { get, space } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { themeDefault, type PaletteColor } from '@gild-ui/core/theme'
import { mergeOverrides, type SlotProps, type StyleOverride } from '#overrides'
import type { CheckboxSlot } from './Checkbox.types'
import { splitAttributes } from '../utils/splitAttributes'

export type CheckboxColor = PaletteColor
export type CheckboxSize = keyof Theme['sizes']

export interface CheckboxProps extends SpaceProps {
  /** Controlled checked state. */
  checked?: boolean
  /** Initial checked state for uncontrolled usage. */
  defaultChecked?: boolean
  /** Disables the checkbox. */
  disabled?: boolean
  /** Stroke/fill color. `'default'` resolves to `theme.text.secondary`. Default: `'default'`. */
  color?: CheckboxColor
  /** Text color of the label, resolves against `theme.text`. Default: the control's `FormControl` or `Form` `textColor`, else the control's color. */
  textColor?: keyof Theme['text']
  /** Icon size. Default: `'medium'`. */
  size?: CheckboxSize
  /** Stretches the root to `width: 100%`. Default: `false`. */
  fullWidth?: boolean
  /** Displays the indeterminate state (dash icon). Takes priority over `checked`. */
  indeterminate?: boolean
  /** Custom icon for the unchecked state. */
  icon?: ReactNode
  /** Custom icon for the checked state. */
  checkedIcon?: ReactNode
  /** Called when the user toggles the checkbox. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  /** Forwarded to the underlying `<input>` for label association. */
  id?: string
  /** Marks the field as required in a form. */
  required?: boolean
  name?: string
  value?: string | number | readonly string[]
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<CheckboxSlot>
  /** On the input, as every `aria-*` attribute: the element with the role. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the input, as every `data-*` attribute. */
  'data-testid'?: string
}

// Glyph size comes from theme.icon - mapped over theme.sizes, so augmenting a
// size key forces the matching icon size to be supplied by the theme.

// ─── Default icons ────────────────────────────────────────────────────────────

const UncheckedIcon = () => (
  <svg viewBox="0 0 18 18" width="1em" height="1em" fill="none" aria-hidden="true">
    <rect x="1.5" y="1.5" width="15" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

const CheckedIcon = () => (
  <svg viewBox="0 0 18 18" width="1em" height="1em" aria-hidden="true">
    <rect width="18" height="18" rx="3" fill="currentColor" />
    <path
      d="M4.5 9L7.5 12L13.5 6"
      stroke="white"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
)

const IndeterminateIcon = () => (
  <svg viewBox="0 0 18 18" width="1em" height="1em" aria-hidden="true">
    <rect width="18" height="18" rx="3" fill="currentColor" />
    <rect x="4.5" y="8.1" width="9" height="1.8" rx="0.9" fill="white" />
  </svg>
)

// ─── Styled sub-components ────────────────────────────────────────────────────

const HiddenInput = styled('input', {
  name: 'Checkbox',
  slot: 'input',
  label: 'CheckboxInput',
})({
  position: 'absolute',
  width: 0,
  height: 0,
  opacity: 0,
  margin: 0,
  padding: 0,
  pointerEvents: 'none',
})

const CheckboxIconWrapper = styled('span', {
  name: 'Checkbox',
  slot: 'icon',
  label: 'CheckboxIcon',
  shouldForwardProp: (prop) => prop !== 'size',
})<{ size?: CheckboxSize }>(({ theme, size = themeDefault(theme, 'size', 'md') }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  fontSize: theme.icon[size],
  // 0 (not 1) so the inline SVG's line box can't inflate the wrapper height -
  // keeps it square so the focus outline sits evenly on all sides.
  lineHeight: 0,
  transition: 'color 0.15s ease',
}))

// ─── Root styling functions ───────────────────────────────────────────────────

interface CheckboxRootProps extends SpaceProps {
  color?: CheckboxColor
  size?: CheckboxSize
  disabled?: boolean
  fullWidth?: boolean
}

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'size',
  'disabled',
  'fullWidth',
])

const baseStyle = ({ disabled, theme }: CheckboxRootProps & { theme: StyleTheme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  position: 'relative' as const,
  cursor: disabled ? 'not-allowed' : 'pointer',
  gap: theme.space[1],
  userSelect: 'none' as const,
  ...(disabled && { opacity: 0.5 }),
  // All three icon spans are always in the DOM. CSS toggles visibility via
  // native :checked / :indeterminate - no JS re-renders needed. Indeterminate
  // selectors come last so they override the :checked rules via cascade.
  '& input:not(:checked):not(:indeterminate) ~ span > .cb-checked': { display: 'none' },
  '& input:not(:checked):not(:indeterminate) ~ span > .cb-indeterminate': { display: 'none' },
  '& input:checked:not(:indeterminate) ~ span > .cb-unchecked': { display: 'none' },
  '& input:checked:not(:indeterminate) ~ span > .cb-indeterminate': { display: 'none' },
  '& input:indeterminate ~ span > .cb-unchecked': { display: 'none' },
  '& input:indeterminate ~ span > .cb-checked': { display: 'none' },
  '&:has(input:focus-visible) > span:first-of-type': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: '2px',
    borderRadius: '3px',
  },
})

const colorStyle = ({
  theme,
  color = themeDefault(theme, 'neutralColor', 'default'),
}: CheckboxRootProps & { theme: StyleTheme }) => {
  return {
    color: color === 'default' ? theme.text.secondary : theme.palette[color].main,
  }
}

const fullWidthStyle = ({ fullWidth }: CheckboxRootProps) =>
  fullWidth ? ({ display: 'flex', width: '100%' } as const) : {}

// The label text: the control's color, unless the field has a text color of its own.
const CheckboxLabel = styled('span', {
  name: 'Checkbox',
  slot: 'label',
  label: 'CheckboxLabel',
  shouldForwardProp: createShouldForwardProp(['textColor']),
})<{ textColor?: keyof Theme['text'] }>(({ theme, textColor }) =>
  textColor ? { color: get(theme, `text.${textColor}`) } : {}
)

const CheckboxRoot = styled('label', {
  name: 'Checkbox',
  label: 'Checkbox',
  shouldForwardProp,
  systemProps: [space],
})<CheckboxRootProps>(baseStyle, colorStyle, fullWidthStyle)

// ─── Public component ─────────────────────────────────────────────────────────

export function Checkbox({
  checked,
  defaultChecked,
  disabled: disabledProp,
  color: colorProp,
  textColor: textColorProp,
  size: sizeProp,
  fullWidth: fullWidthProp,
  indeterminate = false,
  icon,
  checkedIcon,
  onChange,
  id: idProp,
  required: requiredProp,
  name,
  value,
  children,
  className,
  style,
  slotProps,
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<CheckboxProps>) {
  // The `data-*` and `aria-*` attributes go to the input, the element with the role; the style props
  // place the label around it.
  const [attributes, spaceProps] = splitAttributes(rest)
  // Resolve form-field props through context (Form → FormControl → explicit). `color` is
  // resolved separately to keep Checkbox's own `'default'` domain; `error` has no visual here.
  const fc = useFormControl({
    id: idProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    fullWidth: fullWidthProp,
    textColor: textColorProp,
  })
  const { id, disabled, required, size, fullWidth } = fc
  // Left unresolved when unset - the styled layer falls back to themeDefault(theme, 'neutralColor', 'default').
  const color = colorProp ?? fc.color
  const describedBy = ariaDescribedby ?? fc['aria-describedby']

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current!.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <CheckboxRoot
      color={color}
      size={size}
      disabled={disabled}
      fullWidth={fullWidth}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <HiddenInput
        {...slotProps?.input}
        {...attributes}
        ref={inputRef}
        type="checkbox"
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        id={id}
        required={required}
        name={name}
        value={value}
        onChange={onChange}
        data-indeterminate={indeterminate || undefined}
        aria-describedby={describedBy}
      />
      <CheckboxIconWrapper size={size} {...slotProps?.icon}>
        <span className="cb-unchecked">{icon ?? <UncheckedIcon />}</span>
        <span className="cb-checked">{checkedIcon ?? <CheckedIcon />}</span>
        <span className="cb-indeterminate">
          <IndeterminateIcon />
        </span>
      </CheckboxIconWrapper>
      {children != null && (
        <CheckboxLabel textColor={fc.textColor} {...slotProps?.label}>
          {children}
        </CheckboxLabel>
      )}
    </CheckboxRoot>
  )
}
