import type { ComponentProps, FunctionComponent } from 'react'
import { Image } from 'react-native'
import { styled } from '@umber-style/react-native'
import { Typography } from '@gild-ui/react-native/Typography'
import { View } from '@gild-ui/react-native/View'
import type { Token } from '../syntax'
import { themeStyles } from '../styled'
import type { LinkUnderline } from './types'

// The elements of a document that `@gild-ui/react-native` has no component for yet: a link, a quote, an
// image and the parts of a table, drawn with the views of a phone and the theme's tokens, and the two
// texts a document has no web component for (a struck text, a token of code). When
// `@gild-ui/react-native` ships the component, `Preview` takes it from there and the part goes.

/** A link is underlined on a phone whatever its `underline` but `none`: there is no hover to show it on. */
export const LinkText = styled(Typography, {
  shouldForwardProp: (prop: string) => prop !== 'underline',
})<{ underline?: LinkUnderline }>(
  ({ underline }) => ({ textDecorationLine: underline === 'none' ? 'none' : 'underline' }),
  themeStyles('Link')
)

/** A view, with the props of `View`: named here so the declarations of this file do not name the engine's types. */
type ViewPart = FunctionComponent<ComponentProps<typeof View>>

export const Quote: ViewPart = styled(View)(
  ({ theme }) => ({ borderLeftWidth: 2, borderLeftColor: theme.border.primary }),
  themeStyles('Quote')
)

export const Struck = styled(Typography)({ textDecorationLine: 'line-through' })

/** The look of a token of code (see `syntax.ts`): a colour of the theme's `syntax`, and an emphasis. */
export const TokenText = styled(Typography, {
  shouldForwardProp: (prop: string) => !['tone', 'italic', 'bold'].includes(prop),
})<{ tone?: NonNullable<Token['color']>; italic?: boolean; bold?: boolean }>(
  ({ theme, tone, italic, bold }) => ({
    ...(tone && { color: theme.syntax?.[tone] }),
    ...(italic && { fontStyle: 'italic' }),
    ...(bold && { fontWeight: 'bold' }),
  })
)

export const TableContainer: ViewPart = styled(View)(themeStyles('TableContainer'))
export const Table: ViewPart = styled(View)({ overflow: 'hidden' }, themeStyles('Table'))
export const TableHead: ViewPart = styled(View)(themeStyles('TableHead'))
export const TableRow: ViewPart = styled(View)({ flexDirection: 'row' }, themeStyles('TableRow'))
export const TableCell: ViewPart = styled(View)(
  ({ theme }) => ({ flex: 1, borderBottomWidth: 1, borderBottomColor: theme.border.light }),
  themeStyles('TableCell')
)

export const ImageView: FunctionComponent<{
  source: { uri: string }
  alt: string
  ratio: number
}> = styled(Image, { shouldForwardProp: (prop: string) => prop !== 'ratio' })<{ ratio: number }>(
  ({ ratio }) => ({ width: '100%', aspectRatio: ratio }),
  themeStyles('Image')
)
