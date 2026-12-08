import type { ReactElement } from 'react'

/**
 * One test, both platforms: what a test reads and does through this, never through the document or the
 * stand-in of `react-native` directly. `platform.ts` is the web's, `platform.native.ts` the phone's; the
 * native run picks the second, as a phone's bundler does.
 */
export interface PlatformTest {
  /** The platform of this run. */
  platform: 'web' | 'native'
  /** The value for this run: the one place a test tells the platforms apart. */
  select<T>(choices: { web: T; native: T }): T
  /** The element a test id names: its tag on the web (`'div'`, `'h1'`), the host on a phone (`'View'`, `'Text'`). */
  hostName(testId: string): string
  /** What reached the element: its attributes on the web, the props of the host on a phone. */
  hostProps(testId: string): Record<string, unknown>
  /** The style as drawn: lengths as numbers, colours as lower-case hex. */
  painted(testId: string): Record<string, unknown>
  /** The text the element holds. */
  textOf(testId: string): string
  /** A press: a click on the web, a finger down and up on a phone. */
  press(testId: string): void
  /** Typing into a field: its value changes to `text`. */
  type(testId: string, text: string): void
  /** The element is laid out at this size: a resize on the web, `onLayout` on a phone. */
  layout(testId: string, size: { width: number; height: number }): void
  /** The markup of a server render (the phone's tests render the same tree to text). */
  renderToString(element: ReactElement): string
}
