import { styled as engineStyled } from '@umber-style/styled'
import { isPropValid } from '@umber-style/is-prop-valid/react'
import type {
  CreateStyledComponent,
  FilteringStyledOptions,
  Interpolation,
  StyledOptions,
} from '@umber-style/styled'
import type { PropsOf } from '@umber-style/react'
import type { Theme, StyleTheme } from '@gild-ui/shared/theme/themes'
import type { ComponentClass, ComponentProps, ComponentType, JSX, Ref } from 'react'

// The engine is the app's to configure (`configure` of `@gild-ui/react/engine`), before the first `styled` call.
export {
  alpha,
  css,
  keyframes,
  negate,
  StyleSheet,
  subtract,
  useStyle,
  useStyleValue,
  withStyle,
} from '../styleEngine'
export type { AlphaColor, LiveValue } from '../styleEngine'

/**
 * Design-system additions to the engine's styled options. A styled root that passes
 * `name` becomes theme-customizable: `theme.components[name]` may contribute
 * `styleOverrides` (per `slot`) and `variants`, appended after the component's
 * own styles so the theme wins the cascade. Roots without `name` are plain
 * `styled` - zero behavior change, zero cost.
 */
export interface ThemeCustomizationOptions {
  /** `theme.components` key enabling styleOverrides/variants for this root. */
  name?: string
  /** The `styleOverrides` slot this root maps to. Default: `'root'`. */
  slot?: string
  /**
   * Styled-system prop parsers (`space`, `layout`, ...) appended AFTER the theme
   * override resolver, so per-instance props (`m`, `p`, `width`, ...) always beat
   * theme `styleOverrides`.
   */
  systemProps?: ReadonlyArray<Interpolation<never>>
  /**
   * Custom mapping from render props to applied override styles - replaces the
   * default `styleOverrides[slot]` lookup (for prop-keyed override keys).
   */
  overridesResolver?: (
    props: Record<string, unknown>,
    styleOverrides: Record<string, unknown>
  ) => unknown
}

interface ComponentThemeConfig {
  styleOverrides?: Record<string, unknown>
  variants?: ReadonlyArray<{ props: Record<string, unknown>; style: unknown }>
}

const resolveStyle = (style: unknown, props: Record<string, unknown>) =>
  typeof style === 'function' ? style({ theme: props.theme, ownerState: props }) : style

const matchesProps = (props: Record<string, unknown>, matcher: Record<string, unknown>) =>
  Object.entries(matcher).every(([key, value]) => props[key] === value)

/**
 * The `styled.div`, `styled.span`, ... tag shorthands - mirrors the engine's own
 * `StyledTags`, with the `theme` and `as` props a styled component takes.
 */
type StyledTags = {
  [Tag in keyof JSX.IntrinsicElements]: CreateStyledComponent<
    { as?: React.ElementType },
    JSX.IntrinsicElements[Tag],
    object,
    StyleTheme
  >
}

/** Overloads mirroring the engine's, with the theme-customization options added. */
interface CreateThemedStyled extends StyledTags {
  <
    C extends ComponentClass<ComponentProps<C>>,
    ForwardedProps extends keyof ComponentProps<C> & string = keyof ComponentProps<C> & string,
  >(
    component: C,
    options: FilteringStyledOptions<ComponentProps<C>, ForwardedProps> & ThemeCustomizationOptions
  ): CreateStyledComponent<
    Pick<PropsOf<C>, ForwardedProps>,
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- mirrors the engine's own overload shape
    {},
    { ref?: Ref<InstanceType<C>> },
    StyleTheme
  >
  <
    C extends ComponentType<ComponentProps<C>>,
    ForwardedProps extends keyof ComponentProps<C> & string = keyof ComponentProps<C> & string,
  >(
    component: C,
    options: FilteringStyledOptions<ComponentProps<C>, ForwardedProps> & ThemeCustomizationOptions
  ): CreateStyledComponent<Pick<PropsOf<C>, ForwardedProps>, object, object, StyleTheme>
  // Component + plain options - `shouldForwardProp` may be a boolean predicate
  // (no type-predicate narrowing), mirroring the engine's non-filtering overload.
  <C extends ComponentType<ComponentProps<C>>>(
    component: C,
    options?: StyledOptions<ComponentProps<C>> & ThemeCustomizationOptions
  ): CreateStyledComponent<PropsOf<C> & object, object, object, StyleTheme>
  <
    Tag extends keyof JSX.IntrinsicElements,
    ForwardedProps extends keyof JSX.IntrinsicElements[Tag] & string =
      keyof JSX.IntrinsicElements[Tag] & string,
  >(
    tag: Tag,
    options: FilteringStyledOptions<JSX.IntrinsicElements[Tag], ForwardedProps> &
      ThemeCustomizationOptions
  ): CreateStyledComponent<
    { as?: React.ElementType },
    Pick<JSX.IntrinsicElements[Tag], ForwardedProps>,
    object,
    StyleTheme
  >
  <Tag extends keyof JSX.IntrinsicElements>(
    tag: Tag,
    options?: StyledOptions<JSX.IntrinsicElements[Tag]> & ThemeCustomizationOptions
  ): CreateStyledComponent<
    { as?: React.ElementType },
    JSX.IntrinsicElements[Tag],
    object,
    StyleTheme
  >
}

const createThemedStyled = (
  tag: never,
  options: (StyledOptions & ThemeCustomizationOptions) | undefined = {}
) => {
  const {
    name,
    slot = 'root',
    systemProps = [],
    overridesResolver,
    shouldForwardProp,
    ...engineOptions
  } = options
  // A component's filter of `@gild-ui/shared` takes the platform's test of an attribute name as its
  // second argument: here React's. A filter of one argument (an app's own) ignores it.
  const create = engineStyled(tag, {
    ...engineOptions,
    ...(shouldForwardProp && {
      shouldForwardProp: (prop: string) =>
        (shouldForwardProp as (prop: string, isAttribute: typeof isPropValid) => boolean)(
          prop,
          isPropValid
        ),
    }),
  })
  // With no name there is no theme config to read, but the system props still apply.
  if (name === undefined) {
    return (...styles: ReadonlyArray<Interpolation<never>>) => create(...styles, ...systemProps)
  }

  // Appended after the component's own styles (theme wins) and before
  // `systemProps` (per-instance props win over the theme).
  const themeStyles = (props: Record<string, unknown> & { theme: Theme }) => {
    const components = props.theme.components as
      | Record<string, ComponentThemeConfig | undefined>
      | undefined
    const config = components?.[name]
    if (!config) {
      return null
    }
    const applied: unknown[] = []
    if (config.styleOverrides) {
      applied.push(
        overridesResolver
          ? overridesResolver(props, config.styleOverrides)
          : resolveStyle(config.styleOverrides[slot], props)
      )
    }
    if (slot === 'root' && config.variants) {
      for (const entry of config.variants) {
        if (matchesProps(props, entry.props)) {
          applied.push(resolveStyle(entry.style, props))
        }
      }
    }
    return applied as Interpolation<never>
  }

  return (...styles: ReadonlyArray<Interpolation<never>>) =>
    create(...styles, themeStyles as Interpolation<never>, ...systemProps)
}

/**
 * The design system's `styled` - the engine's styled plus theme-level component
 * customization (`theme.components[name].styleOverrides` / `.variants`).
 */
export const styled = Object.assign(createThemedStyled, engineStyled) as CreateThemedStyled
