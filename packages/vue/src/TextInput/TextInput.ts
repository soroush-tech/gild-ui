import {
  defineComponent,
  h,
  type InputHTMLAttributes,
  type SlotsType,
  type TextareaHTMLAttributes,
} from 'vue'
import { useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, flag, type SharedProps, type Tag } from '../props'
import { mergeOverrides } from '../overrides'
import { TextAreaAutoResize } from './TextAreaAutoResize'
import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { system, get, space } from '@soroush.tech/styled-system'
import { inputVariantStyles } from '../../../react/src/utils/inputVariantStyles'
import { getFocusRing, getInputMinWidth } from '../../../react/src/utils/inputStyles'
import { splitAttributes } from '../../../react/src/utils/splitAttributes'
import { themeDefault } from '@gild-ui/core/theme'
import type { StyleTheme, Theme } from '../../../react/src/theme/themes'
import type {
  TextInputColor,
  TextInputProps as SharedTextInputProps,
  TextInputSize,
  TextInputTextColor,
  TextInputVariant,
} from '../../../react/src/TextInput/TextInput.types'

export type {
  TextInputClasses,
  TextInputColor,
  TextInputOwnerState,
  TextInputSize,
  TextInputSlot,
  TextInputTextColor,
  TextInputThemeConfig,
  TextInputVariant,
} from '../../../react/src/TextInput/TextInput.types'

/** The attributes of the native element: of an input and of a textarea, without `style`. */
type InputAttributes = Omit<InputHTMLAttributes & TextareaHTMLAttributes, 'style'>

/**
 * The props of `TextInput`: the shared props of `@gild-ui/react`, with the components as tags or
 * components, the attributes of the native element in Vue's form, and `modelValue` for `v-model`
 * (`value` still works). `onChange` is the listener of the `change` event, below.
 */
export type TextInputProps = SharedProps<
  SharedTextInputProps,
  'components' | 'inputComponent' | 'inputProps'
> & {
  components?: { Input?: Tag; Root?: Tag }
  inputComponent?: Tag
  inputProps?: InputAttributes
  modelValue?: NonNullable<SharedTextInputProps['value']>
}

/** What a `TextInput` emits: `change` on every edit, as the `onChange` of React fires, and `update:modelValue` for `v-model`. */
export type TextInputEmits = {
  change: (event: Event) => true
  'update:modelValue': (value: string) => true
}

// --- Root ---

interface TextInputRootProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  color?: TextInputColor
  textColor?: TextInputTextColor
  variant?: TextInputVariant
  error?: boolean
  disabled?: boolean
  fullWidth?: boolean
  borderRadius?: keyof Theme['radii']
}

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'as',
  'color',
  'textColor',
  'variant',
  'error',
  'disabled',
  'fullWidth',
])

// --- Styling functions ---

const baseStyle = {
  display: 'inline-flex',
  alignItems: 'center' as const,
  transition: 'border-color 0.15s ease',
}

// Plain function - get() for safe dot-notation traversal.
// Without a `textColor` the value is set in the accent `color`, as a Select's is.
const backgroundStyle = ({
  theme,
  textColor,
  color = themeDefault(theme, 'color', 'primary'),
}: TextInputRootProps & { theme: StyleTheme }) => {
  return {
    backgroundColor: get(theme, `background.${themeDefault(theme, 'inputBg', 'terminal')}`),
    color: textColor ? get(theme, `text.${textColor}`) : get(theme, `palette.${color}.main`),
    fontFamily: get(theme, 'fonts.body'),
    fontSize: get(theme, 'fontSizes.1'),
    lineHeight: get(theme, 'lineHeights.base'),
  }
}

const colorBorder = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: TextInputRootProps & { theme: StyleTheme }) => {
  return {
    borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.light`),
  }
}

// Keyboard-only focus ring on the wrapper (the inner input keeps `outline: none`).
// Covers every variant, including the borderless `default` / `text` that the
// `:focus-within` border-color change alone can't show.
const focusVisibleRing = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: TextInputRootProps & { theme: StyleTheme }) => ({
  '&:has(:focus-visible)': getFocusRing(theme, color, error),
})

const focusWithinColor = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: TextInputRootProps & { theme: StyleTheme }) => ({
  '&:focus-within': {
    borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.main`),
  },
})

const borderRadiusStyle = ({
  variant: v = 'default',
  borderRadius,
  theme,
}: TextInputRootProps & { theme?: StyleTheme }) => {
  if (v === 'underline' || v === 'text' || !borderRadius) return {}
  return { borderRadius: get(theme, `radii.${borderRadius}`) }
}

