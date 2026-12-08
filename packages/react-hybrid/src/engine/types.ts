import type { ReactElement } from 'react'
import type { ThemeScriptOptions } from 'umber-style'
import type { Register } from '@gild-ui/core/theme'
import type { ConfigureOptionsOf } from '@gild-ui/shared/engine/configureOptions'
import type { Theme } from '@gild-ui/shared/theme/themes'
import type { CachePlugin, configureEngine, MotionOptions } from './styleEngine'

// The one declaration of each seam of the engine bridge: the web file and the `.native` file of a pair
// are both annotated with these types.

/** The cache of the web's engine, which `configure` takes. */
type Cache = NonNullable<Parameters<typeof configureEngine>[0]['cache']>

/** The motion driver of `@gild-ui/react-hybrid/animated`: it runs the transitions and animations of the styles on a phone. */
export type AnimatedDriver = NonNullable<MotionOptions['animated']>

/**
 * The options of `configure`: the web's (`serverTheme`, `cache`, `plugins`), and `animated`, the motion
 * driver that a phone reads and the web ignores.
 */
export type ConfigureOptions<T = Theme> = ConfigureOptionsOf<T, Cache, CachePlugin> & {
  /** `animated` of `@gild-ui/react-hybrid/animated`: runs the transitions and animations on a phone; ignored on the web. */
  animated?: AnimatedDriver
}

/**
 * Configures the styling, once for the whole program, in the `setup` module of the app:
 * `configure({ serverTheme: themes.light })`, on the web and on a phone. `serverTheme` is the theme of
 * anything with no provider above it; `plugins` the plugins of the style (`rtl()` is one, and works on
 * both); `animated` the motion driver of a phone. `cache` is the web's, and a phone ignores it.
 */
export type Configure = <T extends Theme = Theme>(
  ...args: Register extends { themes: unknown }
    ? [options: Readonly<ConfigureOptions<T>>]
    : [options?: Readonly<ConfigureOptions<T>>]
) => void

/** The theme as the platform's binding reads it: as it is on the web, with letter spacings in points on a phone. */
export type PlatformTheme = <T extends Theme>(theme: T) => T

/**
 * The theme the outermost provider renders while the page is served and hydrated: the theme given to
 * `configure` (the same HTML on the server and in the first render), else `undefined`. Always
 * `undefined` inside another provider, and on a phone, which is not served.
 */
export type UseServedTheme = (isNested: boolean) => Theme | undefined

/** Warns once, in development, when a provider renders and `configure` never gave the engine a theme. */
export type WarnIfUnconfigured = () => void

/** The props of `ThemeScript`: the names of the page's themes, its default, and the nonce of its policy. */
export interface ThemeScriptProps extends ThemeScriptOptions {
  /** The nonce of the request, when the policy allows scripts by nonce. */
  readonly nonce?: string
}

/**
 * The inline script that puts the stored theme name on `<html>` before the first paint, rendered in the
 * head of a served page on the web; nothing on a phone, which has no page to paint.
 */
export type ThemeScriptComponent = (props: ThemeScriptProps) => ReactElement | null
