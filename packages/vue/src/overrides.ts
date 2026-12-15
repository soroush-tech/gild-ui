import type { SheetStyleProp } from '@umber-style/vue'

// The Vue form of `style/overrides.ts` of `@gild-ui/react`: the names and the shapes are the same;
// `style` is what the binding for Vue calls a sheet entry. A slot keeps `className`, as in React: the
// shape of `slotProps` is the same in every package, and a component's own `class` is Vue's.

/** What the `style` prop of a component takes: an entry of `StyleSheet.create`, or a list of them. */
export type StyleOverride = SheetStyleProp

/**
 * What one slot of a component takes in `slotProps`: a `style` (as above), a `className`, and `data-*`
 * and `aria-*` attributes. Nothing a component controls (its listeners, `ref`, `id`, `role`) is here.
 */
export type SlotOverride = {
  style?: StyleOverride
  className?: string
} & { [K in `data-${string}` | `aria-${string}`]?: string | number | boolean }

/** The `slotProps` of a component: one `SlotOverride` for each slot it declares for the theme (`<Name>Slot`). */
export type SlotProps<Slot extends string> = { [S in Slot]?: SlotOverride }

/** A slot's override, or a component's own: its `style`, and its `className` or Vue `class`. */
type Override = SlotOverride & { class?: unknown }

/**
 * Several overrides of one element, merged in order: the later wins. The attributes are spread, the
 * classes (`className` and `class`) joined, and the styles become one list (one style stays as it is, so
 * an entry given alone keeps its own class). The root merges `slotProps.root` first and the component's
 * own `style` and `class` after, so they win.
 */
export function mergeOverrides(...parts: (Override | undefined)[]): Record<string, unknown> {
  const styles = parts.flatMap((part) => (part?.style ? [part.style] : []))
  // `className` is joined into `class` and left out: Vue writes a `className` attribute as `class` too,
  // which would replace the element's own class (the styled class of a slot).
  const { className: _className, ...attributes } = Object.assign({}, ...parts) as Override
  return {
    ...attributes,
    class: parts.flatMap((part) => [part?.className, part?.class]),
    style: styles.length > 1 ? styles : styles[0],
  }
}
