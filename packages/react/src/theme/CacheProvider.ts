'use client'

// The engine's client-only export: its server components build has no `CacheProvider`, so nothing a
// server component can reach imports it except this client module.
export { CacheProvider } from '@umber-style/react'
