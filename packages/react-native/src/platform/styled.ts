import { createContext, createElement, useContext, type ElementType } from 'react'
import { Image, Pressable, Text, TextInput, View } from 'react-native'
import { styled as nativeStyled } from '@umber-style/react-native'
import { isPropValid as isWebProp } from '@umber-style/is-prop-valid/react'
import { isPropValid as isNativeProp } from '@umber-style/is-prop-valid/react-native'

type Tag = string | ElementType
type NativeCreate = ReturnType<typeof nativeStyled>
type StyledOptions = NonNullable<Parameters<typeof nativeStyled>[1]>

// The base elements: what a tag of the web is on a phone. A component of `@gild-ui/react` is
// written once over `styled('div', ...)`, `styled('span', ...)`, ... and this table is the one
// place that says what each is on iOS and Android. Any tag not named is a `View`.
const hosts: Record<string, ElementType> = {
  button: Pressable,
  img: Image,
  input: TextInput,
  textarea: TextInput,
  p: Text,
  span: Text,
  label: Text,
  a: Text,
  strong: Text,
  em: Text,
  small: Text,
  code: Text,
  time: Text,
  h1: Text,
  h2: Text,
  h3: Text,
  h4: Text,
  h5: Text,
  h6: Text,
}
const headings = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])

/** The element a tag stands for; a component stands for itself. */
export const hostOf = (tag: Tag): ElementType =>
  typeof tag === 'string' ? (hosts[tag] ?? View) : tag

/**
 * Which props reach the element. A component of the web filters its props with the web's list (what
 * `createShouldForwardProp` of the style props does), which has no `testID` and has `className`. On a
 * phone a prop reaches the element when the native views know it, and the filter of the component
 * agrees whenever the web's list knows the prop too; a prop only the phone knows (`testID`,
 * `accessibilityLabel`) is not one the component filters out. `className` and `data-*` are not native
 * props: they are accepted and not passed on.
 */
const forwardsProp = (filter: ((prop: string) => boolean) | undefined) => (prop: string) =>
  isNativeProp(prop) && (isWebProp(prop) ? (filter?.(prop) ?? true) : true)

const keyboards: Record<string, string> = {
  email: 'email-address',
  number: 'numeric',
  tel: 'phone-pad',
  url: 'url',
}

interface WebProps {
  as?: Tag
  role?: string
  type?: string
  rows?: number | string
  disabled?: boolean
  readOnly?: boolean
  onClick?: unknown
  onPress?: unknown
  onChange?: unknown
  'data-testid'?: string
  testID?: string
}

// A text inherits its color from the page on the web (`body` of the global styles is `text.initial`),
// and a phone's text inherits only from a text around it. So a text with no color of its own takes
// `text.initial`, unless it is inside another text, which it then follows.
const InText = createContext(false)
const defaultColor = ({
  theme,
  nestedText,
}: {
  theme: { text: { initial: string } }
  nestedText?: boolean
}) => (nestedText ? {} : { color: theme.text.initial })

/** What `value` of a text input reads as `event.target.value`, built from the native change event. */
const webChange = (handler: unknown) =>
  typeof handler === 'function'
    ? (event: { nativeEvent: { text: string } }) => {
        const target = { value: event.nativeEvent.text }
        handler({ ...event, target, currentTarget: target })
      }
    : undefined

/** The props of a text input of the web as the native one takes them. */
const textInputProps = (
  tag: Tag | undefined,
  { type, rows, disabled, readOnly, onChange }: WebProps
) => ({
  editable: !(disabled || readOnly),
  secureTextEntry: type === 'password' || undefined,
  keyboardType: type === undefined ? undefined : keyboards[type],
  multiline: tag === 'textarea' || undefined,
  numberOfLines: rows === undefined ? undefined : Number(rows),
  onChange: webChange(onChange),
})

/**
 * What a component of the web writes and a native element reads differently: `as` takes a tag, a
 * heading tag says so to the screen reader, `data-testid` is the one `data-*` attribute that has a
 * native name (`testID`), `onClick` is `onPress`, and a text input takes its props as the native one
 * names them (`textInputProps`).
 */
function withTags(Styled: ReturnType<NativeCreate>, tag: Tag): ElementType {
  const Tagged = ({
    as,
    role,
    'data-testid': dataTestId,
    testID = dataTestId,
    onClick,
    onPress = onClick,
    ...props
  }: WebProps) => {
    const target = as ?? tag
    const isInput = hostOf(target) === TextInput
    const nestedText = useContext(InText)
    const element = createElement(Styled, {
      ...props,
      nestedText,
      ...(isInput && textInputProps(target, props)),
      testID,
      onPress,
      as: as === undefined ? undefined : hostOf(as),
      role: role ?? (typeof target === 'string' && headings.has(target) ? 'heading' : undefined),
    })
    return hostOf(target) === Text
      ? createElement(InText.Provider, { value: true }, element)
      : element
  }
  return Tagged
}

// A function style of the web may return a list of styles (the theme's overrides and variants of a
// component come as one); the binding takes one style object from a function, so the list is merged in
// order, the later winning, as the cascade does.
const flat = (value: unknown): unknown =>
  Array.isArray(value) ? Object.assign({}, ...value.map(flat)) : value
const flattened = (style: unknown) =>
  typeof style === 'function'
    ? (...args: unknown[]) => flat(Reflect.apply(style, undefined, args))
    : style

/** `styled` of the engine's web binding, over the base elements of a phone. */
export const styled = Object.assign(
  (tag: Tag, { shouldForwardProp, ...options }: StyledOptions = {}) => {
    const create = nativeStyled(hostOf(tag), {
      ...options,
      shouldForwardProp: forwardsProp(shouldForwardProp),
    })
    const own = hostOf(tag) === Text ? [defaultColor] : []
    return (...styles: unknown[]) =>
      withTags(Reflect.apply(create, undefined, [...own, ...styles].map(flattened)), tag)
  },
  nativeStyled
)
