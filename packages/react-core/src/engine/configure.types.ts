import type { CachePlugin } from '@umber-style/react'
import type { configureEngine } from '#src/styleEngine'
import type { Theme } from '@gild-ui/shared/theme/themes'
import type { ConfigureOptionsOf, ServerStyleProps } from '@gild-ui/shared/engine/configureOptions'

/** The cache `configure` takes: the engine's. */
export type ConfigureCache = NonNullable<Parameters<typeof configureEngine>[0]['cache']>

/** The options of `configure` of `@gild-ui/react/engine`, which the other platforms take as their own. */
export type ConfigureOptions<T = Theme> = ConfigureOptionsOf<
  T,
  ConfigureCache,
  CachePlugin,
  ServerStyleProps
>
