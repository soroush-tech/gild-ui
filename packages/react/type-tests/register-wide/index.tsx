// Type-level test, against the built declarations (`pnpm test:types`): an app that writes its own
// `values` in the engine's `Register` gets that mode, scale by scale, over the one Gild UI sets.
import { View } from '@gild-ui/react/View'
import '../register/themes'

declare module '@soroush.tech/styled-system' {
  interface Register {
    values: 'wide'
  }
}

// The raw values are back, and the keys still work.
export const raw = <View p="13px" />
export const key = <View p="huge" />
// Breakpoints are checked in every mode.
// @ts-expect-error -- no breakpoint of the themes is called `huuge`
export const badBreakpoint = <View p={{ huuge: 2 }} />
