// The style registry of the Next.js App Router, added once in the root layout: it collects the styles
// of each request, of the server components and of the client components, and writes them with the
// HTML. Without a `cache` prop it writes the rules of the cache of the engine `@gild-ui/react`
// configures. The engine's module is a client component, and in a server component Next.js takes the
// engine's server build, which renders it with the theme choices that `readThemeChoices()` of
// `@gild-ui/next/cookie` read; this entry adds no directive of its own.
export { StyleRegistry } from '@umber-style/next'
export type { StyleRegistryProps, UmberCache } from '@umber-style/next'
