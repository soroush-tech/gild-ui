import {
  createContext,
  createElement,
  useContext,
  type ComponentType,
  type ElementType,
} from 'react'
import { Image, Pressable, Text, TextInput, View } from 'react-native'
import { styled as nativeStyled } from '@umber-style/react-native'
import { isPropValid as isWebProp } from '@umber-style/is-prop-valid/react'
import { isPropValid as isNativeProp } from '@umber-style/is-prop-valid/react-native'
import { toDataSet } from '@gild-ui/shared/hybrid/dataSet'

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
const natives = new Set<ElementType>([...Object.values(hosts), View])

/** The element a tag stands for; a component stands for itself. */
export const hostOf = (tag: Tag): ElementType =>
  typeof tag === 'string' ? (hosts[tag] ?? View) : tag

/**
 * Which props reach the element. A component of the web filters its props with the web's list (what
 * `createShouldForwardProp` of the style props does), which has no `testID` and has `className`. On a
 * phone a prop reaches a native element when the native views know it, and the filter of the component
 * agrees whenever the web's list knows the prop too; a prop only the phone knows (`testID`,
 * `accessibilityLabel`, `dataSet`) is not one the component filters out. `className` is not a native
 * prop: it is accepted and not passed on, and `data-*` reaches the element as `dataSet` (`withTags`). A
 * component that is not a native element (`Button`,
 * `View` of this package) takes its own props, which no native view knows (`variant`, `bg`): the filter
 * it was given decides, but for a prop only the phone knows, which it gets.
 */
const forwardsProp = (tag: Tag, filter: ((prop: string) => boolean) | undefined) => {
  const phoneOnly = (prop: string) => isNativeProp(prop) && !isWebProp(prop)
  return isElement(tag)
    ? (prop: string) => isNativeProp(prop) && (phoneOnly(prop) || (filter?.(prop) ?? true))
    : (prop: string) =>
        prop === 'webAs' || (prop !== 'nestedText' && (phoneOnly(prop) || (filter?.(prop) ?? true)))
}

/** Whether `tag` is a base element (a tag of the web, or a platform view), not a component. */
const isElement = (tag: Tag) => typeof tag === 'string' || natives.has(tag)

const forwarding = new WeakMap<object, ElementType>()
/**
 * A component as the binding renders it: given `as` back, which the binding would take to replace the
 * component (`webAs` on the way). The web's engine gives a component that `styled` did not make its
 * `as` (a `Typography` renders its own tag), and so does this.
 */
const forwardingAs = (component: ComponentType<Record<string, unknown>>): ElementType => {
  const known = forwarding.get(component)
  if (known) return known
  const Forwarding = ({ webAs, ...props }: { webAs?: Tag }) =>
    createElement(component, webAs === undefined ? props : { ...props, as: webAs })
  forwarding.set(component, Forwarding)
  return Forwarding
}

/** The keys the base element sets that are `undefined` left out: such a key would replace a default of the component. */
const defined = (props: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined))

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
 * native name (`testID`) and the others are one `dataSet` (which the web build of an app writes back as
 * `data-*` attributes), `onClick` is `onPress`, and a text input takes its props as the native one
 * names them (`textInputProps`).
 */
function withTags(
  Styled: ReturnType<NativeCreate>,
  tag: Tag
): ComponentType<WebProps & Record<string, unknown>> {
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
      ...toDataSet(props),
      nestedText,
      ...(isInput && textInputProps(target, props)),
      ...defined({
        testID,
        onPress,
        ...(isElement(tag) ? { as: as === undefined ? undefined : hostOf(as) } : { webAs: as }),
        role: role ?? (typeof target === 'string' && headings.has(target) ? 'heading' : undefined),
      }),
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

/** What a component made by `styled` below was made of: its tag, its options and its styles. */
interface Made {
  tag: Tag
  options: StyledOptions
  styles: unknown[]
}
const made = new WeakMap<object, Made>()

/** Both filters, when both are given: a prop reaches the element when each lets it through. */
const both = (
  inner: ((prop: string) => boolean) | undefined,
  outer: ((prop: string) => boolean) | undefined
) => (inner && outer ? (prop: string) => inner(prop) && outer(prop) : (inner ?? outer))

/**
 * `styled` of the engine's web binding, over the base elements of a phone. Styling a component that
 * this `styled` made makes one element of both, as the web's engine does: the inner component's tag,
 * its styles and then the new ones, and both filters. So a style prop that the inner component's own
 * style props read (`width` of `View` under `Flex`, `color` of `Typography`) is read, and an `as`
 * replaces the tag, not the inner component and its styles.
 */
export const styled = Object.assign((target: Tag, options: StyledOptions = {}) => {
  const inner = typeof target === 'string' ? undefined : made.get(target)
  const tag = inner?.tag ?? target
  const { shouldForwardProp, ...rest } = {
    ...inner?.options,
    ...options,
    shouldForwardProp: both(inner?.options.shouldForwardProp, options.shouldForwardProp),
  }
  const create = nativeStyled(
    isElement(tag) ? hostOf(tag) : forwardingAs(tag as ComponentType<Record<string, unknown>>),
    {
      ...rest,
      shouldForwardProp: forwardsProp(tag, shouldForwardProp),
    }
  )
  const own = hostOf(tag) === Text ? [defaultColor] : []
  return (...styles: unknown[]) => {
    const all = [...(inner?.styles ?? []), ...styles]
    const component = withTags(
      Reflect.apply(create, undefined, [...own, ...all].map(flattened)),
      tag
    )
    made.set(component, { tag, options: { ...rest, shouldForwardProp }, styles: all })
    return component
  }
}, nativeStyled)
