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
  /**
   * The area a press is felt over, of an element drawn `width` by `height`: that on the web, where a
   * pointer presses what is drawn (and no `hitSlop` reaches the element); with the host's `hitSlop`
   * round it on a phone.
   */
  pressArea(testId: string, width: number, height: number): { width: number; height: number }
  /** The text the element holds. */
  textOf(testId: string): string
  /** A press: a click on the web, a finger down and up on a phone. */
  press(testId: string): void
  /** Typing into a field: its value changes to `text`. */
  type(testId: string, text: string): void
  /**
   * The element is laid out at this size, at `x` and `y` in its parent (`0` by default): a resize on the
   * web, `onLayout` on a phone.
   */
  layout(testId: string, size: { width: number; height: number; x?: number; y?: number }): void
  /** The markup of a server render (the phone's tests render the same tree to text). */
  renderToString(element: ReactElement): string
  /** The field loses the focus: a blur event on the web, `onBlur` on a phone. */
  blur(testId: string): void
  /** A key pressed in a field: a key down on the web, a key press (`onKeyPress`) on a phone. */
  keyDown(testId: string, key: string): void
  /** The return key of a field of one line: a key down of `Enter` on the web, `onSubmitEditing` on a phone. */
  submitEditing(testId: string): void
  /** A screen reader's action on the element (`increment`, `decrement`): none on the web, `onAccessibilityAction` on a phone. */
  screenReaderAction(testId: string, actionName: string): void
  /** The mouse wheel turned over the element (`deltaY` below 0 is up): a wheel event on the web, nothing on a phone. */
  wheel(testId: string, deltaY: number): void
  /** A press starts and holds: the primary button down on the web, a finger down on a phone. */
  pressIn(testId: string): void
  /** The press that holds ends: the button up on the web, the finger up on a phone. */
  pressOut(testId: string): void
  /** The element takes the keyboard's focus. */
  focus(testId: string): void
  /** A key goes down and up on the element: the web's key events, a phone's hardware key events. */
  key(testId: string, key: string): void
  /** The addresses a press opened since the last call: the links the browser followed, the system's `Linking` on a phone. */
  opened(): string[]
  /**
   * The scroll view of this test id is `view` big, holds `content`, and is scrolled to `x` (from the
   * start edge) and `y`: its layout, its content's size and a scroll, as each platform reports them.
   */
  scroll(
    testId: string,
    metrics: {
      x?: number
      y?: number
      content: { width: number; height: number }
      view: { width: number; height: number }
    }
  ): void
  /** The window is this size from now on (a resize on the web, a change of the dimensions on a phone); with none, the size the run started with. */
  resizeWindow(size?: { width: number; height: number }): void
  /** Whether the user asks for less motion, from now on: the media query on the web, the system's setting on a phone. */
  reduceMotion(isReduced: boolean): void
  /** The nodes the screen reader was moved to since the last call: none on the web, which has no such move. */
  screenReaderFocus(): unknown[]
  /** The cascade layers that hold the rules of the classes of the element of this test id: none on a phone, which has no rules. */
  layersOf(testId: string): string[]
  /**
   * What a transition moves to show the element of this test id: the element itself on the web, the view
   * a phone wraps it in. Its props, its style as drawn, and the node the transition's callbacks are told
   * of (a phone's stand-in views hold no node: the view is given one).
   */
  mover(testId: string): {
    props: Record<string, unknown>
    painted: Record<string, unknown>
    node: unknown
  }
}
