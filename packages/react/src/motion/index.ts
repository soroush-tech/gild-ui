// Motion for an app: the builders of the engine's motion package (`animation`, `transition`,
// `spring`, `stagger`, the easings, ...), which know no framework and return plain style objects, its
// React hooks (`useMotionValue`, `useSpringValue`, `useInView`, ...), and `keyframes`, the engine's,
// typed with the app's theme (the same as `@gild-ui/react/keyframes`). The entry is server-capable: a
// server component calls the builders and `keyframes`; the hooks come from the motion package's own
// client module, so a server component that imports this entry gets them as references, and a client
// component calls them.
export * from '@umber-style/motion'
export * from '@umber-style/motion/react'
export { keyframes } from '@gild-ui/react-core/styleEngine'
