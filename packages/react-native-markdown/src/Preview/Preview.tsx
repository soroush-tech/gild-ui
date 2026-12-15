import { useMemo } from 'react'
import { useTheme } from '@gild-ui/react-native/useTheme'
import { styled } from '@gild-ui/react-native/styled'
import { View } from '@gild-ui/react-native/View'
import { TEXT, contentOf } from '@gild-ui/shared/markdown/elements'
import { parseMarkdown } from '@gild-ui/shared/markdown/parseMarkdown'
import { mergeOverrides } from '../props'
import '../themeTypes'
import { renderContent } from './render'
import type { PreviewProps } from './types'

export type { ImageProps, LinkProps, PreviewProps, PreviewSlotProps, TableCellProps } from './types'

// Keeps the content within its column: shrink to fit and never exceed the container.
const PreviewRoot = styled(View, { name: 'MarkdownPreview' })({ minWidth: 0, maxWidth: '100%' })

/** Renders a markdown string with every element mapped to a design-system primitive, as native views and texts. */
export function Preview({
  children,
  slotProps,
  className,
  style,
  ...attributes
}: Readonly<PreviewProps>) {
  const tree = useMemo(() => parseMarkdown(children), [children])
  const theme = useTheme()
  const context = {
    slotProps: slotProps ?? {},
    accent: theme.defaults?.accentTextColor ?? 'primary',
    theme,
  }
  return (
    <PreviewRoot {...mergeOverrides(slotProps?.root, { style, className })} {...attributes}>
      {renderContent(contentOf(tree), context, TEXT.p)}
    </PreviewRoot>
  )
}
