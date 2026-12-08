import type { Component } from 'vue'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { styled as engineStyled } from '@umber-style/vue'
import { isPropValid } from '@umber-style/is-prop-valid/vue'
import type {
  Interpolation,
  InterpolationResult,
  StyledComponent,
  StyledOptions,
} from '@umber-style/vue'

export { alpha, css, keyframes, StyleSheet, useStyle } from '@umber-style/vue'

/**
 * The design system's additions to the engine's styled options, as `style/styled.ts` of `@gild-ui/react`
 * has them. A styled root that passes `name` becomes theme-customizable: `theme.components[name]` may
 * contribute `styleOverrides` (per `slot`) and `variants`, appended after the component's own styles so
 * the theme wins the cascade. Roots without `name` are plain `styled`.
 */
export interface ThemeCustomizationOptions {
  /** `theme.components` key enabling styleOverrides/variants for this root. */
  name?: string
  /** The `styleOverrides` slot this root maps to. Default: `'root'`. */
  slot?: string
  /**
   * Styled-system prop parsers (`space`, `layout`, ...) appended AFTER the theme override resolver, so
   * per-instance props (`m`, `p`, `width`, ...) always beat theme `styleOverrides`.
   */
  systemProps?: readonly Interpolation[]
}

type ConfigStyle =
  | InterpolationResult
  | ((arguments_: { theme: unknown; ownerState: Attributes }) => InterpolationResult)

interface ComponentThemeConfig {
  styleOverrides?: Record<string, ConfigStyle>
  variants?: ReadonlyArray<{ props: Record<string, unknown>; style: ConfigStyle }>
}

type Attributes = Record<string, unknown> & { theme: object }

const resolveStyle = (style: ConfigStyle | undefined, props: Attributes): InterpolationResult =>
  typeof style === 'function' ? style({ theme: props.theme, ownerState: props }) : (style ?? null)

const matchesProps = (props: Attributes, matcher: Record<string, unknown>) =>
  Object.entries(matcher).every(([key, value]) => props[key] === value)

/**
 * The styles a theme contributes to a styled root (`theme.components[name]`): the `styleOverrides` of
 * its slot, then the variants whose props match.
 */
const themeStyles = (name: string, slot: string) => (props: Attributes) => {
  // The theme's `components` is typed by the component names the libraries add; a name is read here.
  const components: Record<string, ComponentThemeConfig | undefined> | undefined = Reflect.get(
    props.theme,
    'components'
  )
  const config = components?.[name]
  if (!config) {
    return null
  }
  const applied: InterpolationResult[] = []
  if (config.styleOverrides) {
    applied.push(resolveStyle(config.styleOverrides[slot], props))
  }
  if (slot === 'root' && config.variants) {
    for (const entry of config.variants) {
      if (matchesProps(props, entry.props)) {
        applied.push(resolveStyle(entry.style, props))
      }
    }
  }
  return applied
}

/**
 * The design system's `styled`: the engine's styled plus theme-level component customization
 * (`theme.components[name].styleOverrides` / `.variants`). The engine applies a `shouldForwardProp` to a
 * component's attributes as it does to a tag's, as on the web.
 */
export function styled(
  tag: string | Component,
  options: StyledOptions & ThemeCustomizationOptions = {}
): <Props extends object = Record<string, unknown>>(
  ...styles: readonly Interpolation<Props, StyleTheme>[]
) => StyledComponent {
  const { name, slot = 'root', systemProps = [], shouldForwardProp, ...engineOptions } = options
  // A component's filter of `@gild-ui/shared` takes the platform's test of an attribute name as its
  // second argument: here Vue's (`popovertarget`, `tabindex`, listeners). One of one argument ignores it.
  const filter =
    shouldForwardProp &&
    ((prop: string) =>
      (shouldForwardProp as (prop: string, isAttribute: typeof isPropValid) => boolean)(
        prop,
        isPropValid
      ))
  const create = engineStyled(tag, {
    ...engineOptions,
    ...(filter && { shouldForwardProp: filter }),
  })
  // The engine hands a style the attributes of the element as `unknown` values; a component says what
  // it reads of them in the type of its style functions, as `styled(...)<Props>()` does in React.
  function make<Props extends object>(
    ...styles: readonly Interpolation<Props, StyleTheme>[]
  ): StyledComponent
  function make(...styles: readonly Interpolation[]): StyledComponent {
    // Appended after the component's own styles (theme wins) and before `systemProps` (per-instance
    // props win over the theme).
    return name === undefined
      ? create(...styles)
      : create(...styles, themeStyles(name, slot), ...systemProps)
  }
  return make
}
