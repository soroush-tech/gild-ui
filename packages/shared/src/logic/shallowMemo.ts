/** Whether two records hold the same keys with the same values (`Object.is`). */
const isShallowSame = (before: object, after: object): boolean => {
  const keys = Object.keys(after)
  return (
    keys.length === Object.keys(before).length &&
    keys.every((key) =>
      Object.is((before as Record<string, unknown>)[key], (after as Record<string, unknown>)[key])
    )
  )
}

/**
 * `make` that gives back what it last made while it is given the same inputs, key by key: a value a
 * component hands down keeps its identity until one of its parts changes.
 */
export function shallowMemo<Inputs extends object, Value>(make: (inputs: Inputs) => Value) {
  let last: { inputs: Inputs; value: Value } | undefined
  return (inputs: Inputs): Value => {
    if (last && isShallowSame(last.inputs, inputs)) return last.value
    last = { inputs, value: make(inputs) }
    return last.value
  }
}
