import type { Component, HTMLAttributes, VNodeChild } from 'vue'
import { mergeOverrides, type SlotProps, type StyleOverride } from './overrides'

// How a component's Vue props are derived from the shared interface of `@gild-ui/react` (its
// `<Name>.types.ts`), so a prop is declared once and the two packages cannot drift: the shared props
// without what React has and Vue has another form of, and the Vue forms of those.

/**
 * The members of the React props that have no member of the same name in Vue: the content (`children`
 * is the default slot), the class (`className` is `class`), and what only React's DOM has.
 */
export type ReactOnly =
  | 'children'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'suppressContentEditableWarning'
  | 'suppressHydrationWarning'
  | 'defaultChecked'
  | 'defaultValue'

/** The name of a listener: `onClick`. */
export type ListenerKey = `on${Capitalize<string>}`

/**
 * The shared props as Vue has them: without the React-only members, without the listeners (which Vue
 * types from its own attributes), and without `Replaced`, the members a component types again.
 */
export type SharedProps<Shared, Replaced extends PropertyKey = never> = {
  [K in keyof Shared as K extends ReactOnly | ListenerKey | Replaced ? never : K]: Shared[K]
}

/** The listeners of the Vue attributes of an element, and the `class` of any element. */
export type Listeners<Attributes> = Pick<Attributes, keyof Attributes & ListenerKey> &
  Pick<HTMLAttributes, 'class'>

/** What a slot gives a component: the content of the default slot, or of a named one. */
export type Slot = () => VNodeChild

/** The element a component renders as, by tag name or by component. */
export type Tag = string | Component

/**
 * The runtime declaration of props, which Vue needs to turn `full-width` into `fullWidth` and to cast a
 * bare `<Button loading>` to `true`. A component declares its own props, and not the style props
 * (`m`, `flexDirection`, ...): those stay attributes, written in camelCase, in the order they are given,
 * which is the order their styles are written in, as it is in `@gild-ui/react`.
 */
export const declare = (...names: readonly string[]): Record<string, null> =>
  Object.fromEntries(names.map((name) => [name, null]))

/** A boolean prop that is `undefined` when it is not given, so that a default can fill it in (Vue casts it to `false`). */
export const flag = { type: Boolean, default: undefined }

/**
 * The props that hold a value, as an object: the declared props that were not given are `undefined` in
 * Vue, which a style would read as a value.
 */
export const given = (props: object): Record<string, unknown> =>
  Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined))

/**
 * What a component gives its root element: the attributes it was given, its declared props that hold
 * a value, and the overrides of `slotProps.root`, `style` and `class` merged.
 */
export function rootProps(
  props: { slotProps?: SlotProps<string>; style?: StyleOverride },
  attrs: Readonly<Record<string, unknown>>
): Record<string, unknown> {
  const { slotProps, style, ...rest } = props
  return {
    ...attrs,
    ...given(rest),
    ...mergeOverrides(slotProps?.root, { style, class: attrs.class }),
  }
}
