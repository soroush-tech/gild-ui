import { transition } from '@umber-style/motion'
import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { system, get, space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type {
  TextInputColor,
  TextInputSize,
  TextInputTextColor,
  TextInputVariant,
} from '../props/TextInput'
import type { StyleTheme, Theme } from '../theme/themes'
import { inputFrameStyles } from './inputFrame'

// --- Root ---------------------------------------------------------------------

/** What the styles of the root read: its resolved props. */
export interface TextInputRootProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  color?: TextInputColor
  textColor?: TextInputTextColor
  variant?: TextInputVariant
  error?: boolean
  disabled?: boolean
  fullWidth?: boolean
  borderRadius?: keyof Theme['radii']
}

type RootStyleProps = TextInputRootProps & { theme: StyleTheme }

export const textInputShouldForwardProp = createShouldForwardProp([
  ...props,
  'as',
  'color',
  'textColor',
  'variant',
  'error',
  'disabled',
  'fullWidth',
])

const baseStyle = {
  display: 'inline-flex',
  alignItems: 'center' as const,
  ...transition({ property: 'border-color', duration: 150, easing: 'ease' }),
}

// Plain function - get() for safe dot-notation traversal.
// system() raw function skipped here: createParser iterates props with for...in which
// doesn't see 'variant' reliably in this styled context. Destructuring is reliable.
// Without a `textColor` the value is set in the accent `color`, as a Select's is.
const backgroundStyle = ({
  theme,
  textColor,
  color = themeDefault(theme, 'color', 'primary'),
}: RootStyleProps) => {
  return {
    backgroundColor: get(theme, `background.${themeDefault(theme, 'inputBg', 'terminal')}`),
    color: textColor ? get(theme, `text.${textColor}`) : get(theme, `palette.${color}.main`),
    fontFamily: get(theme, 'fonts.body'),
    fontSize: get(theme, 'fontSizes.1'),
    lineHeight: get(theme, 'lineHeights.base'),
  }
}

/** The styles of the root, the frame around the native element, in the order they are written. */
export const textInputStyles = inputFrameStyles(baseStyle, backgroundStyle)

/** The style props of the root. */
export const textInputSystemProps = [space, system({ width: true, minWidth: true, maxWidth: true })]

// --- Native elements ----------------------------------------------------------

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

/** The styles of the native `<input>`. */
export const textInputInputStyles = [nativeBaseStyles, sizeVariants] as const

/** The styles of the native `<textarea>`, fixed or growing with its content. */
export const textInputTextareaStyles = [nativeBaseStyles, textAreaBaseStyles, sizeVariants] as const

/**
 * The native `size` (character width) conflicts with the visual size token: `size` drives the styles,
 * and is not passed to the element.
 */
export const textInputShouldForwardInputProp = (prop: string) => prop !== 'size'
