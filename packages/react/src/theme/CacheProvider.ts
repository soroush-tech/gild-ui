'use client'

// The engine's client-only export: its server components build has no `CacheProvider`, so nothing a
// server component can reach imports it except this client module. Without a `value` it gives the
// cache of the configured engine.
import { createElement } from 'react'
import { CacheProvider as EngineCacheProvider } from '@umber-style/react'
import { getEngine } from '@gild-ui/react-core/styleEngine'

type Props = Parameters<typeof EngineCacheProvider>[0]

export function CacheProvider({
  value,
  children,
}: Readonly<Omit<Props, 'value'> & Partial<Pick<Props, 'value'>>>) {
  return createElement(EngineCacheProvider, { value: value ?? getEngine().cache }, children)
}
