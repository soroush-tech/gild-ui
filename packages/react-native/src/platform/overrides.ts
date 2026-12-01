import type { SheetStyleProp } from '@umber-style/react-native'
import type { ComponentProps, ElementType, FunctionComponent } from 'react'

// The phone's form of `overrides.ts`, the file `@gild-ui/react-native` resolves in its place (a
// `.native` file wins there). The names and the shapes are the same; `style` is what the binding for
// phones calls a sheet entry: a style object of `StyleSheet.create` or `useStyle`, or a list of them,
// with `false`, `null` and `undefined` for a condition that is off.

/** What the `style` prop of a component takes: an entry of the binding's `StyleSheet`, or a list of them. */
export type StyleOverride = SheetStyleProp

/**
 * What one slot of a component takes in `slotProps`: a `style`, a `className` and `data-*` and `aria-*`
 * attributes. A phone has no class names or `data-*` attributes: they are accepted and not passed on.
 */
export type SlotOverride = {
  style?: StyleOverride
  className?: string
} & { [K in `data-${string}` | `aria-${string}`]?: string | number | boolean | undefined }

/** The `slotProps` of a component: one `SlotOverride` for each slot it declares for the theme (`<Name>Slot`). */
export type SlotProps<Slot extends string> = { [S in Slot]?: SlotOverride }

/**
 * Several overrides of one element, merged in order: the later wins. The same as on the web, but typed
 * as an open record: a shared source spreads it into a component typed over the web engine, whose
 * `style` is not the binding's, and what the spread carries is checked where the override is declared.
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

/** A component made by `styled` with its `style` narrowed to `StyleOverride`. */
export type StrictStyled<C extends ElementType> = FunctionComponent<
  Omit<ComponentProps<C>, 'style' | 'slotProps'> & {
    style?: StyleOverride
    slotProps?: SlotProps<'root'>
  }
>
