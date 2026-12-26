import {
  Children,
  createElement,
  type ComponentType,
  type ElementType,
  type ReactNode,
} from 'react'
import { Linking } from 'react-native'
import { isPropValid as isNativeProp } from '@umber-style/is-prop-valid/react-native'
import { toDataSet } from '@gild-ui/shared/hybrid/dataSet'
import { hostOfTag, isHeadingTag, roleOfTag, type HybridHost } from '@gild-ui/shared/hybrid/hosts'
import { nativeTextInputProps, phoneAutoComplete } from '@gild-ui/shared/hybrid/textInput'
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

type KeyHandler = (event: { key: string; nativeEvent: unknown; preventDefault: () => void }) => void
type Step = (direction: 1 | -1) => void

/** The key event of the web, `{ key }`, from a phone's key press or its return key. */
const keyEvent = (key: string, nativeEvent: unknown) => ({
  key,
  nativeEvent,
  preventDefault: () => {},
})

/**
 * A text field of the web as a phone's text input takes it: its keyboard, `editable` and lines, the
 * value as a string, `onChange` with `event.target.value`, `onKeyDown` with `{ key }` for each key the
 * platform reports and for the return key that submits a field of one line (`onSubmitEditing` too, and
 * only there: iOS reports that key as a key press as well, which would be a second Enter), a
 * screen reader's increment and decrement for `onAdjust`, the autofill hint the phone knows, and the
 * element `host` names. What the web alone reads is left out.
 */
const phoneField = (tag: string | undefined, props: Props): Props => {
  const { value, onKeyDown, onSubmitEditing, onAdjust, host, autoComplete } = props as {
    value?: string | number
    onKeyDown?: KeyHandler
    onSubmitEditing?: (event: unknown) => void
    onAdjust?: Step
    host?: ElementType
    autoComplete?: string
  }
  const isOneLine = tag !== 'textarea'
  return {
    ...nativeTextInputProps({ ...props, tag: tag ?? 'input' }),
    as: host,
    value: value === undefined ? undefined : String(value),
    autoComplete: phoneAutoComplete(autoComplete),
    onChange: webChange(props.onChange),
    onKeyDown: undefined,
    onKeyPress: onKeyDown
      ? (event: { nativeEvent: { key: string } }) => {
          const { key } = event.nativeEvent
          // The return key of a field of one line is its submit's, below.
          if (key === 'Enter' && isOneLine) return
          onKeyDown(keyEvent(key, event.nativeEvent))
        }
      : undefined,
    onSubmitEditing:
      onKeyDown || onSubmitEditing
        ? (event: { nativeEvent: unknown }) => {
            onKeyDown?.(keyEvent('Enter', event.nativeEvent))
            onSubmitEditing?.(event)
          }
        : undefined,
    onAdjust: undefined,
    ...(onAdjust && {
      accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
      onAccessibilityAction: (event: { nativeEvent: { actionName: string } }) =>
        onAdjust(event.nativeEvent.actionName === 'increment' ? 1 : -1),
    }),
    // The web's alone.
    onWheelStep: undefined,
    inputSize: undefined,
    autoResize: undefined,
    minRows: undefined,
    maxRows: undefined,
    name: undefined,
    required: undefined,
  }
}

