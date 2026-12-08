import type { ComponentProps, ElementType, FunctionComponent } from 'react'
import type { SheetStyleProp } from '../engine/styleEngine'

// The hybrid form of `overrides.ts` of `@gild-ui/react`, which the shared `<Name>.types.ts` of the web
// import as `#overrides` (the `paths` of `tsconfig.json` and the `alias` of `tsdown.config.ts` point
// here). The names and the shapes are the web's; a style is an entry of the hybrid `StyleSheet`: a class
// on the web, a registered style on a phone.

/** What the `style` prop of a component takes: an entry of `StyleSheet.create`, or a list of them, with `false`, `null` and `undefined` for a condition that is off. A plain style object is a type error. */
export type StyleOverride = SheetStyleProp

/**
 * What one slot of a component takes in `slotProps`: a `style`, a `className`, and `data-*` and
 * `aria-*` attributes. A phone has no class names and no `data-*` attributes but `data-testid`: they
 * are accepted and not passed on.
 */
export type SlotOverride = {
  style?: StyleOverride
  className?: string
} & { [K in `data-${string}` | `aria-${string}`]?: string | number | boolean | undefined }

/** The `slotProps` of a component: one `SlotOverride` for each slot it declares for the theme (`<Name>Slot`). */
export type SlotProps<Slot extends string> = { [S in Slot]?: SlotOverride }

/**
 * Several overrides of one element, merged in order: the later wins. Classes are joined, the styles
 * become one list, and the attributes are spread. One style stays as it is, not wrapped in a list. The
 * root merges `slotProps.root` first and the `style` and `className` props after, so they win. The
 * result is an open record, spread into a styled element.
 */
export function mergeOverrides(...parts: (SlotOverride | undefined)[]): Record<string, unknown> {
  const styles = parts.flatMap((part) => (part?.style ? [part.style] : []))
  return {
    ...Object.assign({}, ...parts),
    className:
      parts
        .map((part) => part?.className)
        .filter(Boolean)
        .join(' ') || undefined,
    style: styles.length > 1 ? styles : styles[0],
  }
}

/**
 * A component made by `styled` with its `style` narrowed to `StyleOverride`: the name the web's
 * `View.tsx` imports from `#overrides`, which a `.types.ts` of the web reaches through its `ViewProps`.
 */
export type StrictStyled<C extends ElementType> = FunctionComponent<
  Omit<ComponentProps<C>, 'style'> & { style?: StyleOverride }
>
