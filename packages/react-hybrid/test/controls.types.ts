/**
 * What a test of a control (Checkbox, Radio, Switch, Rating) reads besides `platform`: `controls.ts` is
 * the web's, `controls.native.ts` the phone's.
 */
export interface ControlsTest {
  /**
   * The style as drawn of the box right around the element of this test id: its parent element on the
   * web, the view whose child it is on a phone (lengths as numbers, colours as lower-case hex).
   */
  around(testId: string): Record<string, unknown>
  /**
   * The colours the drawings in the element of this test id are drawn in, in order, as lower-case hex:
   * the CSS `color` of each `svg` on the web, the colour each drawing is given on a phone.
   */
  drawnColors(testId: string): string[]
}