/** What each kind of host reads differently from the web: the props it takes in their place. */
const forHost = (host: HybridHost, tag: string | undefined, props: Props): Props => {
  switch (host) {
    case 'text': {
      const { lines } = props
      return lines === undefined ? {} : { numberOfLines: lines, ellipsizeMode: 'tail' }
    }
    case 'textInput':
      return phoneField(tag, props)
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

/** A press event of a phone: a router's `onClick` calls `preventDefault()` on it, as on the web. */
interface NativePressEvent {
  isDefaultPrevented: () => boolean
}

/**
 * The press of an element with `href`: `onClick`, then the address opened in the system, unless
 * `onClick` called `event.preventDefault()` (an app's own navigation), as a browser follows a link.
 */
const pressOf = (onClick: unknown, href: unknown) =>
  typeof href === 'string'
    ? (event: NativePressEvent) => {
        if (typeof onClick === 'function') onClick(event)
        if (!event.isDefaultPrevented()) void Linking.openURL(href)
      }
    : onClick

/** A toggle button's state, which a phone reads as `aria-checked`: it has no `aria-pressed`. */
const checkedOf = (pressed: unknown) =>
  pressed === 'mixed' ? 'mixed' : pressed === true || pressed === 'true'

/**
 * The role a phone is told: the element's own, else a toggle's, a link's, a heading's, a button's, or
 * that of its tag's landmark or list (`nav`, `ul`, `ol`, `li`).
 */
const roleOf = (own: HybridHost, tag: string | undefined, props: Props) => {
  if (props.role !== undefined) return props.role
  if (props['aria-pressed'] !== undefined) return 'togglebutton'
  if (props.href !== undefined) return 'link'
  if (tag !== undefined && isHeadingTag(tag)) return 'heading'
  if (own === 'pressable') return 'button'
  return tag === undefined ? undefined : roleOfTag(tag)
}

/** The current item of a set (`aria-current`), which a phone's screen reader has not: it is told the item is selected. */
const selectedOf = (current: unknown) =>
  current === undefined || current === false || current === 'false' ? undefined : true

/**
 * The props of a base element of the kind `own` as a phone takes them: `as` is the host of its tag (a
 * heading a text with `role="heading"`, a `button` a pressable) or the component it names,
 * `data-testid` is `testID` and the other `data-*` attributes one `dataSet` (which the web build of an app
 * writes back as `data-*` attributes), `onClick` is `onPress` (and makes a plain view pressable; with `href` it opens the address), a
 * pressable is always the platform's (and a scroll view given the tag of a box), `aria-pressed` is a
 * toggle's `aria-checked`, `aria-current` is `aria-selected`, and the host's own props are mapped
 * (`forHost`).
 */
const mapPropsOf =
  (own: HybridHost) =>
  ({ as, 'data-testid': dataTestId, onClick, 'aria-current': current, ...props }: Props): Props => {
    const tag = typeof as === 'string' ? as : undefined
    const isPressed = as === undefined && own === 'view' && onClick !== undefined
    // A pressable is the platform's own, whatever tag the web renders: the tag is the web's alone. So
    // is a scroll view given the tag of a box (a list that scrolls, `ul`): it keeps scrolling.
    const isTagged =
      tag !== undefined &&
      own !== 'pressable' &&
      !(own === 'scrollView' && hostOfTag(tag) === 'view')
    const untagged = isPressed ? 'pressable' : own
    const host = isTagged ? hostOfTag(tag) : untagged
    const element = as !== undefined && tag === undefined ? as : hosts[host]
    const pressed = props['aria-pressed']
    return {
      ...defined({ ...toDataSet(props), ...forHost(host, tag, props) }),
      ...defined({
        as: element === hosts[own] ? undefined : element,
        testID: dataTestId,
        onPress: pressOf(onClick, props.href),
        role: roleOf(own, tag, props),
        'aria-checked': pressed === undefined ? undefined : checkedOf(pressed),
        'aria-selected': props['aria-selected'] ?? selectedOf(current),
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

// The props a base element of a phone reads itself, which no platform view knows: the scroll view's.
const BASE_PROPS = new Set(['axes', 'hidesScrollbar'])
const isBaseProp = (prop: string) => BASE_PROPS.has(prop) || isNativeProp(prop)

/**
 * How `styled` styles a target on a phone: a base element takes the props the platform's views know,
 * mapped from the web's first (`mapPropsOf`); a component every prop its filter lets through, with its
 * `as` handed back. A tag is given to the binding as it is, which refuses it: a phone has no tags.
 */
export const platformOptions: PlatformOptions = (target) => {
  const kind = hostKindOf(target)
  if (kind) return { target, isAttribute: isBaseProp, mapProps: mapPropsOf(kind) }
  if (typeof target === 'string') return { target, isAttribute: isNativeProp }
  return {
    target: forwardingAs(target as ComponentType<Props>),
    isAttribute: anyProp,
    mapProps: ({ as, ...props }) => ({ ...props, webAs: as }),
  }
}
