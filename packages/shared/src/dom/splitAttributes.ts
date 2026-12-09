/** The attributes that name or describe an element rather than style it: `data-*` and `aria-*`. */
export type Attributes = {
  [K in `data-${string}` | `aria-${string}`]?: string | number | boolean | undefined
}

const isAttribute = (key: string) => key.startsWith('data-') || key.startsWith('aria-')

/**
 * Splits a component's props in two: its `data-*` and `aria-*` attributes, which go to the main
 * element (the one with the role, that the user works: the `<input>`, the `role="menu"` list), and
 * everything else, which keeps its way (`style`, `className` and the style props to the root). See
 * "Where props go" in design-system.md.
 */
export function splitAttributes<P extends object>(props: P): [attributes: Attributes, rest: P] {
  const attributes: Record<string, unknown> = {}
  const rest: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props)) {
    if (isAttribute(key)) attributes[key] = value
    else rest[key] = value
  }
  return [attributes as Attributes, rest as P]
}