const layoutStyles = ({
  theme,
  fullWidth,
  disabled,
}: TextInputRootProps & { theme: StyleTheme }) => ({
  minWidth: getInputMinWidth(theme),
  ...(fullWidth ? ({ display: 'flex', width: '100%' } as const) : {}),
  ...(disabled ? ({ opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' } as const) : {}),
})

// --- Native elements ---

const nativeBaseStyles = {
  flex: 1,
  minWidth: 0,
  width: '100%',
  border: 'none',
  outline: 'none',
  background: 'transparent',
  color: 'inherit',
  fontFamily: 'inherit',
  lineHeight: 'inherit',
  '&::placeholder': {
    color: 'inherit',
    opacity: 0.5,
  },
  '&:disabled': {
    cursor: 'not-allowed',
  },
}

const textAreaBaseStyles = {
  resize: 'none' as const,
  overflow: 'auto' as const,
}

// The input, or the component of `inputComponent`. The native `size` (character width) conflicts with
// the visual size token: `size` drives the styles, and `inputSize` is what the element gets.
const InputBase = defineComponent(
  (props: { inputSize?: number; inputComponent?: Tag }, { attrs }) =>
    () =>
      h(props.inputComponent ?? 'input', { ...attrs, size: props.inputSize }),
  {
    name: 'InputBase',
    inheritAttrs: false,
    props: { inputSize: Number, inputComponent: { type: null } },
  }
)

const widthStyles = system({ width: true, minWidth: true, maxWidth: true })

const sizeVariants = ({ theme, size }: { size: TextInputSize; theme: StyleTheme }) => {
  const s = theme.sizes[size]
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
  }
}

const TextInputRoot = styled('div', {
  name: 'TextInput',
  label: 'TextInput',
  shouldForwardProp,
  systemProps: [space, widthStyles],
})(
  baseStyle,
  inputVariantStyles,
  borderRadiusStyle,
  colorBorder,
  focusWithinColor,
  focusVisibleRing,
  backgroundStyle,
  layoutStyles
)

const StyledInput = styled(InputBase, {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputInput',
})(nativeBaseStyles, sizeVariants)

const shouldForwardInputProps = (prop: string) => prop !== 'size'

// Fixed-rows only - scrolls when content overflows.
const StyledTextarea = styled('textarea', {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputTextarea',
  shouldForwardProp: shouldForwardInputProps,
})(nativeBaseStyles, textAreaBaseStyles, sizeVariants)

// Auto-grow - TextAreaAutoResize owns the resize behavior; style applied here.
const StyledAutoResizeTextarea = styled(TextAreaAutoResize, {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputTextarea',
  shouldForwardProp: shouldForwardInputProps,
})(nativeBaseStyles, textAreaBaseStyles, sizeVariants)

/** The value of the field an event came from, which is the target of an `input` event. */
const valueOf = (event: Event) => {
  const { target } = event
  return target && 'value' in target && typeof target.value === 'string' ? target.value : ''
}

// --- Public component ---

export const TextInput = defineComponent<
  TextInputProps,
  TextInputEmits,
  string,
  SlotsType<Record<never, never>>
>(
  (props, { attrs, emit }) => {
    const theme = useTheme()
    return () => {
      const { class: className, style: _style, ...others } = attrs
      // The `data-*` and `aria-*` attributes go to the native element, the one the user types in; the
      // style props, `style` and `class` go to the frame, the visible box around it.
      const [attributes, otherAttributes] = splitAttributes(others)
      const { classes, components, inputProps, slotProps, multiline, rows, resize, minRows } = props
      const { value } = theme
      const size = props.size ?? themeDefault(value, 'size', 'md')
      const color = props.color ?? themeDefault(value, 'color', 'primary')
      const type = props.type ?? 'text'
      const isAutoResize = resize ?? false
      // rows > 1 implicitly enables multiline; rows === 1 stays as <input>
      const isMultiline = (multiline ?? false) || (rows !== undefined && Number(rows) > 1)
      const isTextarea = (isAutoResize || isMultiline) && (!type || type === 'text')
      const inputComponent = props.inputComponent ?? components?.Input

      const inputElProps = {
        ...inputProps,
        id: props.id,
        name: props.name,
        disabled: props.disabled ?? false,
        required: props.required ?? false,
        autocomplete: props.autoComplete,
        autofocus: props.autoFocus,
        placeholder: props.placeholder,
        readonly: props.readOnly,
        value: props.modelValue ?? props.value,
        onInput: (event: Event) => {
          emit('update:modelValue', valueOf(event))
          emit('change', event)
        },
        ...mergeOverrides(
          { class: inputProps?.class },
          { className: classes?.input },
          slotProps?.input
        ),
        ...attributes,
        type: isTextarea ? undefined : type,
        rows: isMultiline && rows !== undefined ? Number(rows) : undefined,
        size,
        'aria-describedby': attributes['aria-describedby'] ?? inputProps?.['aria-describedby'],
      }

      let inputElement = h(StyledInput, {
        inputComponent,
        // One character wide unless asked for more: the field is as wide as `theme.defaults.inputMinWidth`,
        // as every input is, not as wide as twenty characters of its font.
        inputSize: props.inputSize ?? (inputComponent ? undefined : 1),
        ...inputElProps,
      })
      if (isTextarea) {
        inputElement = isAutoResize
          ? h(StyledAutoResizeTextarea, {
              ...inputElProps,
              cols: 1,
              minRows: minRows ?? rows,
              maxRows: props.maxRows,
            })
          : h(StyledTextarea, { ...inputElProps, cols: 1 })
      }

      return h(
        TextInputRoot,
        {
          as: components?.Root,
          color,
          textColor: props.textColor,
          variant: props.variant ?? themeDefault(value, 'inputVariant', 'default'),
          error: props.error ?? false,
          disabled: props.disabled ?? false,
          fullWidth: props.fullWidth ?? false,
          borderRadius: props.borderRadius,
          ...mergeOverrides(slotProps?.root, {
            style: props.style,
            class: [classes?.root, className],
          }),
          // The style props, and the attributes of the root, in the order they were given.
          ...otherAttributes,
        },
        () => inputElement
      )
    }
  },
  {
    name: 'TextInput',
    inheritAttrs: false,
    props: {
      ...declare(
        'borderRadius',
        'autoComplete',
        'autoFocus',
        'classes',
        'components',
        'color',
        'textColor',
        'id',
        'inputComponent',
        'inputProps',
        'inputSize',
        'maxRows',
        'minRows',
        'name',
        'placeholder',
        'rows',
        'size',
        'type',
        'variant',
        'value',
        'modelValue',
        'slotProps',
        'style'
      ),
      disabled: flag,
      error: flag,
      fullWidth: flag,
      multiline: flag,
      readOnly: flag,
      required: flag,
      resize: flag,
    },
    emits: {
      change: () => true,
      'update:modelValue': () => true,
    },
    slots: {},
  }
)
