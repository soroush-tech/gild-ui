import type { SlotProps, StyleOverride } from '@gild-ui/react-native'
import type { TypographyProps } from '@gild-ui/react-native/Typography'
import type { ViewProps } from '@gild-ui/react-native/View'
import type { CellAlign } from '../../../react-markdown/src/tree/elements'
import type { CodeBlockProps } from '../CodeBlock'

export type LinkUnderline = 'always' | 'hover' | 'none'

/** The props of a link: those of `Typography`, and how it is underlined (a phone has no hover: only `none` shows no line). */
export type LinkProps = TypographyProps & { underline?: LinkUnderline }

/** The props of an image: its description for a screen reader. */
export interface ImageProps {
  alt?: string
}

/** The props of a table cell, with the alignment of its column. */
export type TableCellProps = ViewProps & { align?: CellAlign }

/**
 * Per-element prop overrides, merged over the defaults (the caller's props win). Keyed by markdown
 * element - e.g. `slotProps={{ p: { color: 'primary' }, h1: { variant: 'h2' } }}` - and by the one slot a
 * theme can style, `root`, which takes a `style`, a `className` and `data-*` and `aria-*` attributes. No
 * markdown element is named `root`. Mermaid diagrams are not in this release, so there is no `mermaid`.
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
  input?: TypographyProps
  table?: ViewProps
  thead?: ViewProps
  tbody?: ViewProps
  tr?: ViewProps
}

export interface PreviewProps {
  /** The markdown source to render. */
  children: string
  /** Per-element prop overrides, merged over the defaults. */
  slotProps?: PreviewSlotProps
  /** Accepted so one screen compiles for both platforms: a phone has no class names. */
  className?: string
  /** Overrides the style of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
}
