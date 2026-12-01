import type { SlotOverride } from '@gild-ui/react-native'

/**
 * Several overrides of one element, merged in order: the later wins. The attributes are spread, and the
 * styles become one list (one style stays as it is). A phone has no class names: `className` is accepted
 * and not used. The root merges `slotProps.root` first and the component's own `style` after, so it wins.
 */
export function mergeOverrides(...parts: (SlotOverride | undefined)[]): Record<string, unknown> {
  const styles = parts.flatMap((part) => (part?.style ? [part.style] : []))
  return { ...Object.assign({}, ...parts), style: styles.length > 1 ? styles : styles[0] }
}
