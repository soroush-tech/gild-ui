import type { ComponentProps, ElementType, FunctionComponent } from 'react'
import type { SheetStyleProp } from '@umber-style/vue'

// The Vue form of `style/overrides.ts` of `@gild-ui/react`, the module `#overrides` names in the shared
// `*.types.ts` files (see `tsconfig.json` and `tsdown.config.ts`). The names and the shapes are the same;
// `style` is what the binding for Vue calls a sheet entry. A slot keeps `className`, as in React: the
// shape of `slotProps` is one declaration for every package, and a component's own `class` is Vue's.

/** What the `style` prop of a component takes: an entry of `StyleSheet.create`, or a list of them. */
export type StyleOverride = SheetStyleProp

/**
 * What one slot of a component takes in `slotProps`: a `style` (as above), a `className`, and `data-*`
 * and `aria-*` attributes. Nothing a component controls (its listeners, `ref`, `id`, `role`) is here.
 */
export type SlotOverride = {
  style?: StyleOverride
  className?: string
} & { [K in `data-${string}` | `aria-${string}`]?: string | number | boolean | undefined }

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
  return {
    ...Object.assign({}, ...parts),
    class: parts.flatMap((part) => [part?.className, part?.class]),
    style: styles.length > 1 ? styles : styles[0],
  }
}

/**
 * A component made by `styled` with its `style` narrowed to `StyleOverride`, as `overrides.ts` of
 * `@gild-ui/react` declares it. Only the sources of `@gild-ui/react` that reach this module through the
 * types of the theme name it (it is React's type, as they are written over React); nothing here builds one.
 */
export type StrictStyled<C extends ElementType> = FunctionComponent<
  Omit<ComponentProps<C>, 'style' | 'slotProps'> & {
    style?: StyleOverride
    slotProps?: SlotProps<'root'>
  }
>
