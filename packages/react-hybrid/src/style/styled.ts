import type { ElementType, FunctionComponent, Ref } from 'react'
import { platformOptions } from '../base/platform'
import type { AttributeTest } from '../base/types'
import {
  styled as engineStyled,
  type SharedAnyStyleInput,
  type SharedStyleInput,
  type SharedStyledComponent,
  type StyleTheme,
} from '../engine/styleEngine'
import type { SystemParser } from './systemProps'

/**
 * Gild UI's additions to the engine's options of `styled`. A root that passes `name` takes the looks of
 * `theme.components[name]`: `styleOverrides` (by `slot`) and `variants`, after the component's own
 * styles, so the theme wins. `systemProps` come last of all, so an instance's style props win over both.
 */
export interface ThemeCustomizationOptions {
  /** The key of `theme.components` whose `styleOverrides` and `variants` this root takes. */
  name?: string
  /** The `styleOverrides` slot this root is. Default: `'root'`. */
  slot?: string
  /** The style-prop parsers (`space`, `layout`, ...), read after every other style. */
  systemProps?: readonly SystemParser[]
  /** The styles of `styleOverrides` that apply, in place of `styleOverrides[slot]` (for overrides keyed by a prop). */
  overridesResolver?: (
    props: Record<string, unknown>,
    styleOverrides: Record<string, unknown>
  ) => unknown
  /**
   * The component's own props that a style-prop parser must not read: `size` of a component whose
   * sizes are its own (`sm`, `md`), which `layout` would read as a width.
   */
  ownProps?: readonly string[]
}

/** A filter of the props that reach the element: the platform's test of an attribute is its second argument. */
export type ShouldForwardProp = (prop: string, isAttribute: AttributeTest) => boolean

/** The options of `styled`: the engine's label and class, the filter, and the theme's. */
export interface HybridStyledOptions extends ThemeCustomizationOptions {
  /** The label of the component's class on the web, and its name in the warnings. */
  label?: string
  /** A class of your own that the element always has, on the web. */
  target?: string
  /** Whether a prop reaches the element: a component's own filter, or one of yours. */
  shouldForwardProp?: ShouldForwardProp
}

/**
 * `styled` of Gild UI on both platforms: a base element, a component of this package or any component,
 * and its options; then its styles, shared styles typed with `StyleTheme`. Style a component of this
 * package or a base element, never a tag: a phone has none.
 */
export type HybridStyled = <C extends ElementType>(
  target: C,
  options?: HybridStyledOptions
) => <P extends object = object>(
  ...styles: SharedStyleInput<StyleTheme, P>[]
) => SharedStyledComponent<C, P>

interface ComponentThemeConfig {
  styleOverrides?: Record<string, unknown>
  variants?: ReadonlyArray<{ props: Record<string, unknown>; style: unknown }>
}

type Props = Record<string, unknown>

const resolveStyle = (style: unknown, props: Props) =>
  typeof style === 'function' ? style({ theme: props.theme, ownerState: props }) : style

const matchesProps = (props: Props, matcher: Props) =>
  Object.entries(matcher).every(([key, value]) => props[key] === value)

const isPlainObject = (value: unknown): value is Props =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Styles merged in order, as the cascade does: the later wins, key by key, inside nested parts too. */
const mergeStyles = (styles: readonly unknown[]): Props =>
  styles.reduce<Props>((merged, style) => {
    if (!isPlainObject(style)) return merged
    for (const [key, value] of Object.entries(style))
      merged[key] =
        isPlainObject(value) && isPlainObject(merged[key])
          ? mergeStyles([merged[key], value])
          : value
    return merged
  }, {})

/**
 * The looks `theme.components[name]` gives a root: its `styleOverrides[slot]` (or what
 * `overridesResolver` picks) and, for the root slot, each variant whose props match. One style object,
 * as the binding for phones takes one from a function. A base element of the web that renders a slot
 * of its own (a control's hidden input) takes it too.
 */
export const themeStyles =
  (name: string, slot: string, overridesResolver: ThemeCustomizationOptions['overridesResolver']) =>
  (props: Props) => {
    const theme = props.theme as { components?: Record<string, ComponentThemeConfig | undefined> }
    const config = theme.components?.[name]
    if (!config) return null
    const applied: unknown[] = []
    if (config.styleOverrides)
      applied.push(
        overridesResolver
          ? overridesResolver(props, config.styleOverrides)
          : resolveStyle(config.styleOverrides[slot], props)
      )
    if (slot === 'root')
      for (const entry of config.variants ?? [])
        if (matchesProps(props, entry.props)) applied.push(resolveStyle(entry.style, props))
    return mergeStyles(applied)
  }

/** The style-prop parsers, reading the props without the component's own names among them. */
const readingAround = (parsers: readonly SystemParser[], ownProps: readonly string[]) =>
  ownProps.length === 0
    ? parsers
    : parsers.map(
        (parser) => (props: object) =>
          parser(
            Object.fromEntries(Object.entries(props).filter(([key]) => !ownProps.includes(key)))
          )
      )

/** What a component made by `styled` was made of: its base, its filters, its styles and its style props. */
interface Made {
  base: ElementType
  label: string | undefined
  filters: readonly ShouldForwardProp[]
  styles: readonly SharedAnyStyleInput<StyleTheme>[]
  systemProps: readonly SystemParser[]
  ownProps: readonly string[]
}
const made = new WeakMap<object, Made>()

/**
 * Gild UI's `styled`. Styling a component it made (`styled(View)` in `Flex`) styles that component's
 * base again, as one element on both platforms: the base's own styles, the inner styles and looks, then
 * the outer ones, then the style props of every level, inner first; a prop reaches the element when every
 * filter lets it through. On the web this is one rule, in the engine's layer of components: a base renders
 * its element unstyled, since a class of the engine given to a styled element is written again, as an
 * override.
 */
export const styled: HybridStyled = (target, options = {}) => {
  const {
    name,
    slot = 'root',
    systemProps = [],
    overridesResolver,
    ownProps = [],
    shouldForwardProp,
    label,
    ...engineOptions
  } = options
  const inner = made.get(target as object)
  return (...styles) => {
    const all: Made = {
      base: inner?.base ?? target,
      label: label ?? inner?.label,
      filters: [...(inner?.filters ?? []), ...(shouldForwardProp ? [shouldForwardProp] : [])],
      styles: [
        ...(inner?.styles ?? []),
        ...styles,
        ...(name === undefined ? [] : [themeStyles(name, slot, overridesResolver)]),
      ],
      systemProps: [...(inner?.systemProps ?? []), ...systemProps],
      ownProps: [...(inner?.ownProps ?? []), ...ownProps],
    }
    const { target: element, isAttribute, mapProps, styles: own = [] } = platformOptions(all.base)
    const component = engineStyled(element, {
      ...engineOptions,
      label: all.label,
      shouldForwardProp: (prop: string) =>
        isAttribute(prop) && all.filters.every((filter) => filter(prop, isAttribute)),
      mapProps,
    })(...own, ...all.styles, ...readingAround(all.systemProps, all.ownProps))
    made.set(component, all)
    return component
  }
}

/**
 * The public type of a root a component exports as it is (`View`, `Flex`): the props of its
 * `.types.ts`, with the `as` and `ref` the web's styled root takes. The engine's state props
 * (`pressed`, `hovered`, `focused`) are not part of it. A phone gives `ref` the platform's view.
 */
export type StyledRoot<Props, Element = HTMLDivElement> = FunctionComponent<
  Props & { as?: ElementType; ref?: Ref<Element> }
>
