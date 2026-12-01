import type { VNodeChild } from 'vue'
import type { SlotProps, StyleOverride } from '@gild-ui/vue'
import type { TypographyProps } from '@gild-ui/vue/Typography'
import type { ViewProps } from '@gild-ui/vue/View'
import type { CellAlign } from '../../../react-markdown/src/tree/elements'
import type { CodeBlockProps } from '../CodeBlock'
import type { LinkUnderline } from './parts'

/** The props of a link: those of `Typography`, the attributes of an anchor, and how it is underlined. */
export type LinkProps = TypographyProps & {
  href?: string
  target?: string
  rel?: string
  underline?: LinkUnderline
}

/** The props of an image. */
export type ImageProps = ViewProps & { src?: string; alt?: string }

/** The props of a table cell, with the alignment of its column. */
export type TableCellProps = ViewProps & { align?: CellAlign }

/**
 * Per-element prop overrides, merged over the defaults (the caller's props win). Keyed by markdown
 * element - e.g. `:slot-props="{ p: { color: 'primary' }, h1: { variant: 'h2' } }"` - and by the one slot
 * a theme can style, `root`, which takes a `style`, a `className` and `data-*` and `aria-*` attributes.
 * No markdown element is named `root`. Mermaid diagrams are not in this release, so there is no `mermaid`.
 */
export interface PreviewSlotProps extends SlotProps<'root'> {
  h1?: TypographyProps
  h2?: TypographyProps
  h3?: TypographyProps
  h4?: TypographyProps
  h5?: TypographyProps
  h6?: TypographyProps
  p?: TypographyProps
  strong?: TypographyProps
  em?: TypographyProps
  li?: TypographyProps
  code?: TypographyProps
  a?: LinkProps
  ul?: ViewProps
  ol?: ViewProps
  hr?: ViewProps
  blockquote?: ViewProps
  img?: ImageProps
  th?: TableCellProps
  td?: TableCellProps
  pre?: CodeBlockProps
  input?: ViewProps
  table?: ViewProps
  thead?: ViewProps
  tbody?: ViewProps
  tr?: ViewProps
}

/** The props of `Preview`: the markdown source is the default slot. */
export interface PreviewProps {
  /** Per-element prop overrides, merged over the defaults. */
  slotProps?: PreviewSlotProps
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
}

/** The slots of the `Preview` component: the markdown source, as text. */
export interface PreviewSlots {
  default?: () => VNodeChild
}

/** The props of `Preview`. The markdown source is the default slot. */
export interface PreviewProps {
  /** Per-element prop overrides, merged over the defaults. */
  slotProps?: PreviewSlotProps
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
}

/** The slots of the `Preview` component: the markdown source, as text. */
export interface PreviewSlots {
  default?: () => VNodeChild
}
