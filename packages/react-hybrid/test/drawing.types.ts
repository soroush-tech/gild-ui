/** One element of a drawing: its name (`svg`, `path`, `circle`, ...) and the attributes it was given. */
export interface Drawn {
  name: string
  /** The attributes, with React's names (`strokeWidth`): a number as a number on both platforms. */
  props: Record<string, unknown>
}

/** The drawing of the element of this test id, or in it: the `svg` and its shapes, in order. */
export type Drawing = (testId: string) => Drawn[]
