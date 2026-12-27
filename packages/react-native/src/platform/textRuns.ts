import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'

/**
 * The children of a part, each run of the text between its elements (strings and numbers next to each
 * other) given to `wrap` as one, and each element as it is. A phone draws text only in a `Text`, one
 * block each: `A {variant} alert.` is three strings, which a text each would stack in three lines, where
 * the web runs them on in one. `wrap` gets the run (one string alone, or a list) and a key for it.
 */
export function inTextRuns(
  children: ReactNode,
  wrap: (text: ReactNode, key: string) => ReactElement
): ReactNode[] {
  const parts: ReactNode[] = []
  let run: ReactNode[] = []
  const endRun = () => {
    if (run.length === 0) return
    // A run of one string is given as that string, as a text of it would be written.
    parts.push(wrap(run.length === 1 ? run[0] : run, `text-${parts.length}`))
    run = []
  }
  for (const child of Children.toArray(children)) {
    if (isValidElement(child)) {
      endRun()
      parts.push(child)
    } else run.push(child)
  }
  endRun()
  return parts
}
