/** A component that keeps what a hook returns on each render, for a test to read the last value. */
export const probe = <T,>(useValue: () => T) => {
  const values: T[] = []
  function Probe() {
    values.push(useValue())
    return null
  }
  return { Probe, last: (): T | undefined => values.at(-1) }
}
