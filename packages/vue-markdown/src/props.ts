import type { SlotOverride, StyleOverride } from '@gild-ui/vue'

/** A slot's override, or a component's own: its `style`, and its `className` or Vue `class`. */
type Override = SlotOverride & { class?: unknown }

/**
 * Several overrides of one element, merged in order: the later wins. The attributes are spread, the
 * classes (`className` and `class`) joined, and the styles become one list (one style stays as it is,
 * so an entry given alone keeps its own class). The root merges `slotProps.root` first and the
 * component's own `style` and `class` after, so they win.
 */
export function mergeOverrides(...parts: (Override | undefined)[]): Record<string, unknown> {
  const styles = parts.flatMap((part) => (part?.style ? [part.style] : []))
  return {
    ...Object.assign({}, ...parts),
    class: parts.flatMap((part) => [part?.className, part?.class]),
    style: styles.length > 1 ? styles : styles[0],
  }
}

/**
 * The runtime declaration of props, which Vue needs to read a prop apart from the attributes. A
 * component declares its own props and none of the style props (`m`, `flexDirection`, ...), which stay
 * attributes, in the order they are given.
 */
export const declare = (...names: readonly string[]): Record<string, null> =>
  Object.fromEntries(names.map((name) => [name, null]))

/** What a component gives its root element: its attributes, and the overrides of `slotProps.root`, `style` and `class` merged. */
export function rootProps(
  props: { slotProps?: { root?: SlotOverride }; style?: StyleOverride },
  attrs: Readonly<Record<string, unknown>>
): Record<string, unknown> {
  return {
    ...attrs,
    ...mergeOverrides(props.slotProps?.root, { style: props.style, class: attrs.class }),
  }
}
