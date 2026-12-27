import { createElement, isValidElement, memo, useState, type ReactNode } from 'react'
import { vi } from 'vitest'

// The stand-in for `react-native` in the tests: the host components render a plain element and record
// the props they were given under their `testID`, so a test reads what reached the native view, and
// calls its handlers as a finger or the system would. Nothing here lays anything out.

type Props = Record<string, unknown>

const records = new Map<string, Props>()
const byName = new Map<string, Props[]>()

/** The props the host component with this `testID` rendered with last. */
export function hostProps(testID: string): Props {
  const props = records.get(testID)
  if (props === undefined)
    throw new Error(`No host component rendered with the testID "${testID}".`)
  return props
}

/** The props of each host component of this name rendered so far, in the order they rendered: for one with no `testID`. */
export function hostsOf(name: string): Props[] {
  return byName.get(name) ?? []
}

/** Forgets every host component rendered so far. */
export function forgetHosts() {
  records.clear()
  byName.clear()
}

const contextType = Symbol.for('react.context')

/** `children` inside any context providers it is wrapped in: a provider is no view, the platform lays out what it holds. */
function laidOut(children: unknown): unknown {
  let content = children
  while (
    isValidElement<{ children?: unknown }>(content) &&
    (content.type as { $$typeof?: symbol } | null)?.$$typeof === contextType
  )
    content = content.props.children
  return content
}

function record(name: string, props: Props, children: ReactNode) {
  const testID = typeof props.testID === 'string' ? props.testID : undefined
  // The engine wraps the children of a styled component in the provider of its text scope.
  const recorded = 'children' in props ? { ...props, children: laidOut(props.children) } : props
  if (testID !== undefined) records.set(testID, recorded)
  byName.set(name, [...(byName.get(name) ?? []), recorded])
  return createElement('div', { 'data-host': name, 'data-testid': testID }, children)
}

function createHost(name: string) {
  const Host = (props: Props) => record(name, props, props.children as ReactNode)
  Host.displayName = name
  return Host
}

export const View = createHost('View')
export const Text = createHost('Text')
export const Image = createHost('Image')
export const TextInput = createHost('TextInput')
export const ActivityIndicator = createHost('ActivityIndicator')
export const ScrollView = createHost('ScrollView')

/** The platform Modal renders its children only while it is visible. */
export function Modal(props: Props) {
  return props.visible === true ? record('Modal', props, props.children as ReactNode) : null
}

/** The platform Pressable: `style` and `children` may be functions of `{ pressed }`. */
function PressableStandIn(props: Props) {
  const [pressed, setPressed] = useState(false)
  const { style, children } = props
  const press = { pressed, setPressed }
  presses.set(String(props.testID), press)
  return record(
    'Pressable',
    { ...props, style: typeof style === 'function' ? style({ pressed }) : style },
    typeof children === 'function' ? (children({ pressed }) as ReactNode) : (children as ReactNode)
  )
}

const presses = new Map<string, { pressed: boolean; setPressed: (pressed: boolean) => void }>()

/** What a finger does to the `Pressable` with this `testID`. */
export const finger = {
  down: (testID: string) => presses.get(testID)?.setPressed(true),
  up: (testID: string) => presses.get(testID)?.setPressed(false),
}

export const Pressable = memo(PressableStandIn)
Pressable.displayName = 'Pressable'

type Handler = (...args: never[]) => void

function createEvents() {
  const handlers = new Set<Handler>()
  return {
    add: (handler: Handler) => {
      handlers.add(handler)
      return { remove: () => handlers.delete(handler) }
    },
    emit: () => {
      for (const handler of handlers) handler()
    },
  }
}

const appearance = createEvents()
const dimensions = createEvents()
const accessibility = createEvents()

export const Appearance = {
  getColorScheme: vi.fn((): 'light' | 'dark' | null => 'light'),
  addChangeListener: vi.fn((handler: Handler) => appearance.add(handler)),
}

export const Dimensions = {
  get: vi.fn(() => ({ width: 400, height: 800, scale: 1, fontScale: 1 })),
  addEventListener: vi.fn((_name: string, handler: Handler) => dimensions.add(handler)),
}

export const AccessibilityInfo = {
  isReduceMotionEnabled: vi.fn(() => Promise.resolve(false)),
  addEventListener: vi.fn((_name: string, handler: Handler) => accessibility.add(handler)),
  sendAccessibilityEvent: vi.fn((_node: unknown, _event: string) => {}),
}

export const StyleSheet = {
  create: vi.fn(<T>(styles: T) => styles),
  flatten: vi.fn((style: unknown) => style),
  compose: vi.fn((first: unknown, second: unknown) => [first, second]),
  hairlineWidth: 1,
  absoluteFill: { position: 'absolute' },
  absoluteFillObject: { position: 'absolute' },
}

export const Platform = {
  OS: 'ios',
  select: <T>(choices: { ios?: T; default?: T }) => choices.ios ?? choices.default,
}

export const Linking = { openURL: vi.fn(() => Promise.resolve(true)) }

/** The direction of the app's layout: left to right, swapping left and right in a right-to-left app. */
export const I18nManager = {
  getConstants: vi.fn(() => ({ isRTL: false, doLeftAndRightSwapInRTL: true })),
}

/** The style of a host component as the platform paints it: its list of styles merged in order. */
export function painted(props: Props | string): Props {
  const { style } = typeof props === 'string' ? hostProps(props) : props
  return Object.assign({}, ...(Array.isArray(style) ? style : [style]))
}

/** Calls the handler `name` of a host component (found by `testID`, or given its props), as the platform does. */
export function call(host: Props | string, name: string, ...args: unknown[]) {
  const handler = (typeof host === 'string' ? hostProps(host) : host)[name]
  if (typeof handler !== 'function') throw new Error(`The host component has no handler ${name}.`)
  return handler(...args)
}

/** How far a press is felt outside one edge of a host component: its `hitSlop` on that side, else none. */
const slopOf = (hitSlop: unknown, side: 'top' | 'bottom' | 'left' | 'right'): number =>
  typeof hitSlop === 'object' && hitSlop !== null && side in hitSlop
    ? Number(Reflect.get(hitSlop, side))
    : 0

/**
 * The area a finger presses a host component over (found by `testID`, or given its props): drawn
 * `width` by `height`, and its `hitSlop` round that.
 */
export function pressArea(host: Props | string, width: number, height: number) {
  const { hitSlop } = typeof host === 'string' ? hostProps(host) : host
  return {
    width: width + slopOf(hitSlop, 'left') + slopOf(hitSlop, 'right'),
    height: height + slopOf(hitSlop, 'top') + slopOf(hitSlop, 'bottom'),
  }
}
