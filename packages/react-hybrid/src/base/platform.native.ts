import {
  Children,
  createElement,
  type ComponentType,
  type ElementType,
  type ReactNode,
} from 'react'
import { isPropValid as isNativeProp } from '@umber-style/is-prop-valid/react-native'
import { hostOfTag, isHeadingTag, type HybridHost } from '@gild-ui/shared/hybrid/hosts'
import { nativeTextInputProps } from '@gild-ui/shared/hybrid/textInput'
import { hostKindOf, hosts } from './bases'
import type { ImageFit, PlatformOptions } from './types'

// What a component written once for the web means on a phone. The engine's binding for phones runs
// `mapProps` first, on every render, so what is mapped here is what everything after it reads: the
// filter, the styles and the element. A component never says any of this itself.

type Props = Record<string, unknown>

/** The keys whose value is `undefined` left out: on a phone such a key would replace a default. */
const defined = (props: Props): Props =>
  Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined))

/** How an image of the web fills its box, as a phone's image names it. */
const RESIZE_MODES: Record<ImageFit, string> = {
  cover: 'cover',
  contain: 'contain',
  fill: 'stretch',
  none: 'center',
}

const isText = (child: unknown): child is string | number =>
  typeof child === 'string' || typeof child === 'number'

/**
 * A phone draws text only inside a text: each run of adjacent strings and numbers among `children`
 * becomes one text, so `Hello {name}` is one. Elements stay as they are.
 */
const wrapText = (children: unknown): unknown => {
  const list = Children.toArray(children as ReactNode)
  if (!list.some(isText)) return children
  const wrapped: ReactNode[] = []
  let run: (string | number)[] = []
  const flush = () => {
    if (run.length === 0) return
    wrapped.push(createElement(hosts.text, { key: `text-${wrapped.length}` }, ...run))
    run = []
  }
  for (const child of list) {
    if (isText(child)) run.push(child)
    else {
      flush()
      wrapped.push(child)
    }
  }
  flush()
  return wrapped.length === 1 ? wrapped[0] : wrapped
}

/** `event.target.value` of the web, built from the change event of a phone's text input. */
const webChange = (handler: unknown) =>
  typeof handler === 'function'
    ? (event: { nativeEvent: { text: string } }) => {
        const target = { value: event.nativeEvent.text }
        handler({ ...event, target, currentTarget: target })
      }
    : undefined

/** What each kind of host reads differently from the web: the props it takes in their place. */
const forHost = (host: HybridHost, tag: string | undefined, props: Props): Props => {
  switch (host) {
    case 'text': {
      const { lines } = props
      return lines === undefined ? {} : { numberOfLines: lines, ellipsizeMode: 'tail' }
    }
    case 'textInput':
      return {
        ...nativeTextInputProps({ ...props, tag: tag ?? 'input' }),
        onChange: webChange(props.onChange),
      }
    case 'image': {
      const { src, alt, fit } = props as { src?: string; alt?: string; fit?: ImageFit }
      return {
        source: src === undefined ? undefined : { uri: src },
        accessible: alt === '' ? false : undefined,
        resizeMode: fit === undefined ? undefined : RESIZE_MODES[fit],
      }
    }
    default:
      return { children: wrapText(props.children) }
  }
}

/**
 * The props of a base element of the kind `own` as a phone takes them: `as` is the host of its tag (a
 * heading a text with `role="heading"`, a `button` a pressable) or the component it names,
 * `data-testid` is `testID`, `onClick` is `onPress` (and makes a plain view pressable), and the host's
 * own props are mapped (`forHost`).
 */
const mapPropsOf =
  (own: HybridHost) =>
  ({ as, 'data-testid': dataTestId, onClick, ...props }: Props): Props => {
    const tag = typeof as === 'string' ? as : undefined
    const isPressed = as === undefined && own === 'view' && onClick !== undefined
    const host = tag === undefined ? (isPressed ? 'pressable' : own) : hostOfTag(tag)
    const element = as !== undefined && tag === undefined ? as : hosts[host]
    return {
      ...defined({ ...props, ...forHost(host, tag, props) }),
      ...defined({
        as: element === hosts[own] ? undefined : element,
        testID: dataTestId,
        onPress: onClick,
        role: props.role ?? (tag !== undefined && isHeadingTag(tag) ? 'heading' : undefined),
      }),
    }
  }

const forwarding = new WeakMap<object, ElementType>()
/**
 * A component the binding renders with its `as` given back: the binding takes `as` to replace what it
 * renders, and a component that `styled` did not make (`Typography`) reads `as` itself, as on the web.
 */
const forwardingAs = (component: ComponentType<Props>): ElementType => {
  const known = forwarding.get(component)
  if (known) return known
  const Forwarding = ({ webAs, ...props }: Props) =>
    createElement(component, webAs === undefined ? props : { ...props, as: webAs })
  forwarding.set(component, Forwarding)
  return Forwarding
}

const anyProp = () => true

/**
 * How `styled` styles a target on a phone: a base element takes the props the platform's views know,
 * mapped from the web's first (`mapPropsOf`); a component every prop its filter lets through, with its
 * `as` handed back. A tag is given to the binding as it is, which refuses it: a phone has no tags.
 */
export const platformOptions: PlatformOptions = (target) => {
  const kind = hostKindOf(target)
  if (kind) return { target, isAttribute: isNativeProp, mapProps: mapPropsOf(kind) }
  if (typeof target === 'string') return { target, isAttribute: isNativeProp }
  return {
    target: forwardingAs(target as ComponentType<Props>),
    isAttribute: anyProp,
    mapProps: ({ as, ...props }) => ({ ...props, webAs: as }),
  }
}
